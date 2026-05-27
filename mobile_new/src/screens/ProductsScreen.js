import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    FlatList, 
    TouchableOpacity, 
    Image, 
    ScrollView, 
    StatusBar,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/Theme';

const { width } = Dimensions.get('window');

export default function ProductsScreen() {
    const [selectedCategory, setSelectedCategory] = useState('All');

    const products = [
        {
            id: '1',
            name: 'Minimalist Salicylic Acid',
            price: 299,
            description: 'Daily gentle exfoliant for acne-prone skin',
            icon: 'bottle-tonic-plus',
            match: 98,
            category: 'Serums',
            image: 'https://m.media-amazon.com/images/I/61Kq9mE1JEL._SL1500_.jpg'
        },
        {
            id: '2',
            name: 'Cetaphil Gentle Cleanser',
            price: 333,
            description: 'Hydrating face wash for all cycles',
            icon: 'water-outline',
            match: 95,
            category: 'Cleansers',
            image: 'https://m.media-amazon.com/images/I/61i+q+M-0tL._SL1500_.jpg'
        },
        {
            id: '3',
            name: 'Niacinamide 10% + Zinc',
            price: 599,
            description: 'Blemish and congestion support',
            icon: 'flask-outline',
            match: 92,
            category: 'Serums',
            image: null
        },
        {
            id: '4',
            name: 'Neutrogena Hydro Boost',
            price: 850,
            description: 'Intense water gel hydrator',
            icon: 'water',
            match: 90,
            category: 'Moisturizers',
            image: null
        },
        {
            id: '5',
            name: 'La Roche-Posay SPF 50',
            price: 1250,
            description: 'Ultra-light fluid sun protection',
            icon: 'weather-sunny',
            match: 88,
            category: 'Sunscreen',
            image: null
        }
    ];

    const filteredProducts = selectedCategory === 'All'
        ? products
        : products.filter(p => p.category === selectedCategory);

    const categories = ['All', 'Cleansers', 'Serums', 'Moisturizers', 'Sunscreen'];

    const renderProduct = ({ item }) => (
        <View style={styles.glassCard}>
            <View style={styles.imageWrapper}>
                <LinearGradient
                    colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                    style={styles.imageBg}
                >
                    {item.image ? (
                        <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="contain" />
                    ) : (
                        <MaterialCommunityIcons name={item.icon} size={60} color={COLORS.primary} />
                    )}
                </LinearGradient>
                <View style={styles.matchBadge}>
                    <BlurView intensity={20} style={styles.matchBlur}>
                        <Text style={styles.matchText}>{item.match}% MATCH</Text>
                    </BlurView>
                </View>
            </View>

            <View style={styles.cardContent}>
                <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productDesc} numberOfLines={2}>{item.description}</Text>
                
                <View style={styles.footer}>
                    <View>
                        <Text style={styles.priceLabel}>PRICE</Text>
                        <Text style={styles.priceValue}>₹{item.price}</Text>
                    </View>
                    <TouchableOpacity style={styles.buyBtn}>
                        <LinearGradient
                            colors={COLORS.primaryGradient}
                            style={styles.buyGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Text style={styles.buyBtnText}>ACQUIRE</Text>
                            <MaterialCommunityIcons name="cart-arrow-right" size={16} color="#fff" />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            <View style={styles.header}>
                <Text style={styles.title}>Prescription</Text>
                <Text style={styles.subtitle}>AI-CURATED SKIN ARCHITECTURE</Text>
            </View>

            {/* Category Filter */}
            <View style={styles.filterSection}>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    contentContainerStyle={styles.filterList}
                >
                    {categories.map(cat => (
                        <TouchableOpacity
                            key={cat}
                            onPress={() => setSelectedCategory(cat)}
                            style={[
                                styles.filterChip,
                                selectedCategory === cat && styles.filterChipActive
                            ]}
                        >
                            <Text style={[
                                styles.filterLabel,
                                selectedCategory === cat && styles.filterLabelActive
                            ]}>
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <FlatList
                data={filteredProducts}
                renderItem={renderProduct}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListFooterComponent={<View style={{ height: 100 }} />}
            />
        </View>
    );
}

// Simple BlurView fallback if expo-blur not installed or acting up
const BlurView = ({ children, style }) => (
    <View style={[style, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>{children}</View>
);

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
    title: {
        fontSize: 32,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 2,
        marginTop: 4,
    },
    filterSection: {
        marginBottom: 20,
    },
    filterList: {
        paddingHorizontal: 24,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 14,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    filterChipActive: {
        backgroundColor: COLORS.surfaceLight,
        borderColor: COLORS.primary,
    },
    filterLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    filterLabelActive: {
        color: COLORS.primary,
    },
    listContainer: {
        paddingHorizontal: 24,
    },
    glassCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        overflow: 'hidden',
    },
    imageWrapper: {
        height: 180,
        width: '100%',
        position: 'relative',
    },
    imageBg: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    productImage: {
        width: '100%',
        height: '100%',
    },
    matchBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        borderRadius: 12,
        overflow: 'hidden',
    },
    matchBlur: {
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    matchText: {
        color: COLORS.primary,
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 1,
    },
    cardContent: {
        padding: 20,
    },
    categoryBadge: {
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    categoryText: {
        color: COLORS.primary,
        fontSize: 9,
        fontWeight: '900',
        letterSpacing: 1,
    },
    productName: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
        marginBottom: 4,
    },
    productDesc: {
        fontSize: 13,
        color: COLORS.textMuted,
        lineHeight: 18,
        marginBottom: 20,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
    },
    priceLabel: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.textMuted,
        letterSpacing: 1,
    },
    priceValue: {
        fontSize: 22,
        fontWeight: '900',
        color: '#fff',
    },
    buyBtn: {
        borderRadius: 14,
        overflow: 'hidden',
    },
    buyGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    buyBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '900',
        letterSpacing: 1,
    }
});

