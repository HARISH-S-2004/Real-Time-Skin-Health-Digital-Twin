import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', onPress: logout, style: 'destructive' },
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            {/* Profile Header */}
            <View style={styles.header}>
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.avatar}
                >
                    <MaterialCommunityIcons name="account" size={48} color="#fff" />
                </LinearGradient>
                <Text style={styles.name}>{user?.name || 'User Name'}</Text>
                <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>
            </View>

            {/* Menu Items */}
            <View style={styles.menu}>
                <TouchableOpacity style={styles.menuItem}>
                    <MaterialCommunityIcons name="account-edit" size={24} color="#667eea" />
                    <Text style={styles.menuText}>Edit Profile</Text>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#a0a0b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <MaterialCommunityIcons name="bell-outline" size={24} color="#667eea" />
                    <Text style={styles.menuText}>Notifications</Text>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#a0a0b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <MaterialCommunityIcons name="shield-check" size={24} color="#667eea" />
                    <Text style={styles.menuText}>Privacy & Security</Text>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#a0a0b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <MaterialCommunityIcons name="help-circle-outline" size={24} color="#667eea" />
                    <Text style={styles.menuText}>Help & Support</Text>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#a0a0b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <MaterialCommunityIcons name="information-outline" size={24} color="#667eea" />
                    <Text style={styles.menuText}>About</Text>
                    <MaterialCommunityIcons name="chevron-right" size={24} color="#a0a0b8" />
                </TouchableOpacity>
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <MaterialCommunityIcons name="logout" size={24} color="#EF4444" />
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            <Text style={styles.version}>Version 1.0.0</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1e',
    },
    header: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#a0a0b8',
    },
    menu: {
        paddingHorizontal: 24,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a2e',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#252538',
    },
    menuText: {
        flex: 1,
        fontSize: 16,
        color: '#fff',
        marginLeft: 12,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        marginHorizontal: 24,
        marginTop: 24,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#EF4444',
        marginLeft: 8,
    },
    version: {
        textAlign: 'center',
        color: '#6b6b85',
        fontSize: 12,
        marginTop: 24,
        marginBottom: 32,
    },
});
