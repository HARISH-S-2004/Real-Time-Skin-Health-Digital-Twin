import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Alert,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api/config';
import { COLORS, SPACING, SIZES } from '../constants/Theme';

const { width } = Dimensions.get('window');

export default function HistoryScreen() {
    const navigation = useNavigation();
    const { token } = useAuth();
    const [selectedPeriod, setSelectedPeriod] = useState('week');
    const [selectedMetric, setSelectedMetric] = useState('overall');
    const [historyData, setHistoryData] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            fetchHistory();
        }, [])
    );

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/scan/history`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data && Array.isArray(data)) {
                // Map API data to UI format
                const formatted = data.map(item => ({
                    id: item.id,
                    date: new Date(item.created_at).toLocaleDateString(),
                    time: new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    overallScore: item.analysis.health_score,
                    metrics: {
                        hydration: item.analysis.hydration,
                        acne: item.analysis.active_pimples > 0 ? 60 : 100, // Derived
                        texture: item.analysis.texture,
                        pigmentation: item.analysis.pigmentation,
                    },
                    improvement: 0, // Would need comparison logic
                    notes: `Skin Type: ${item.analysis?.skin_type || 'Unknown'}. Conditions: ${item.analysis?.conditions?.join(', ') || 'None'}`,
                    raw: item // Keep raw data for Report screen
                })).sort((a, b) => new Date(b.raw.created_at) - new Date(a.raw.created_at));

                setHistoryData(formatted);
            }
        } catch (error) {
            console.error('Error fetching history:', error);
            Alert.alert('Error', 'Failed to load scan history');
        } finally {
            setLoading(false);
        }
    };

    const deleteScan = async (id) => {
        try {
            const response = await fetch(`${API_URL}/scan/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                setHistoryData(prev => prev.filter(item => item.id !== id));
            } else {
                throw new Error('Failed to delete');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to delete scan');
        }
    };

    const confirmDelete = (id) => {
        Alert.alert(
            "Delete Scan",
            "Are you sure you want to delete this scan history?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => deleteScan(id)
                }
            ]
        );
    };

    const getScoreColor = (score) => {
        if (score >= 80) return '#10B981';
        if (score >= 60) return '#FBBF24';
        return '#EF4444';
    };

    const periods = [
        { id: 'week', name: '7 Days' },
        { id: 'month', name: '30 Days' },
        { id: 'quarter', name: '3 Months' },
        { id: 'year', name: '1 Year' },
    ];

    const metrics = [
        { id: 'overall', name: 'Overall Health', icon: 'heart-pulse', color: '#667eea' },
        { id: 'hydration', name: 'Hydration', icon: 'water', color: '#3B82F6' },
        { id: 'texture', name: 'Texture', icon: 'texture', color: '#F59E0B' },
        { id: 'pigmentation', name: 'Pigmentation', icon: 'palette', color: '#8B5CF6' },
    ];

    const getMetricValue = (scan, metric) => {
        if (metric === 'overall') return scan.overallScore;
        return scan.metrics[metric];
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Scan History</Text>
                <Text style={styles.headerSubtitle}>
                    Universal Health Timeline
                </Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Period Selector */}
                <View style={styles.section}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.periodContainer}
                    >
                        {periods.map(period => (
                            <TouchableOpacity
                                key={period.id}
                                style={[
                                    styles.periodChip,
                                    selectedPeriod === period.id && styles.periodChipActive
                                ]}
                                onPress={() => setSelectedPeriod(period.id)}
                            >
                                <Text style={[
                                    styles.periodText,
                                    selectedPeriod === period.id && styles.periodTextActive
                                ]}>
                                    {period.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Metrics Selector */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Select Metric</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.metricsContainer}
                    >
                        {metrics.map(metric => (
                            <TouchableOpacity
                                key={metric.id}
                                style={[
                                    styles.metricCard,
                                    selectedMetric === metric.id && styles.metricCardActive
                                ]}
                                onPress={() => setSelectedMetric(metric.id)}
                            >
                                <View style={[styles.metricIcon, { backgroundColor: metric.color + '20' }]}>
                                    <MaterialCommunityIcons
                                        name={metric.icon}
                                        size={24}
                                        color={metric.color}
                                    />
                                </View>
                                <Text style={[
                                    styles.metricName,
                                    selectedMetric === metric.id && styles.metricNameActive
                                ]}>
                                    {metric.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Summary Stats */}
                <View style={styles.section}>
                    <View style={styles.statsGrid}>
                        <View style={styles.statCard}>
                            <MaterialCommunityIcons name="chart-line" size={24} color="#10B981" />
                            <Text style={styles.statValue}>+12%</Text>
                            <Text style={styles.statLabel}>Improvement</Text>
                        </View>
                        <View style={styles.statCard}>
                            <MaterialCommunityIcons name="calendar-check" size={24} color="#3B82F6" />
                            <Text style={styles.statValue}>{historyData.length}</Text>
                            <Text style={styles.statLabel}>Total Scans</Text>
                        </View>
                        <View style={styles.statCard}>
                            <MaterialCommunityIcons name="fire" size={24} color="#F59E0B" />
                            <Text style={styles.statValue}>7</Text>
                            <Text style={styles.statLabel}>Day Streak</Text>
                        </View>
                    </View>
                </View>

                {/* Scan History Timeline */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Scan Timeline</Text>
                    {historyData.map((scan, index) => {
                        const metricValue = getMetricValue(scan, selectedMetric);
                        const scoreColor = getScoreColor(metricValue);

                        return (
                            <View key={scan.id} style={styles.timelineItem}>
                                {/* Timeline Line */}
                                {index < historyData.length - 1 && (
                                    <View style={styles.timelineLine} />
                                )}

                                {/* Timeline Dot */}
                                <View style={[styles.timelineDot, { backgroundColor: scoreColor }]} />

                                {/* Scan Card */}
                                <View style={styles.scanCard}>
                                    <View style={styles.scanHeader}>
                                        <View>
                                            <Text style={styles.scanDate}>{scan.date}</Text>
                                            <Text style={styles.scanTime}>{scan.time}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                            <View style={styles.scoreContainer}>
                                                <Text style={[styles.scoreValue, { color: scoreColor }]}>
                                                    {metricValue}
                                                </Text>
                                                <Text style={styles.scoreLabel}>Score</Text>
                                            </View>
                                            <TouchableOpacity onPress={() => confirmDelete(scan.id)}>
                                                <MaterialCommunityIcons name="trash-can-outline" size={20} color="#EF4444" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* Improvement Badge */}
                                    <View style={[
                                        styles.improvementBadge,
                                        scan.improvement > 0 ? styles.improvementPositive : styles.improvementNegative
                                    ]}>
                                        <MaterialCommunityIcons
                                            name={scan.improvement > 0 ? 'arrow-up' : 'arrow-down'}
                                            size={14}
                                            color={scan.improvement > 0 ? '#10B981' : '#EF4444'}
                                        />
                                        <Text style={[
                                            styles.improvementText,
                                            scan.improvement > 0 ? styles.improvementTextPositive : styles.improvementTextNegative
                                        ]}>
                                            {Math.abs(scan.improvement)}% from last scan
                                        </Text>
                                    </View>

                                    {/* Metrics Grid */}
                                    <View style={styles.metricsGrid}>
                                        {Object.entries(scan.metrics || {}).map(([key, value]) => (
                                            <View key={key} style={styles.metricItem}>
                                                <Text style={styles.metricItemLabel}>
                                                    {key.charAt(0).toUpperCase() + key.slice(1)}
                                                </Text>
                                                <View style={styles.progressBar}>
                                                    <View
                                                        style={[
                                                            styles.progressFill,
                                                            {
                                                                width: `${value}%`,
                                                                backgroundColor: getScoreColor(value)
                                                            }
                                                        ]}
                                                    />
                                                </View>
                                                <Text style={styles.metricItemValue}>{value}</Text>
                                            </View>
                                        ))}
                                    </View>

                                    {/* Notes */}
                                    {scan.notes && (
                                        <View style={styles.notesContainer}>
                                            <MaterialCommunityIcons name="note-text-outline" size={14} color="#a0a0b8" />
                                            <Text style={styles.notesText}>{scan.notes}</Text>
                                        </View>
                                    )}

                                    {/* View Details Button */}
                                    <TouchableOpacity
                                        style={styles.detailsButton}
                                        onPress={() => navigation.navigate('Report', { scanData: scan.raw })}
                                    >
                                        <Text style={styles.detailsButtonText}>View Full Report</Text>
                                        <MaterialCommunityIcons name="arrow-right" size={16} color="#667eea" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}
                </View>

                {/* Export Button */}
                <View style={styles.section}>
                    <TouchableOpacity style={styles.exportButton}>
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.exportGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <MaterialCommunityIcons name="download" size={20} color="#fff" />
                            <Text style={styles.exportButtonText}>Export History Report</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 24,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -1,
    },
    headerSubtitle: {
        fontSize: 14,
        color: COLORS.textMuted,
        fontWeight: '500',
        letterSpacing: 1,
        textTransform: 'uppercase',
        marginTop: 4,
    },
    content: {
        flex: 1,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 2,
        marginBottom: 16,
    },
    periodContainer: {
        gap: 8,
    },
    periodChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    periodChipActive: {
        backgroundColor: COLORS.surfaceLight,
        borderColor: COLORS.primary,
    },
    periodText: {
        color: COLORS.textMuted,
        fontSize: 12,
        fontWeight: '700',
    },
    periodTextActive: {
        color: COLORS.primary,
    },
    metricsContainer: {
        gap: 12,
    },
    metricCard: {
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        minWidth: 100,
    },
    metricCardActive: {
        borderColor: COLORS.primary,
        backgroundColor: 'rgba(99, 102, 241, 0.05)',
    },
    metricIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    metricName: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontWeight: '800',
        textAlign: 'center',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    metricNameActive: {
        color: COLORS.primary,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    statValue: {
        fontSize: 22,
        fontWeight: '900',
        color: '#fff',
        marginTop: 8,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 9,
        fontWeight: '900',
        color: COLORS.textMuted,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    timelineItem: {
        position: 'relative',
        paddingLeft: 32,
        marginBottom: 20,
    },
    timelineLine: {
        position: 'absolute',
        left: 7,
        top: 24,
        bottom: -24,
        width: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    timelineDot: {
        position: 'absolute',
        left: 0,
        top: 16,
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 3,
        borderColor: COLORS.background,
    },
    scanCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    scanHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    scanDate: {
        fontSize: 17,
        fontWeight: '900',
        color: '#fff',
        marginBottom: 2,
    },
    scanTime: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontWeight: '600',
    },
    scoreContainer: {
        alignItems: 'center',
    },
    scoreValue: {
        fontSize: 28,
        fontWeight: '900',
    },
    scoreLabel: {
        fontSize: 9,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 1,
    },
    improvementBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        alignSelf: 'flex-start',
        marginBottom: 16,
        borderWidth: 1,
    },
    improvementPositive: {
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        borderColor: 'rgba(16, 185, 129, 0.2)',
    },
    improvementNegative: {
        backgroundColor: 'rgba(239, 68, 68, 0.05)',
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    improvementText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    improvementTextPositive: {
        color: COLORS.success,
    },
    improvementTextNegative: {
        color: COLORS.error,
    },
    metricsGrid: {
        gap: 12,
        marginBottom: 16,
    },
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    metricItemLabel: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        width: 85,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    metricItemValue: {
        fontSize: 12,
        fontWeight: '900',
        color: '#fff',
        width: 35,
        textAlign: 'right',
    },
    notesContainer: {
        flexDirection: 'row',
        gap: 8,
        padding: 12,
        backgroundColor: 'rgba(99, 102, 241, 0.05)',
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(99, 102, 241, 0.1)',
    },
    notesText: {
        flex: 1,
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        lineHeight: 18,
        fontWeight: '500',
    },
    detailsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
    },
    detailsButtonText: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    exportButton: {
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 4,
        marginBottom: 40,
    },
    exportGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 18,
    },
    exportButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '900',
        letterSpacing: 1,
    },
});
