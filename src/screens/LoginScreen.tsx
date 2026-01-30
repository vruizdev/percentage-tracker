import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../components/Screen';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';
import { WalletCards } from 'lucide-react-native';

export const LoginScreen = () => {
    const [name, setName] = useState('');
    const { login, isLoading } = useAuth();
    const navigation = useNavigation<any>();

    const handleLogin = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Please enter your username');
            return;
        }

        const success = await login(name);
        if (!success) {
            Alert.alert('User not found', 'Would you like to register instead?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Register', onPress: () => navigation.navigate('Register') }
            ]);
        }
    };

    return (
        <Screen style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <WalletCards size={48} color={theme.colors.primary} />
                </View>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>Track your percentages and payments</Text>
            </View>

            <View style={styles.form}>
                <Input
                    label="Username"
                    placeholder="Enter your username"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="none"
                />

                <Button
                    title="Login"
                    onPress={handleLogin}
                    loading={isLoading}
                />

                <View style={styles.registerContainer}>
                    <Text style={styles.registerText}>Don't have an account?</Text>
                    <Button
                        title="Create Account"
                        variant="secondary"
                        onPress={() => navigation.navigate('Register')}
                        style={styles.registerButton}
                    />
                </View>
            </View>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    title: {
        fontSize: theme.fontSize.header,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: theme.spacing.s,
    },
    subtitle: {
        fontSize: theme.fontSize.body,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    registerContainer: {
        marginTop: theme.spacing.xl,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
        paddingTop: theme.spacing.l,
    },
    registerText: {
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginBottom: theme.spacing.s,
    },
    registerButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: theme.colors.border,
    }
});
