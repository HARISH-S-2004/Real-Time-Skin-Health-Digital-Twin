import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BASE_URL as API_BASE_URL } from '../api/config';



export default function MedicineScreen() {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { id: 'all', name: 'All', icon: 'pill' },
        { id: 'acne', name: 'Acne', icon: 'face-woman-shimmer' },
        { id: 'hydration', name: 'Hydration', icon: 'water' },
        { id: 'anti-aging', name: 'Anti-Aging', icon: 'clock-outline' },
        { id: 'pigmentation', name: 'Pigmentation', icon: 'palette' },
    ];

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        try {
            setLoading(true);
            // Simulated data - replace with actual API call
            const mockMedicines = [
                {
                    id: 1,
                    name: 'Retinol Serum',
                    category: 'anti-aging',
                    description: 'Reduces fine lines and wrinkles',
                    dosage: 'Apply once daily at night',
                    suitability: 'Suitable for normal to dry skin',
                    warnings: 'Avoid sun exposure',
                    rating: 4.5,
                },
                {
                    id: 2,
                    name: 'Salicylic Acid Cleanser',
                    category: 'acne',
                    description: 'Treats acne and prevents breakouts',
                    dosage: 'Use twice daily',
                    suitability: 'Suitable for oily and acne-prone skin',
                    warnings: 'May cause dryness',
                    rating: 4.7,
                },
                {
                    id: 3,
                    name: 'Hyaluronic Acid Serum',
                    category: 'hydration',
                    description: 'Deeply hydrates and plumps skin',
                    dosage: 'Apply morning and night',
                    suitability: 'Suitable for all skin types',
                    warnings: 'None',
                    rating: 4.8,
                },
                {
                    id: 4,
                    name: 'Vitamin C Serum',
                    category: 'pigmentation',
                    description: 'Brightens skin and reduces dark spots',
                    dosage: 'Apply once daily in the morning',
                    suitability: 'Suitable for all skin types',
                    warnings: 'Store in cool, dark place',
                    rating: 4.6,
                },
            ];
            setMedicines(mockMedicines);
        } catch (error) {
            Alert.alert('Error', 'Failed to load medicines');
        } finally {
            setLoading(false);
        }
    };

    const filteredMedicines = medicines.filter(medicine => {
        const matchesSearch = medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            medicine.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || medicine.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <MaterialCommunityIcons
                    key={i}
                    name={i <= rating ? 'star' : 'star-outline'}
                    size={16}
                    color="#FBBF24"
                />
            );
        }
        return stars;
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>Medicine Guide</Text>
                <Text style={styles.headerSubtitle}>
                    Personalized skincare recommendations
                </Text>
            </LinearGradient>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <MaterialCommunityIcons name="magnify" size={20} color="#a0a0b8" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search medicines..."
                    placeholderTextColor="#6b6b85"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Categories */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesContainer}
                contentContainerStyle={styles.categoriesContent}
            >
                {categories.map(category => (
                    <TouchableOpacity
                        key={category.id}
                        style={[
                            styles.categoryChip,
                            selectedCategory === category.id && styles.categoryChipActive
                        ]}
                        onPress={() => setSelectedCategory(category.id)}
                    >
                        <MaterialCommunityIcons
                            name={category.icon}
                            size={18}
                            color={selectedCategory === category.id ? '#fff' : '#a0a0b8'}
                        />
                        <Text style={[
                            styles.categoryText,
                            selectedCategory === category.id && styles.categoryTextActive
                        ]}>
                            {category.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Medicine List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#667eea" />
                </View>
            ) : (
                <ScrollView style={styles.medicineList} showsVerticalScrollIndicator={false}>
                    {filteredMedicines.map(medicine => (
                        <View key={medicine.id} style={styles.medicineCard}>
                            <View style={styles.medicineHeader}>
                                <View style={styles.medicineIcon}>
                                    <MaterialCommunityIcons name="pill" size={24} color="#667eea" />
                                </View>
                                <View style={styles.medicineInfo}>
                                    <Text style={styles.medicineName}>{medicine.name}</Text>
                                    <View style={styles.ratingContainer}>
                                        {renderStars(medicine.rating)}
                                        <Text style={styles.ratingText}>{medicine.rating}</Text>
                                    </View>
                                </View>
                            </View>

                            <Text style={styles.medicineDescription}>{medicine.description}</Text>

                            <View style={styles.medicineDetails}>
                                <View style={styles.detailRow}>
                                    <MaterialCommunityIcons name="clock-outline" size={16} color="#a0a0b8" />
                                    <Text style={styles.detailText}>{medicine.dosage}</Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <MaterialCommunityIcons name="check-circle-outline" size={16} color="#10B981" />
                                    <Text style={styles.detailText}>{medicine.suitability}</Text>
                                </View>
                                {medicine.warnings !== 'None' && (
                                    <View style={styles.detailRow}>
                                        <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#F59E0B" />
                                        <Text style={styles.detailText}>{medicine.warnings}</Text>
                                    </View>
                                )}
                            </View>

                            <TouchableOpacity style={styles.learnMoreButton}>
                                <Text style={styles.learnMoreText}>Learn More</Text>
                                <MaterialCommunityIcons name="arrow-right" size={16} color="#667eea" />
                            </TouchableOpacity>
                        </View>
                    ))}

                    {filteredMedicines.length === 0 && (
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons name="pill-off" size={64} color="#6b6b85" />
                            <Text style={styles.emptyText}>No medicines found</Text>
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1e',
    },
    header: {
        padding: 24,
        paddingTop: 48,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#252538',
        borderRadius: 12,
        paddingHorizontal: 16,
        margin: 16,
        borderWidth: 1,
        borderColor: '#2d2d44',
    },
    searchInput: {
        flex: 1,
        height: 48,
        color: '#fff',
        fontSize: 16,
        marginLeft: 12,
    },
    categoriesContainer: {
        maxHeight: 60,
    },
    categoriesContent: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#252538',
        borderWidth: 1,
        borderColor: '#2d2d44',
        marginRight: 8,
    },
    categoryChipActive: {
        backgroundColor: '#667eea',
        borderColor: '#667eea',
    },
    categoryText: {
        color: '#a0a0b8',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryTextActive: {
        color: '#fff',
    },
    medicineList: {
        flex: 1,
        padding: 16,
    },
    medicineCard: {
        backgroundColor: '#1a1d2e',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#2d2d44',
    },
    medicineHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    medicineIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    medicineInfo: {
        flex: 1,
    },
    medicineName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        color: '#a0a0b8',
        fontSize: 14,
        marginLeft: 4,
    },
    medicineDescription: {
        fontSize: 14,
        color: '#a0a0b8',
        marginBottom: 12,
        lineHeight: 20,
    },
    medicineDetails: {
        gap: 8,
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    detailText: {
        fontSize: 13,
        color: '#a0a0b8',
        flex: 1,
    },
    learnMoreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#2d2d44',
        marginTop: 4,
    },
    learnMoreText: {
        color: '#667eea',
        fontSize: 14,
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 48,
    },
    emptyText: {
        color: '#6b6b85',
        fontSize: 16,
        marginTop: 16,
    },
});
