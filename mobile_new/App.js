import React from 'react';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider, useAuth } from './src/context/AuthContext';

function AppContent() {
    const { isAuthenticated } = useAuth();

    return (
        <>
            <StatusBar style="light" />
            <AppNavigator isLoggedIn={isAuthenticated} />
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
