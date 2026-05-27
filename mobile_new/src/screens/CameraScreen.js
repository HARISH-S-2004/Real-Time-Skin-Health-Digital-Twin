import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, Animated, Easing } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { API_URL, BASE_URL } from '../api/config';

export default function CameraScreen() {
    const { token } = useAuth();
    const navigation = useNavigation();
    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState('front');
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const cameraRef = useRef(null);
    const scanAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isProcessing) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(scanAnim, {
                        toValue: 1,
                        duration: 2000,
                        easing: Easing.linear,
                        useNativeDriver: true,
                    }),
                    Animated.timing(scanAnim, {
                        toValue: 0,
                        duration: 2000,
                        easing: Easing.linear,
                        useNativeDriver: true,
                    })
                ])
            ).start();
        } else {
            scanAnim.setValue(0);
        }
    }, [isProcessing]);

    const translateY = scanAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-150, 150] // Adjust based on camera view height
    });

    if (!permission) {
        // Camera permissions are still loading.
        return <View style={styles.container} />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.container}>
                <Text style={styles.message}>We need your permission to show the camera</Text>
                <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
                    <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                    <MaterialCommunityIcons name="close" size={32} color="white" />
                </TouchableOpacity>
            </View>
        );
    }

    const toggleCameraFacing = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    const processUploadedImage = async (uri) => {
        try {
            setIsProcessing(true);
            setStatusMessage('Validating Face...');

            // brief delay for UI
            await new Promise(r => setTimeout(r, 500));

            setStatusMessage('Deep Skin Analysis...');

            const formData = new FormData();
            formData.append('image', {
                uri: uri,
                name: 'skin_scan_upload.jpg',
                type: 'image/jpeg',
            });

            const response = await fetch(`${API_URL}/scan/analyze`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
            });

            if (!response.ok) {
                const errorData = await response.text();
                throw new Error(`Analysis failed: ${response.status} ${errorData}`);
            }

            setStatusMessage('Generating 3D Digital Twin...');
            const data = await response.json();

            // Final delay for effect/processing
            setTimeout(() => {
                setIsProcessing(false);
                navigation.replace('Report', { scanData: data });
            }, 1500);

        } catch (error) {
            console.error('Error during analysis:', error);
            setIsProcessing(false);
            Alert.alert("Analysis Error", "Failed to analyze skin. Please check your connection and try again.");
        }
    };

    const takePicture = async () => {
        if (cameraRef.current && !isProcessing) {
            try {
                setIsProcessing(true);
                setStatusMessage('Capturing...');

                const photo = await cameraRef.current.takePictureAsync({
                    quality: 0.8,
                    base64: false,
                });

                await processUploadedImage(photo.uri);

            } catch (error) {
                console.error('Error capturing image:', error);
                setIsProcessing(false);
                Alert.alert("Camera Error", "Failed to capture image.");
            }
        }
    };

    const pickImage = async () => {
        if (isProcessing) return;

        // Ask for library permission
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert("Permission Required", "Please grant access to your photo gallery to upload an image.");
            return;
        }

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'], // Updated to use the new array format instead of ImagePicker.MediaTypeOptions.Images
                allowsEditing: true,
                aspect: [3, 4],
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                await processUploadedImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert("Upload Error", "Failed to open image gallery.");
        }
    };

    return (
        <View style={styles.container}>
            <CameraView
                style={[StyleSheet.absoluteFillObject, styles.camera]}
                facing={facing}
                ref={cameraRef}
            />
            {isProcessing && (
                <View style={styles.overlay}>
                    <MaterialCommunityIcons name="face-recognition" size={80} color="#667eea" />
                    <Text style={styles.statusText}>{statusMessage}</Text>
                    <Animated.View style={[styles.scanningLine, { transform: [{ translateY }] }]} />
                </View>
            )}

            <View style={[styles.buttonContainer, isProcessing && { opacity: 0 }]}>
                <TouchableOpacity style={styles.controlButton} onPress={pickImage} disabled={isProcessing}>
                    <MaterialCommunityIcons name="image-multiple" size={32} color="white" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.captureButton} onPress={takePicture} disabled={isProcessing}>
                    <View style={styles.captureInner} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlButton} onPress={toggleCameraFacing} disabled={isProcessing}>
                    <MaterialCommunityIcons name="camera-flip" size={32} color="white" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
        color: 'white',
        fontSize: 16,
    },
    camera: {
        flex: 1,
    },
    buttonContainer: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: 'transparent',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        marginBottom: 40,
        paddingHorizontal: 20,
    },
    controlButton: {
        alignItems: 'center',
        padding: 10,
    },
    permissionButton: {
        backgroundColor: '#667eea',
        padding: 15,
        borderRadius: 10,
        alignSelf: 'center',
        marginTop: 20,
    },
    permissionButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    captureInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'white',
    },
    closeButton: {
        position: 'absolute',
        top: 50,
        right: 20,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 15, 30, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 20,
    },
    scanningLine: {
        position: 'absolute',
        width: '100%',
        height: 2,
        backgroundColor: '#667eea',
        top: '50%',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 10,
    }
});
