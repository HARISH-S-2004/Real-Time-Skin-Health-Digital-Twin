import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BASE_URL } from '../api/config';

export default function FaceModelScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const [loading, setLoading] = useState(true);

    // Get model URL from params, or use default
    // Using central config (machine's IP address)
    const SERVER_URL = BASE_URL;
    const modelUrl = route.params?.modelUrl || '/face.glb';

    // Construct full viewer URL
    const viewerUrl = `${SERVER_URL}/mobile-viewer.html?model=${encodeURIComponent(modelUrl)}`;

    return (
        <View style={styles.container}>
            {/* Header / Back Button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
                    <Text style={styles.headerTitle}>3D Analysis Result</Text>
                </TouchableOpacity>
            </View>

            <WebView
                source={{ uri: viewerUrl }}
                style={styles.webview}
                onLoadEnd={() => setLoading(false)}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                startInLoadingState={true}
                renderLoading={() => (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#667eea" />
                        <Text style={styles.loadingText}>Loading 3D Model...</Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1e',
    },
    header: {
        height: 60,
        backgroundColor: '#1a1d2e',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 12,
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0f0f1e',
    },
    loadingText: {
        marginTop: 10,
        color: '#a0a0b8',
    }
});
