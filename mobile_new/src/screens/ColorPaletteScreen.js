import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function ColorPaletteScreen() {
    const [skinTone, setSkinTone] = useState('medium');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const skinTones = [
        { id: 'fair', name: 'Fair', color: '#FFE0BD' },
        { id: 'medium', name: 'Medium', color: '#D4A574' },
        { id: 'olive', name: 'Olive', color: '#C68642' },
        { id: 'tan', name: 'Tan', color: '#8D5524' },
        { id: 'deep', name: 'Deep', color: '#4A2C2A' },
    ];

    const categories = [
        { id: 'all', name: 'All' },
        { id: 'formal', name: 'Formal' },
        { id: 'casual', name: 'Casual' },
        { id: 'party', name: 'Party' },
        { id: 'summer', name: 'Summer' },
        { id: 'winter', name: 'Winter' },
    ];

    const colorRecommendations = {
        fair: {
            best: [
                { name: 'Soft Pink', hex: '#FFB6C1', category: 'casual' },
                { name: 'Lavender', hex: '#E6E6FA', category: 'formal' },
                { name: 'Mint Green', hex: '#98FF98', category: 'summer' },
                { name: 'Sky Blue', hex: '#87CEEB', category: 'casual' },
                { name: 'Coral', hex: '#FF7F50', category: 'party' },
                { name: 'Peach', hex: '#FFDAB9', category: 'summer' },
            ],
            avoid: [
                { name: 'Neon Yellow', hex: '#FFFF00', reason: 'Too harsh' },
                { name: 'Bright Orange', hex: '#FF6600', reason: 'Overpowering' },
            ],
        },
        medium: {
            best: [
                { name: 'Emerald Green', hex: '#50C878', category: 'formal' },
                { name: 'Royal Blue', hex: '#4169E1', category: 'formal' },
                { name: 'Burgundy', hex: '#800020', category: 'winter' },
                { name: 'Teal', hex: '#008080', category: 'casual' },
                { name: 'Mustard', hex: '#FFDB58', category: 'casual' },
                { name: 'Coral Pink', hex: '#F88379', category: 'party' },
            ],
            avoid: [
                { name: 'Pale Yellow', hex: '#FFFFCC', reason: 'Washes out' },
                { name: 'Light Gray', hex: '#D3D3D3', reason: 'Too dull' },
            ],
        },
        olive: {
            best: [
                { name: 'Olive Green', hex: '#808000', category: 'casual' },
                { name: 'Burnt Orange', hex: '#CC5500', category: 'party' },
                { name: 'Deep Purple', hex: '#663399', category: 'formal' },
                { name: 'Rust', hex: '#B7410E', category: 'winter' },
                { name: 'Turquoise', hex: '#40E0D0', category: 'summer' },
                { name: 'Chocolate Brown', hex: '#7B3F00', category: 'formal' },
            ],
            avoid: [
                { name: 'Pastel Pink', hex: '#FFD1DC', reason: 'Too soft' },
                { name: 'Baby Blue', hex: '#89CFF0', reason: 'Lacks contrast' },
            ],
        },
        tan: {
            best: [
                { name: 'Crimson', hex: '#DC143C', category: 'party' },
                { name: 'Gold', hex: '#FFD700', category: 'formal' },
                { name: 'Electric Blue', hex: '#7DF9FF', category: 'summer' },
                { name: 'Hot Pink', hex: '#FF69B4', category: 'party' },
                { name: 'Lime Green', hex: '#32CD32', category: 'casual' },
                { name: 'Cobalt Blue', hex: '#0047AB', category: 'formal' },
            ],
            avoid: [
                { name: 'Beige', hex: '#F5F5DC', reason: 'Too similar' },
                { name: 'Tan', hex: '#D2B48C', reason: 'Blends in' },
            ],
        },
        deep: {
            best: [
                { name: 'Bright White', hex: '#FFFFFF', category: 'formal' },
                { name: 'Fuchsia', hex: '#FF00FF', category: 'party' },
                { name: 'Bright Yellow', hex: '#FFFF00', category: 'summer' },
                { name: 'Electric Purple', hex: '#BF00FF', category: 'party' },
                { name: 'Neon Green', hex: '#39FF14', category: 'casual' },
                { name: 'Bright Red', hex: '#FF0000', category: 'formal' },
            ],
            avoid: [
                { name: 'Dark Brown', hex: '#654321', reason: 'Too dark' },
                { name: 'Navy Blue', hex: '#000080', reason: 'Lacks pop' },
            ],
        },
    };

    const currentRecommendations = colorRecommendations[skinTone];
    const filteredColors = selectedCategory === 'all'
        ? currentRecommendations.best
        : currentRecommendations.best.filter(color => color.category === selectedCategory);

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>Color Palette</Text>
                <Text style={styles.headerSubtitle}>
                    Colors that complement your skin tone
                </Text>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Skin Tone Selector */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Select Your Skin Tone</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.skinToneContainer}
                    >
                        {skinTones.map(tone => (
                            <TouchableOpacity
                                key={tone.id}
                                style={[
                                    styles.skinToneChip,
                                    skinTone === tone.id && styles.skinToneChipActive
                                ]}
                                onPress={() => setSkinTone(tone.id)}
                            >
                                <View style={[styles.skinToneColor, { backgroundColor: tone.color }]} />
                                <Text style={[
                                    styles.skinToneName,
                                    skinTone === tone.id && styles.skinToneNameActive
                                ]}>
                                    {tone.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Category Filter */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Occasion</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoryContainer}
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
                                <Text style={[
                                    styles.categoryText,
                                    selectedCategory === category.id && styles.categoryTextActive
                                ]}>
                                    {category.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Best Colors */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <MaterialCommunityIcons name="check-circle" size={24} color="#10B981" />
                        <Text style={styles.sectionTitle}>Best Colors for You</Text>
                    </View>
                    <View style={styles.colorGrid}>
                        {filteredColors.map((color, index) => (
                            <View key={index} style={styles.colorCard}>
                                <View style={[styles.colorSwatch, { backgroundColor: color.hex }]} />
                                <Text style={styles.colorName}>{color.name}</Text>
                                <Text style={styles.colorHex}>{color.hex}</Text>
                                <View style={styles.categoryBadge}>
                                    <Text style={styles.categoryBadgeText}>{color.category}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Colors to Avoid */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <MaterialCommunityIcons name="close-circle" size={24} color="#EF4444" />
                        <Text style={styles.sectionTitle}>Colors to Avoid</Text>
                    </View>
                    <View style={styles.avoidList}>
                        {currentRecommendations.avoid.map((color, index) => (
                            <View key={index} style={styles.avoidCard}>
                                <View style={[styles.avoidSwatch, { backgroundColor: color.hex }]} />
                                <View style={styles.avoidInfo}>
                                    <Text style={styles.avoidName}>{color.name}</Text>
                                    <Text style={styles.avoidReason}>{color.reason}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Tips */}
                <View style={styles.section}>
                    <View style={styles.tipCard}>
                        <MaterialCommunityIcons name="lightbulb-on" size={24} color="#FBBF24" />
                        <View style={styles.tipContent}>
                            <Text style={styles.tipTitle}>Pro Tip</Text>
                            <Text style={styles.tipText}>
                                Mix and match these colors with neutrals like black, white, and gray for versatile outfits!
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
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
    content: {
        flex: 1,
    },
    section: {
        padding: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    skinToneContainer: {
        gap: 12,
    },
    skinToneChip: {
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#252538',
        borderWidth: 2,
        borderColor: '#2d2d44',
    },
    skinToneChipActive: {
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
    },
    skinToneColor: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#fff',
    },
    skinToneName: {
        fontSize: 12,
        color: '#a0a0b8',
        fontWeight: '600',
    },
    skinToneNameActive: {
        color: '#667eea',
    },
    categoryContainer: {
        gap: 8,
    },
    categoryChip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#252538',
        borderWidth: 1,
        borderColor: '#2d2d44',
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
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    colorCard: {
        width: (width - 48) / 2,
        backgroundColor: '#1a1d2e',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#2d2d44',
        alignItems: 'center',
    },
    colorSwatch: {
        width: '100%',
        height: 100,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    colorName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
        textAlign: 'center',
    },
    colorHex: {
        fontSize: 12,
        color: '#a0a0b8',
        marginBottom: 8,
    },
    categoryBadge: {
        backgroundColor: 'rgba(102, 126, 234, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    categoryBadgeText: {
        fontSize: 11,
        color: '#667eea',
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    avoidList: {
        gap: 12,
    },
    avoidCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#1a1d2e',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#2d2d44',
    },
    avoidSwatch: {
        width: 60,
        height: 60,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    avoidInfo: {
        flex: 1,
    },
    avoidName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    avoidReason: {
        fontSize: 13,
        color: '#a0a0b8',
    },
    tipCard: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(251, 191, 36, 0.3)',
    },
    tipContent: {
        flex: 1,
    },
    tipTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FBBF24',
        marginBottom: 4,
    },
    tipText: {
        fontSize: 14,
        color: '#a0a0b8',
        lineHeight: 20,
    },
});
