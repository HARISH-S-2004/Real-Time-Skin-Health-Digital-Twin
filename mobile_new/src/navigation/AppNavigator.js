import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ImageBackground, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/Theme';

// Import Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ScanScreen from '../screens/ScanScreen';
import ProductsScreen from '../screens/ProductsScreen';
import MedicineScreen from '../screens/MedicineScreen';
import ColorPaletteScreen from '../screens/ColorPaletteScreen';
import SpecialistsScreen from '../screens/SpecialistsScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CameraScreen from '../screens/CameraScreen';
import FaceModelScreen from '../screens/FaceModelScreen';
import ReportScreen from '../screens/ReportScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack (Login/Register)
function AuthStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: '#0f0f1e' },
            }}
        >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
}

// Scan Stack
function ScanStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: '#0f0f1e' },
            }}
        >
            <Stack.Screen name="Scan" component={ScanScreen} />
            <Stack.Screen name="Camera" component={CameraScreen} />
            <Stack.Screen name="FaceModel" component={FaceModelScreen} />
            <Stack.Screen name="Report" component={ReportScreen} />
        </Stack.Navigator>
    );
}



// Main Tab Navigator
function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: 'rgba(10, 10, 31, 0.95)',
                    borderTopColor: 'rgba(255, 255, 255, 0.08)',
                    borderTopWidth: 1,
                    height: 85,
                    paddingBottom: 25,
                    paddingTop: 10,
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    elevation: 0,
                },
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textMuted,
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                },
            }}
        >
            <Tab.Screen
                name="Twin"
                component={DashboardScreen}
                options={{
                    tabBarLabel: 'Digital Twin',
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused ? customStyles.activeTabIcon : null}>
                            <MaterialCommunityIcons 
                                name={focused ? 'view-dashboard' : 'view-dashboard-outline'} 
                                size={size} 
                                color={color} 
                            />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Analysis"
                component={ScanStack}
                options={{
                    tabBarLabel: 'Analysis',
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused ? customStyles.activeTabIcon : null}>
                            <MaterialCommunityIcons 
                                name={focused ? 'camera-iris' : 'camera-outline'} 
                                size={size} 
                                color={color} 
                            />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Treatments"
                component={ProductsScreen}
                options={{
                    tabBarLabel: 'Treatments',
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused ? customStyles.activeTabIcon : null}>
                            <MaterialCommunityIcons 
                                name={focused ? 'bottle-tonic' : 'bottle-tonic-outline'} 
                                size={size} 
                                color={color} 
                            />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Ecosystem"
                component={MoreStack}
                options={{
                    tabBarLabel: 'Ecosystem',
                    tabBarIcon: ({ color, size, focused }) => (
                        <View style={focused ? customStyles.activeTabIcon : null}>
                            <MaterialCommunityIcons 
                                name={focused ? 'dots-grid' : 'menu'} 
                                size={size} 
                                color={color} 
                            />
                        </View>
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

const customStyles = StyleSheet.create({
    activeTabIcon: {
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        padding: 8,
        borderRadius: 12,
    }
});

// More Stack (Additional Features)
function MoreStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: '#0f0f1e' },
            }}
        >
            <Stack.Screen name="MoreMenu" component={MoreMenuScreen} />
            <Stack.Screen name="Medicine" component={MedicineScreen} />
            <Stack.Screen name="ColorPalette" component={ColorPaletteScreen} />
            <Stack.Screen name="Specialists" component={SpecialistsScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Report" component={ReportScreen} />
        </Stack.Navigator>
    );
}


function MoreMenuScreen({ navigation }) {
    const { user, logout } = useAuth();

    const menuItems = [
        { id: 'medicine', title: 'Medicine Guide', icon: 'pill', screen: 'Medicine', color: COLORS.secondary },
        { id: 'colors', title: 'Color Palette', icon: 'palette', screen: 'ColorPalette', color: COLORS.primary },
        { id: 'specialists', title: 'Find Specialists', icon: 'doctor', screen: 'Specialists', color: COLORS.accent },
        { id: 'history', title: 'Scan History', icon: 'history', screen: 'History', color: COLORS.warning || '#F59E0B' },
        { id: 'profile', title: 'Profile & Settings', icon: 'account-cog', screen: 'Profile', color: COLORS.success },
    ];

    return (
        <View style={menuStyles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header with Background */}
            <ImageBackground
                source={require('../../assets/dashboard_header.png')}
                style={menuStyles.header}
            >
                <LinearGradient
                    colors={['rgba(15, 15, 30, 0.4)', COLORS.background]}
                    style={menuStyles.headerOverlay}
                />
                <View style={menuStyles.headerContent}>
                    <Text style={menuStyles.headerTitle}>Environment</Text>
                    <Text style={menuStyles.headerSubtitle}>EXTEND SYSTEM CAPABILITIES</Text>
                </View>
            </ImageBackground>

            <ScrollView style={menuStyles.content} showsVerticalScrollIndicator={false}>
                {/* User Glass Card */}
                <View style={menuStyles.glassCard}>
                    <LinearGradient
                        colors={[COLORS.primary, COLORS.secondary]}
                        style={menuStyles.userAvatar}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Text style={menuStyles.userAvatarText}>
                            {user?.name?.charAt(0) || 'U'}
                        </Text>
                    </LinearGradient>
                    <View style={menuStyles.userInfo}>
                        <Text style={menuStyles.userName}>{user?.name?.toUpperCase() || 'ANONYMOUS UNIT'}</Text>
                        <Text style={menuStyles.userEmail}>{user?.email || 'unregistered@ecosystem.io'}</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                        <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* Menu Grid/List */}
                <View style={menuStyles.menuSection}>
                    {menuItems.map(item => (
                        <TouchableOpacity
                            key={item.id}
                            style={menuStyles.menuItem}
                            onPress={() => navigation.navigate(item.screen)}
                        >
                            <View style={[menuStyles.menuIcon, { backgroundColor: item.color + '15' }]}>
                                <MaterialCommunityIcons name={item.icon} size={24} color={item.color} />
                            </View>
                            <View style={menuStyles.menuItemContent}>
                                <Text style={menuStyles.menuTitle}>{item.title}</Text>
                                <Text style={menuStyles.menuDesc}>Configure and access {item.id} modules</Text>
                            </View>
                            <MaterialCommunityIcons name="arrow-right" size={18} color="rgba(255,255,255,0.2)" />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* System Actions */}
                <View style={menuStyles.systemActions}>
                    <TouchableOpacity style={menuStyles.logoutButton} onPress={logout}>
                        <LinearGradient
                            colors={['rgba(239, 68, 68, 0.1)', 'rgba(239, 68, 68, 0.05)']}
                            style={menuStyles.logoutGradient}
                        >
                            <MaterialCommunityIcons name="logout-variant" size={20} color="#EF4444" />
                            <Text style={menuStyles.logoutText}>TERMINATE SESSION</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}

const menuStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        height: 200,
        justifyContent: 'flex-end',
    },
    headerOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    headerContent: {
        paddingHorizontal: 24,
        paddingBottom: 24,
    },
    headerTitle: {
        fontSize: 36,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -1,
    },
    headerSubtitle: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.textMuted,
        letterSpacing: 2,
    },
    content: {
        flex: 1,
        marginTop: -20,
    },
    glassCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        marginHorizontal: 24,
        padding: 20,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        marginBottom: 24,
    },
    userAvatar: {
        width: 60,
        height: 60,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    userAvatarText: {
        fontSize: 24,
        fontWeight: '900',
        color: '#fff',
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 0.5,
    },
    userEmail: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    menuSection: {
        paddingHorizontal: 24,
        gap: 12,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
    },
    menuIcon: {
        width: 50,
        height: 50,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    menuItemContent: {
        flex: 1,
    },
    menuTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#fff',
    },
    menuDesc: {
        fontSize: 11,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    systemActions: {
        marginTop: 32,
        paddingHorizontal: 24,
    },
    logoutButton: {
        borderRadius: 18,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    logoutGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 16,
    },
    logoutText: {
        fontSize: 13,
        fontWeight: '900',
        color: '#EF4444',
        letterSpacing: 1,
    },
});

// Main App Navigator
export default function AppNavigator({ isLoggedIn }) {
    return (
        <NavigationContainer>
            {isLoggedIn ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
    );
}
