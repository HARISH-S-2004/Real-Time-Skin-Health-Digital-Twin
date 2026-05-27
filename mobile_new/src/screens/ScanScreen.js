import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity, 
    FlatList, 
    StatusBar,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api/config';
import { COLORS } from '../constants/Theme';

const { width } = Dimensions.get('window');

export default function ScanScreen() {
    const navigation = useNavigation();
    const { token } = useAuth();
    const [history, setHistory] = useState([]);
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
                setHistory(data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5));
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderHistoryItem = ({ item }) => (
        <TouchableOpacity
            style={styles.historyCard}
            onPress={() => navigation.navigate('Report', { scanData: item })}
        >
            <View style={styles.historyInfo}>
                <View style={[styles.scoreBadge, { borderColor: (item.analysis?.health_score || 0) >= 80 ? COLORS.success : COLORS.primary }]}>
                    <Text style={[styles.scoreText, { color: (item.analysis?.health_score || 0) >= 80 ? COLORS.success : COLORS.primary }]}>
                        {item.analysis?.health_score || '--'}
                    </Text>
                </View>
                <View style={{ marginLeft: 16 }}>
                    <Text style={styles.historyDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
                    <Text style={styles.historyStatus}>{(item.analysis?.skin_type || 'Unknown').toUpperCase()} PROFILE</Text>
                </View>
            </View>
            <TouchableOpacity
                onPress={() => navigation.navigate('FaceModel', { modelUrl: item.model_url })}
                style={styles.modelBtn}
            >
                <MaterialCommunityIcons name="cube-scan" size={22} color={COLORS.primary} />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            <View style={styles.header}>
                <Text style={styles.title}>Scan Center</Text>
                <Text style={styles.subtitle}>DIAGNOSTIC SYSTEM INTERFACE</Text>
            </View>

            <TouchableOpacity 
                style={styles.mainAction} 
                onPress={() => navigation.navigate('Camera')}
                activeOpacity={0.8}
            >
                <LinearGradient
                    colors={COLORS.primaryGradient}
                    style={styles.actionGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.actionIcon}>
                        <MaterialCommunityIcons name="face-recognition" size={32} color="#fff" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.actionTitle}>INITIALIZE SCAN</Text>
                        <Text style={styles.actionSubtitle}>CAPTURE 3D SKIN ARCHITECTURE</Text>
                    </View>
                    <MaterialCommunityIcons name="shimmer" size={24} color="rgba(255,255,255,0.4)" />
                </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.secondaryAction} 
                onPress={() => navigation.navigate('FaceModel')}
                activeOpacity={0.8}
            >
                <View style={styles.secActionContent}>
                    <View style={styles.secActionIcon}>
                        <MaterialCommunityIcons name="cube-outline" size={28} color={COLORS.secondary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.secActionTitle}>LATEST TWIN MODEL</Text>
                        <Text style={styles.secActionSubtitle}>INTERACT WITH YOUR DIGITAL TWIN</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.textMuted} />
                </View>
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>ARCHIVED ANALYSES</Text>
                <TouchableOpacity onPress={() => navigation.navigate('History')}>
                    <Text style={styles.viewAll}>VIEW ALL</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loadingState}>
                    <Text style={styles.loadingText}>SYNCING BIOMETRIC DATA...</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    renderItem={renderHistoryItem}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons name="database-off-outline" size={48} color="rgba(255,255,255,0.05)" />
                            <Text style={styles.emptyText}>NO DATA IN TIMELINE</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 24,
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
    mainAction: {
        marginHorizontal: 24,
        borderRadius: 24,
        overflow: 'hidden',
        elevation: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        marginBottom: 20,
    },
    actionGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 24,
    },
    actionIcon: {
        width: 60,
        height: 60,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 20,
    },
    actionTitle: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 1,
    },
    actionSubtitle: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '700',
        marginTop: 4,
        letterSpacing: 0.5,
    },
    secondaryAction: {
        marginHorizontal: 24,
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        marginBottom: 32,
    },
    secActionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
    },
    secActionIcon: {
        width: 50,
        height: 50,
        backgroundColor: 'rgba(236, 72, 153, 0.05)',
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    secActionTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: 0.5,
    },
    secActionSubtitle: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontWeight: '700',
        marginTop: 2,
        letterSpacing: 0.5,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 2,
    },
    viewAll: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.primary,
        letterSpacing: 1,
    },
    listContent: {
        paddingHorizontal: 24,
        paddingBottom: 100,
    },
    historyCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    historyInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    scoreBadge: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
    },
    scoreText: {
        fontSize: 18,
        fontWeight: '900',
    },
    historyDate: {
        fontSize: 15,
        fontWeight: '800',
        color: '#fff',
    },
    historyStatus: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontWeight: '700',
        marginTop: 2,
        letterSpacing: 0.5,
    },
    modelBtn: {
        padding: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: 12,
    },
    loadingState: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    loadingText: {
        color: COLORS.textMuted,
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
    },
    emptyState: {
        padding: 60,
        alignItems: 'center',
    },
    emptyText: {
        color: 'rgba(255, 255, 255, 0.1)',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 2,
        marginTop: 16,
    },
});
