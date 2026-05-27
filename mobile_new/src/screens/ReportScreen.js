import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function ReportScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { scanData } = route.params || {};

    if (!scanData) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>No scan data available</Text>
            </View>
        );
    }

    const { analysis, created_at } = scanData;
    const date = new Date(created_at).toLocaleDateString();
    const time = new Date(created_at).toLocaleTimeString();

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Skin Health Analysis Report - Score: ${analysis.health_score}/100\nDate: ${date}\nConditions: ${analysis.conditions?.join(', ') || 'None'}`,
            });
        } catch (error) {
            console.error(error.message);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header / Back Button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
                    <Text style={styles.headerTitle}>Clinical Report</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleShare}>
                    <MaterialCommunityIcons name="share-variant" size={24} color="#667eea" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Hospital Header */}
                <View style={styles.reportHeader}>
                    <View style={styles.hospitalLogo}>
                        <MaterialCommunityIcons name="shield-cross" size={32} color="#fff" />
                    </View>
                    <View style={styles.hospitalInfo}>
                        <Text style={styles.hospitalName}>SkinHealth AI Diagnostics</Text>
                        <Text style={styles.hospitalSub}>Advanced Digital Twin Lab</Text>
                    </View>
                </View>

                {/* Patient / Report Info */}
                <View style={styles.metaSection}>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Text style={styles.metaLabel}>REPORT ID</Text>
                            <Text style={styles.metaValue}>#{scanData.id?.substring(0, 8).toUpperCase()}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Text style={styles.metaLabel}>DATE / TIME</Text>
                            <Text style={styles.metaValue}>{date} {time}</Text>
                        </View>
                    </View>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Text style={styles.metaLabel}>HEALTH SCORE</Text>
                            <Text style={[styles.metaValue, { color: '#667eea' }]}>{analysis.health_score}/100</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Text style={styles.metaLabel}>SKIN AGE</Text>
                            <Text style={styles.metaValue}>{analysis.skin_age || '--'} Years</Text>
                        </View>
                    </View>
                </View>

                {/* Clinical Summary */}
                <Text style={styles.sectionTitle}>Clinical Summary</Text>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryText}>
                        Skin analysis indicates a health score of {analysis.health_score}%.
                        The primary scan reveals {analysis.skin_type} skin with
                        {analysis?.conditions?.length > 0 ? ` detected conditions: ${analysis.conditions.join(', ')}.` : ' no major pathological issues.'}
                    </Text>
                </View>

                {/* Detailed Metrics Table */}
                <Text style={styles.sectionTitle}>Detailed Metrics</Text>
                <View style={styles.table}>
                    <MetricRow label="Hydration Status" value={`${analysis.hydration}%`} status={analysis.hydration > 70 ? 'Optimal' : 'Deficient'} />
                    <MetricRow label="Pore Quality" value={analysis.open_pores} status={analysis.open_pores === 'Low' ? 'Good' : 'Observation'} />
                    <MetricRow label="Texture Index" value={`${analysis.texture}%`} status="Normal" />
                    <MetricRow label="Pigmentation" value={`${analysis.pigmentation}%`} status={analysis.pigmentation > 80 ? 'Optimal' : 'Review'} />
                    <MetricRow label="Elasticity" value={`${analysis.elasticity}%`} status="Consistent" />
                    <MetricRow label="Luminance" value={`${analysis.radiance}%`} status="Healthy" />
                </View>

                {/* Skin Micro-Findings */}
                <Text style={styles.sectionTitle}>Micro-Findings</Text>
                <View style={styles.findingsGrid}>
                    <FindingCard icon="pimple" label="Active Lesions" value={analysis.active_pimples} />
                    <FindingCard icon="palette-swatch" label="Pigmentation Area" value={`${analysis.pigmentation_area}%`} />
                    <FindingCard icon="weather-night" label="Dark Circles" value={analysis.dark_circles} />
                    <FindingCard icon="shimmer" label="Luminescence" value={analysis.radiance} />
                </View>

                {/* Prescriptive Recommendations */}
                <Text style={styles.sectionTitle}>Recommended Protocol</Text>
                <View style={styles.recommendationList}>
                    {analysis?.conditions?.includes('Acne') && (
                        <RecommendationItem icon="check-circle" text="Apply Salicylic Acid cleanser twice daily." />
                    )}
                    {analysis.hydration < 75 && (
                        <RecommendationItem icon="check-circle" text="Increase daily water intake and use Hyaluronic acid." />
                    )}
                    <RecommendationItem icon="check-circle" text="Use SPF 50 Broad Spectrum sunscreen daily." />
                    <RecommendationItem icon="check-circle" text="Monitor detected regions every 7 days." />
                </View>

                {/* Footer Signature */}
                <View style={styles.footer}>
                    <View style={styles.signatureLine} />
                    <Text style={styles.signatureText}>AI Diagnostic System - Certified Output</Text>
                    <Text style={styles.disclaimer}>*This is an AI-generated assessment and does not substitute for professional medical advice.</Text>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

function MetricRow({ label, value, status }) {
    return (
        <View style={styles.tableRow}>
            <Text style={styles.tableLabel}>{label}</Text>
            <Text style={styles.tableValue}>{value}</Text>
            <Text style={[styles.tableStatus, { color: status === 'Optimal' || status === 'Good' ? '#10B981' : '#F59E0B' }]}>{status}</Text>
        </View>
    );
}

function FindingCard({ icon, label, value }) {
    return (
        <View style={styles.findingCard}>
            <MaterialCommunityIcons name={icon} size={20} color="#667eea" />
            <Text style={styles.findingLabel}>{label}</Text>
            <Text style={styles.findingValue}>{value}</Text>
        </View>
    );
}

function RecommendationItem({ icon, text }) {
    return (
        <View style={styles.recommendationItem}>
            <MaterialCommunityIcons name={icon} size={20} color="#10B981" />
            <Text style={styles.recommendationText}>{text}</Text>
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
        justifyContent: 'space-between',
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
    content: {
        flex: 1,
        padding: 20,
    },
    reportHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    hospitalLogo: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#667eea',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    hospitalName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    hospitalSub: {
        fontSize: 12,
        color: '#a0a0b8',
        letterSpacing: 1,
    },
    metaSection: {
        backgroundColor: '#1a1d2e',
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        borderColor: '#2d2d44',
        marginBottom: 25,
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    metaItem: {
        flex: 1,
    },
    metaLabel: {
        fontSize: 10,
        color: '#6b6b85',
        fontWeight: '700',
        marginBottom: 2,
    },
    metaValue: {
        fontSize: 14,
        color: '#fff',
        fontWeight: '500',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 15,
        borderLeftWidth: 3,
        borderLeftColor: '#667eea',
        paddingLeft: 10,
    },
    summaryCard: {
        backgroundColor: 'rgba(102, 126, 234, 0.05)',
        padding: 15,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#667eea',
        marginBottom: 25,
    },
    summaryText: {
        color: '#a0a0b8',
        lineHeight: 22,
        fontSize: 14,
    },
    table: {
        backgroundColor: '#1a1d2e',
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 25,
    },
    tableRow: {
        flexDirection: 'row',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#2d2d44',
        alignItems: 'center',
    },
    tableLabel: {
        flex: 2,
        color: '#fff',
        fontSize: 14,
    },
    tableValue: {
        flex: 1,
        color: '#a0a0b8',
        fontSize: 14,
        textAlign: 'right',
    },
    tableStatus: {
        flex: 1.2,
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'right',
    },
    findingsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    findingCard: {
        width: '48%',
        backgroundColor: '#1a1d2e',
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#2d2d44',
    },
    findingLabel: {
        fontSize: 12,
        color: '#6b6b85',
        marginTop: 8,
    },
    findingValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 2,
    },
    recommendationList: {
        marginBottom: 30,
    },
    recommendationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        padding: 12,
        borderRadius: 8,
        gap: 12,
    },
    recommendationText: {
        color: '#a0a0b8',
        fontSize: 13,
        flex: 1,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 30,
        borderTopWidth: 1,
        borderTopColor: '#2d2d44',
    },
    signatureLine: {
        width: 150,
        height: 1,
        backgroundColor: '#6b6b85',
        marginBottom: 10,
    },
    signatureText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    disclaimer: {
        fontSize: 10,
        color: '#6b6b85',
        textAlign: 'center',
        marginTop: 15,
        fontStyle: 'italic',
    },
    errorText: {
        color: '#fff',
        textAlign: 'center',
        marginTop: 50,
    }
});
