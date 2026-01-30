import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Screen } from '../components/Screen';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { theme } from '../theme';
import { UserPlus } from 'lucide-react-native';

export const RegisterScreen = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const { register, isLoading } = useAuth();

    const handleRegister = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Please enter a username');
            return;
        }

        const success = await register(name, email);
        if (!success) {
            Alert.alert('Error', 'Registration failed. Try a different username.');
        }
    };

    return (
        <Screen>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <UserPlus size={40} color={theme.colors.accent} />
                </View>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Start tracking your finances today</Text>
            </View>

            <View style={styles.form}>
                <Input
                    label="Username"
                    placeholder="Choose a username"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="none"
                />

                <Input
                    label="Email (Optional)"
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Button
                    title="Sign Up"
                    onPress={handleRegister}
                    loading={isLoading}
                />
            </View>
        </Screen>
    );
};

const styles = StyleSheet.create({
    header: {
        marginTop: theme.spacing.xl,
        marginBottom: theme.spacing.xl,
        alignItems: 'center',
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
    },
    form: {
        flex: 1,
    }
});
