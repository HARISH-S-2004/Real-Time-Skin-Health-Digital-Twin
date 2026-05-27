import React from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    ScrollView, 
    TouchableOpacity, 
    Image, 
    Dimensions,
    StatusBar 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../api/config';
import { COLORS, SPACING, SIZES } from '../constants/Theme';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
    const { user, token } = useAuth();
    const navigation = useNavigation();
    const [latestScan, setLatestScan] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    useFocusEffect(
        React.useCallback(() => {
            fetchLatestScan();
        }, [])
    );

    const fetchLatestScan = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/scan/history`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data && data.length > 0) {
                const sorted = data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                setLatestScan(sorted[0]);
            } else {
                setLatestScan(null);
            }
        } catch (error) {
            console.error('Error fetching scan:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreStatus = (score) => {
        if (score >= 90) return 'PEAK HEALTH';
        if (score >= 80) return 'EXCELLENT';
        if (score >= 70) return 'GOOD';
        if (score >= 60) return 'OPTIMIZING';
        return 'RECOVERY NEEDED';
    };

    const MetricCard = ({ icon, label, value, color }) => (
        <View style={styles.metricCard}>
            <View style={[styles.metricIconBox, { backgroundColor: color + '15' }]}>
                <MaterialCommunityIcons name={icon} size={24} color={color} />
            </View>
            <View style={styles.metricInfo}>
                <Text style={styles.metricLabel}>{label}</Text>
                <Text style={styles.metricValue}>{value}</Text>
            </View>
            <View style={[styles.metricGlow, { backgroundColor: color }]} />
        </View>
    );

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <StatusBar barStyle="light-content" />
                <LinearGradient
                    colors={[COLORS.primary, COLORS.secondary]}
                    style={styles.loadingPulse}
                />
                <Text style={styles.loadingText}>SYNCING DIGITAL TWIN...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <StatusBar barStyle="light-content" />
            
            {/* Header Section */}
            <View style={styles.header}>
                <Image 
                    source={require('../../assets/dashboard_header.png')}
                    style={styles.headerBg}
                    resizeMode="cover"
                />
                <LinearGradient
                    colors={['rgba(3, 3, 18, 0.2)', COLORS.background]}
                    style={styles.headerOverlay}
                />
                <View style={styles.headerContent}>
                    <View style={styles.topBar}>
                        <View>
                            <Text style={styles.greeting}>Digital Twin Ecosystem</Text>
                            <Text style={styles.userName}>{user?.name || 'User'}</Text>
                        </View>
                        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Ecosystem', { screen: 'Profile' })}>
                            <View style={styles.avatarBorder}>
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Score Overview */}
                    {latestScan ? (
                        <View style={styles.scoreOverview}>
                            <View style={styles.scoreRing}>
                                <LinearGradient
                                    colors={COLORS.glowGradient}
                                    style={styles.scoreCircle}
                                >
                                    <Text style={styles.scoreDigits}>{latestScan.analysis?.health_score || '--'}</Text>
                                    <Text style={styles.scoreTotal}>/100</Text>
                                </LinearGradient>
                            </View>
                            <View style={styles.scoreStats}>
                                <Text style={styles.scoreStatus}>{getScoreStatus(latestScan.analysis?.health_score || 0)}</Text>
                                <Text style={styles.lastScanDate}>Last sync: {new Date(latestScan.created_at).toLocaleDateString()}</Text>
                                <View style={styles.trendRow}>
                                    <MaterialCommunityIcons name="trending-up" size={16} color={COLORS.success} />
                                    <Text style={styles.trendText}>+4.2% from last week</Text>
                                </View>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.emptyScoreCard}>
                            <MaterialCommunityIcons name="target" size={40} color={COLORS.textMuted} />
                            <Text style={styles.emptyText}>Digital Twin Not Found</Text>
                            <TouchableOpacity style={styles.initBtn} onPress={() => navigation.navigate('Analysis')}>
                                <Text style={styles.initBtnText}>INITIALIZE SCAN</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {/* Core Metrics */}
            {latestScan && (
                <View style={styles.contentSection}>
                    <Text style={styles.sectionHeading}>CORE BIOMETRICS</Text>
                    <View style={styles.metricsGrid}>
                        <MetricCard 
                            icon="water-percent" 
                            label="Hydration" 
                            value={`${latestScan.analysis?.hydration || '--'}%`} 
                            color="#3B82F6" 
                        />
                        <MetricCard 
                            icon="texture" 
                            label="Smoothness" 
                            value={`${latestScan.analysis?.texture || '--'}%`} 
                            color="#10B981" 
                        />
                        <MetricCard 
                            icon="brightness-6" 
                            label="Luminance" 
                            value={`${latestScan.analysis?.radiance || '--'}%`} 
                            color="#F59E0B" 
                        />
                        <MetricCard 
                            icon="shield-check" 
                            label="Protective" 
                            value={`${latestScan.analysis?.pigmentation || '--'}%`} 
                            color="#8B5CF6" 
                        />
                    </View>

                    {/* Detailed Diagnostics */}
                    <Text style={styles.sectionHeading}>SKIN DIAGNOSTICS</Text>
                    <View style={styles.diagnosticCard}>
                        <View style={styles.diagRow}>
                            <View style={styles.diagItem}>
                                <Text style={styles.diagLabel}>BIOLOGICAL AGE</Text>
                                <Text style={styles.diagValue}>{latestScan.analysis?.actual_age || '--'}</Text>
                            </View>
                            <View style={styles.diagDivider} />
                            <View style={styles.diagItem}>
                                <Text style={styles.diagLabel}>SKIN AGE</Text>
                                <Text style={[styles.diagValue, { color: COLORS.success }]}>{latestScan.analysis?.skin_age || '--'}</Text>
                            </View>
                            <View style={styles.diagDivider} />
                            <View style={styles.diagItem}>
                                <Text style={styles.diagLabel}>EPIDERMIS TYPE</Text>
                                <Text style={styles.diagValue}>{latestScan.analysis?.skin_type || 'MIXED'}</Text>
                            </View>
                        </View>

                        <View style={styles.diagGrid}>
                            <View style={styles.diagPoint}>
                                <MaterialCommunityIcons name="record-circle-outline" size={14} color={COLORS.error} />
                                <Text style={styles.diagPointLabel}>Active Pimples</Text>
                                <Text style={styles.diagPointValue}>{latestScan.analysis?.active_pimples || 0}</Text>
                            </View>
                            <View style={styles.diagPoint}>
                                <MaterialCommunityIcons name="record-circle-outline" size={14} color={COLORS.warning} />
                                <Text style={styles.diagPointLabel}>Hyper-pigmentation</Text>
                                <Text style={styles.diagPointValue}>{latestScan.analysis?.melasma || 'None'}</Text>
                            </View>
                            <View style={styles.diagPoint}>
                                <MaterialCommunityIcons name="record-circle-outline" size={14} color={COLORS.accent} />
                                <Text style={styles.diagPointLabel}>Dark Circles</Text>
                                <Text style={styles.diagPointValue}>{latestScan.analysis?.dark_circles || 'Low'}</Text>
                            </View>
                        </View>
                    </View>
                </View>
            )}

            {/* Quick Actions */}
            <View style={styles.actionSection}>
                <Text style={styles.sectionHeading}>SYSTEM CONTROLS</Text>
                <View style={styles.actionGrid}>
                    <TouchableOpacity style={styles.actionBox} onPress={() => navigation.navigate('Analysis')}>
                        <LinearGradient colors={['rgba(99, 102, 241, 0.1)', 'rgba(99, 102, 241, 0.05)']} style={styles.actionInner}>
                            <MaterialCommunityIcons name="camera-iris" size={28} color={COLORS.primary} />
                            <Text style={styles.actionLabel}>New Analysis</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionBox} onPress={() => navigation.navigate('Ecosystem', { screen: 'History' })}>
                        <LinearGradient colors={['rgba(236, 72, 153, 0.1)', 'rgba(236, 72, 153, 0.05)']} style={styles.actionInner}>
                            <MaterialCommunityIcons name="pulse" size={28} color={COLORS.secondary} />
                            <Text style={styles.actionLabel}>Health Timeline</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingPulse: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginBottom: 20,
        opacity: 0.8,
    },
    loadingText: {
        color: COLORS.textMuted,
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 2,
    },
    header: {
        height: 380,
        width: '100%',
        position: 'relative',
    },
    headerBg: {
        ...StyleSheet.absoluteFillObject,
        width: '100%',
        height: '100%',
    },
    headerOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    headerContent: {
        paddingTop: 60,
        paddingHorizontal: 24,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    greeting: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    userName: {
        fontSize: 28,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -0.5,
    },
    profileBtn: {
        padding: 2,
    },
    avatarBorder: {
        padding: 2,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.surfaceLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    },
    scoreOverview: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        padding: 24,
        borderRadius: 32,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    scoreRing: {
        padding: 4,
        borderRadius: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    scoreCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    scoreDigits: {
        fontSize: 32,
        fontWeight: '900',
        color: '#fff',
    },
    scoreTotal: {
        fontSize: 12,
        fontWeight: '700',
        color: 'rgba(255, 255, 255, 0.7)',
        marginTop: 8,
    },
    scoreStats: {
        marginLeft: 20,
        flex: 1,
    },
    scoreStatus: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 0.5,
    },
    lastScanDate: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginTop: 4,
    },
    trendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 6,
    },
    trendText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.success,
    },
    emptyScoreCard: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: 32,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    emptyText: {
        color: COLORS.textMuted,
        marginTop: 12,
        fontSize: 14,
        fontWeight: '600',
    },
    initBtn: {
        marginTop: 20,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    initBtnText: {
        color: '#fff',
        fontWeight: '900',
        fontSize: 12,
        letterSpacing: 1,
    },
    contentSection: {
        paddingHorizontal: 24,
        marginTop: -20,
    },
    sectionHeading: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 2,
        marginBottom: 16,
        marginTop: 32,
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 12,
    },
    metricCard: {
        width: (width - 60) / 2,
        backgroundColor: COLORS.surface,
        padding: 16,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        position: 'relative',
        overflow: 'hidden',
    },
    metricIconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    metricLabel: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontWeight: '600',
    },
    metricValue: {
        fontSize: 22,
        fontWeight: '900',
        color: '#fff',
        marginTop: 2,
    },
    metricGlow: {
        position: 'absolute',
        top: -20,
        right: -20,
        width: 40,
        height: 40,
        borderRadius: 20,
        opacity: 0.1,
    },
    diagnosticCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    diagRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    diagItem: {
        alignItems: 'center',
        flex: 1,
    },
    diagLabel: {
        fontSize: 9,
        fontWeight: '900',
        color: COLORS.textMuted,
        marginBottom: 6,
    },
    diagValue: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
    },
    diagDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    diagGrid: {
        marginTop: 20,
        gap: 12,
    },
    diagPoint: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        padding: 12,
        borderRadius: 12,
    },
    diagPointLabel: {
        flex: 1,
        fontSize: 13,
        color: '#fff',
        marginLeft: 10,
        fontWeight: '600',
    },
    diagPointValue: {
        fontSize: 14,
        fontWeight: '900',
        color: '#fff',
    },
    actionSection: {
        paddingHorizontal: 24,
    },
    actionGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    actionBox: {
        flex: 1,
        height: 100,
        borderRadius: 24,
        overflow: 'hidden',
    },
    actionInner: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    actionLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: '#fff',
    },
});

