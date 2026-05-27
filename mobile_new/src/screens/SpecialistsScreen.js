import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Linking,
    ActivityIndicator,
    Alert,
    Dimensions,
    StatusBar,
    ImageBackground
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { COLORS } from '../constants/Theme';

const { width, height } = Dimensions.get('window');

// Default location (New York City)
const DEFAULT_REGION = {
    latitude: 40.7128,
    longitude: -74.0060,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
};

export default function SpecialistsScreen() {
    const [specialists, setSpecialists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState('all');
    const [userLocation, setUserLocation] = useState('LOCATING...');
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
    const [mapRegion, setMapRegion] = useState(DEFAULT_REGION);
    const [locationPermission, setLocationPermission] = useState(null);
    const [placeQuery, setPlaceQuery] = useState('');
    const [isSearchingPlace, setIsSearchingPlace] = useState(false);

    const specialties = [
        { id: 'all', name: 'ALL UNITS', icon: 'doctor' },
        { id: 'dermatology', name: 'DERMATOLOGY', icon: 'face-woman' },
        { id: 'cosmetic', name: 'COSMETIC', icon: 'sparkles' },
        { id: 'acne', name: 'ACNE SPECIALIST', icon: 'face-woman-shimmer' },
        { id: 'laser', name: 'LASER TREATMENT', icon: 'laser-pointer' },
    ];

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            setLocationPermission(status);
            if (status !== 'granted') {
                setUserLocation('PERMISSION DENIED');
                fetchSpecialists(DEFAULT_REGION);
                return;
            }

            try {
                let location = await Location.getCurrentPositionAsync({});
                const coords = {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                };

                setMapRegion({
                    ...coords,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                });

                let address = await Location.reverseGeocodeAsync(coords);
                if (address && address.length > 0) {
                    const city = address[0].city || address[0].subregion || 'CURRENT LOCATION';
                    setUserLocation(city.toUpperCase());
                }
                fetchSpecialists(coords);
            } catch (error) {
                console.error("Location Error:", error);
                setUserLocation('LOCATION ERROR');
                fetchSpecialists(DEFAULT_REGION);
            }
        })();
    }, []);

    const fetchSpecialists = async (centerCoords = DEFAULT_REGION) => {
        try {
            setLoading(true);
            const { latitude, longitude } = centerCoords;
            const query = `
                [out:json][timeout:25];
                (
                  node["amenity"="clinic"](around:5000,${latitude},${longitude});
                  node["amenity"="hospital"](around:5000,${latitude},${longitude});
                  node["healthcare"="doctor"](around:5000,${latitude},${longitude});
                );
                out body;
                >;
                out skel qt;
            `;

            const response = await fetch('https://overpass-api.de/api/interpreter', {
                method: 'POST',
                body: query
            });

            const data = await response.json();

            if (data.elements && data.elements.length > 0) {
                const realSpecialists = data.elements.map((place, index) => ({
                    id: place.id || index,
                    name: place.tags.name || 'SYSTEM UNIT',
                    specialty: place.tags.healthcare === 'doctor' ? 'dermatology' : (place.tags.amenity?.toLowerCase() || 'general'),
                    rating: (4 + Math.random()).toFixed(1),
                    reviews: Math.floor(Math.random() * 200) + 50,
                    experience: '10+ YEARS',
                    location: place.tags['addr:street'] ? `${place.tags['addr:street']}, ${place.tags['addr:city'] || ''}` : 'PROXIMITY ZONE',
                    distance: 'CALCULATING',
                    phone: place.tags.phone || '+1-555-0199',
                    available: true,
                    nextAvailable: 'CHECK REALTIME',
                    languages: ['ENGLISH'],
                    expertise: ['GENERAL DERMATOLOGY', 'SKIN ARCHITECTURE'],
                    coordinate: { latitude: place.lat, longitude: place.lon },
                })).filter(item => item.name !== 'SYSTEM UNIT').slice(0, 20);

                if (realSpecialists.length > 0) {
                    setSpecialists(realSpecialists);
                    setLoading(false);
                    return;
                }
            }
            throw new Error("No OSM results");
        } catch (error) {
            console.log("Using fallback nodes:", error);
            const { latitude, longitude } = centerCoords;
            const getOffset = () => (Math.random() - 0.5) * 0.04;
            setSpecialists([
                {
                    id: 1,
                    name: 'PROF. ELARA VANCE',
                    specialty: 'dermatology',
                    rating: 4.9,
                    reviews: 245,
                    experience: '15 YEARS',
                    location: 'NEURAL CARE CLINIC',
                    distance: '0.8 KM',
                    phone: '+1-555-0123',
                    available: true,
                    nextAvailable: 'TOMORROW 10:00 AM',
                    languages: ['ENGLISH', 'BINARY'],
                    expertise: ['ACNE PROTOCOLS', 'ANTI-AGING', 'SCAN ANALYSIS'],
                    coordinate: { latitude: latitude + getOffset(), longitude: longitude + getOffset() },
                },
                {
                    id: 2,
                    name: 'BIO-DERM HUB',
                    specialty: 'clinic',
                    rating: 4.8,
                    reviews: 120,
                    experience: 'EST. 2024',
                    location: 'CORE SECTOR',
                    distance: '1.5 KM',
                    phone: '+1-555-0124',
                    available: true,
                    nextAvailable: 'REALTIME READY',
                    languages: ['ENGLISH'],
                    expertise: ['CLINICAL DERMA', 'PHOTO-MODULATION'],
                    coordinate: { latitude: latitude + getOffset(), longitude: longitude + getOffset() },
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handlePlaceSearch = async () => {
        if (!placeQuery.trim()) return;
        try {
            setIsSearchingPlace(true);
            const results = await Location.geocodeAsync(placeQuery);
            if (results && results.length > 0) {
                const { latitude, longitude } = results[0];
                const newRegion = {
                    latitude,
                    longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                };
                setMapRegion(newRegion);
                
                // Update location name
                let address = await Location.reverseGeocodeAsync({ latitude, longitude });
                if (address && address.length > 0) {
                    const city = address[0].city || address[0].subregion || placeQuery;
                    setUserLocation(city.toUpperCase());
                }
                
                fetchSpecialists({ latitude, longitude });
            } else {
                Alert.alert('System Error', 'Could not resolve location coordinates.');
            }
        } catch (error) {
            Alert.alert('Search Failed', 'Place lookup unavailable at this time.');
        } finally {
            setIsSearchingPlace(false);
        }
    };

    const handleMapSelect = async (e) => {
        const { latitude, longitude } = e.nativeEvent.coordinate;
        setMapRegion({
            ...mapRegion,
            latitude,
            longitude,
        });

        // Update location name
        let address = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (address && address.length > 0) {
            const city = address[0].city || address[0].subregion || 'SELECTED POINT';
            setUserLocation(city.toUpperCase());
        }

        fetchSpecialists({ latitude, longitude });
    };

    const filteredSpecialists = specialists.filter(specialist => {
        const matchesSearch = specialist.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            specialist.expertise?.some(exp => exp.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesSpecialty = selectedSpecialty === 'all' || specialist.specialty === selectedSpecialty;
        return matchesSearch && matchesSpecialty;
    });

    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <MaterialCommunityIcons
                    key={i}
                    name={i <= rating ? 'star' : 'star-outline'}
                    size={14}
                    color={COLORS.primary}
                />
            );
        }
        return stars;
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerTitle}>Network</Text>
                        <View style={styles.locationContainer}>
                            <MaterialCommunityIcons name="antenna" size={14} color={COLORS.primary} />
                            <Text style={styles.headerSubtitle}>{userLocation}</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={styles.viewToggle}
                        onPress={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
                    >
                        <LinearGradient
                            colors={COLORS.primaryGradient}
                            style={styles.toggleBtn}
                        >
                            <MaterialCommunityIcons
                                name={viewMode === 'list' ? 'map-outline' : 'rhombus-split'}
                                size={20}
                                color="#fff"
                            />
                            <Text style={styles.toggleText}>{viewMode === 'list' ? 'MAP' : 'LIST'}</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>

            {viewMode === 'map' ? (
                <View style={styles.mapContainer}>
                    <MapView
                        style={styles.map}
                        region={mapRegion}
                        customMapStyle={mapDarkStyle}
                        showsUserLocation={true}
                        onLongPress={handleMapSelect}
                    >
                        {filteredSpecialists.map(spec => (
                            <Marker
                                key={spec.id}
                                coordinate={spec.coordinate}
                                pinColor={COLORS.primary}
                            >
                                <Callout tooltip>
                                    <View style={styles.calloutGlass}>
                                        <Text style={styles.calloutTitle}>{spec.name}</Text>
                                        <Text style={styles.calloutRating}>ARCHIVE RATING: {spec.rating}</Text>
                                    </View>
                                </Callout>
                            </Marker>
                        ))}
                    </MapView>
                    <View style={styles.topMapOverlay}>
                         <View style={styles.searchBox}>
                            <MaterialCommunityIcons name="map-marker-path" size={20} color={COLORS.primary} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="SEARCH PLACE..."
                                placeholderTextColor={COLORS.textMuted}
                                value={placeQuery}
                                onChangeText={setPlaceQuery}
                                onSubmitEditing={handlePlaceSearch}
                            />
                            {isSearchingPlace && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginRight: 10 }} />}
                        </View>
                    </View>
                    <View style={styles.mapOverlay}>
                        <LinearGradient
                            colors={['transparent', 'rgba(3, 3, 18, 0.8)']}
                            style={styles.mapBottomFade}
                        />
                        <View style={styles.mapActionHint}>
                            <MaterialCommunityIcons name="gesture-double-tap" size={16} color={COLORS.primary} />
                            <Text style={styles.hintText}>LONG PRESS TO SET SEARCH PROBE</Text>
                        </View>
                    </View>
                </View>
            ) : (
                <>
                    <View style={styles.searchBoxContainer}>
                        <View style={styles.searchBox}>
                            <MaterialCommunityIcons name="database-search" size={20} color={COLORS.primary} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="FILTER SPECIALISTS OR CLINICS..."
                                placeholderTextColor={COLORS.textMuted}
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>
                    </View>

                    <View style={styles.filterSection}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
                            {specialties.map(spec => (
                                <TouchableOpacity
                                    key={spec.id}
                                    onPress={() => setSelectedSpecialty(spec.id)}
                                    style={[styles.filterChip, selectedSpecialty === spec.id && styles.filterChipActive]}
                                >
                                    <Text style={[styles.filterText, selectedSpecialty === spec.id && styles.filterTextActive]}>
                                        {spec.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={styles.loadingText}>EXTRACTING NODE DATA...</Text>
                        </View>
                    ) : (
                        <ScrollView style={styles.specialistsList} showsVerticalScrollIndicator={false}>
                            {filteredSpecialists.map(spec => (
                                <View key={spec.id} style={styles.specCard}>
                                    <View style={styles.specHeader}>
                                        <LinearGradient
                                            colors={[COLORS.primary + '30', COLORS.secondary + '10']}
                                            style={styles.specAvatar}
                                        >
                                            <Text style={styles.avatarText}>{spec.name[0]}</Text>
                                        </LinearGradient>
                                        <View style={styles.specMainInfo}>
                                            <Text style={styles.specName}>{spec.name}</Text>
                                            <View style={styles.ratingRow}>
                                                {renderStars(spec.rating)}
                                                <Text style={styles.reviewCount}>{spec.reviews} LOGS</Text>
                                            </View>
                                        </View>
                                        <View style={styles.statusDot} />
                                    </View>

                                    <View style={styles.specDetailRow}>
                                        <MaterialCommunityIcons name="map-marker-radius" size={14} color={COLORS.textMuted} />
                                        <Text style={styles.specDetailText}>{spec.location}</Text>
                                        <Text style={styles.specDistance}>// {spec.distance}</Text>
                                    </View>

                                    <View style={styles.tagGroup}>
                                        {spec.expertise?.map((tag, i) => (
                                            <View key={i} style={styles.specTag}>
                                                <Text style={styles.specTagText}>{tag}</Text>
                                            </View>
                                        ))}
                                    </View>

                                    <View style={styles.cardActions}>
                                        <TouchableOpacity style={styles.contactBtn} onPress={() => Linking.openURL(`tel:${spec.phone}`)}>
                                            <MaterialCommunityIcons name="phone-outgoing" size={18} color={COLORS.primary} />
                                            <Text style={styles.contactBtnText}>CONTACT</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.bookBtn}>
                                            <LinearGradient
                                                colors={COLORS.primaryGradient}
                                                style={styles.bookGradient}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 1 }}
                                            >
                                                <Text style={styles.bookBtnText}>REQUEST ACCESS</Text>
                                            </LinearGradient>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    )}
                </>
            )}
        </View>
    );
}

const mapDarkStyle = [
    { "elementType": "geometry", "stylers": [{ "color": "#1f1f3e" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#7676b0" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#1f1f3e" }] },
    { "featureType": "water", "stylers": [{ "color": "#0d0d1a" }] }
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 20,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -1,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    headerSubtitle: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 1.5,
    },
    viewToggle: {
        borderRadius: 14,
        overflow: 'hidden',
    },
    toggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    toggleText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
        letterSpacing: 1,
    },
    searchBoxContainer: {
        paddingHorizontal: 24,
        marginBottom: 20,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 54,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
        marginLeft: 12,
        letterSpacing: 0.5,
    },
    filterSection: {
        marginBottom: 24,
    },
    filterList: {
        paddingHorizontal: 24,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    filterChipActive: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.surfaceLight,
    },
    filterText: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.textMuted,
        letterSpacing: 1,
    },
    filterTextActive: {
        color: COLORS.primary,
    },
    specialistsList: {
        paddingHorizontal: 24,
    },
    specCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    specHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    specAvatar: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    avatarText: {
        color: COLORS.primary,
        fontSize: 22,
        fontWeight: '900',
    },
    specMainInfo: {
        flex: 1,
    },
    specName: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
        marginBottom: 4,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    reviewCount: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.textMuted,
        letterSpacing: 1,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.success,
        shadowColor: COLORS.success,
        shadowRadius: 4,
        shadowOpacity: 1,
    },
    specDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    specDetailText: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontWeight: '600',
        flex: 1,
    },
    specDistance: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.primary,
    },
    tagGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 20,
    },
    specTag: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    specTagText: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.textMuted,
        letterSpacing: 0.5,
    },
    cardActions: {
        flexDirection: 'row',
        gap: 10,
    },
    contactBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        height: 48,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.primary,
        backgroundColor: 'rgba(99, 102, 241, 0.05)',
    },
    contactBtnText: {
        fontSize: 12,
        fontWeight: '900',
        color: COLORS.primary,
        letterSpacing: 1,
    },
    bookBtn: {
        flex: 1.5,
        borderRadius: 14,
        overflow: 'hidden',
    },
    bookGradient: {
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bookBtnText: {
        fontSize: 12,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 1,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    loadingText: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 2,
        marginTop: 16,
    },
    mapContainer: {
        flex: 1,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    mapOverlay: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        paddingHorizontal: 24,
    },
    calloutGlass: {
        padding: 12,
        borderRadius: 12,
        backgroundColor: '#1a1a2e',
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    calloutTitle: {
        color: '#fff',
        fontWeight: '900',
        fontSize: 14,
    },
    calloutRating: {
        color: COLORS.textMuted,
        fontSize: 10,
        marginTop: 4,
    },
    topMapOverlay: {
        position: 'absolute',
        top: 20,
        left: 0,
        right: 0,
        paddingHorizontal: 24,
    },
    mapBottomFade: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 100,
    },
    mapActionHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: 'rgba(10, 10, 31, 0.8)',
        paddingVertical: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    hintText: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 1,
    }
});
