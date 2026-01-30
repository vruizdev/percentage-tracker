import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TouchableOpacity } from 'react-native';
import { Screen } from '../components/Screen';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { theme } from '../theme';
import { useAuth } from '../context/AuthContext';
import { addReminder, getReminders, Reminder } from '../database/operations';
import { schedulePushNotification, registerForPushNotificationsAsync } from '../utils/notifications';
import { Bell, Calendar, Trash2 } from 'lucide-react-native';

export const RemindersScreen = () => {
    const { user } = useAuth();
    const [dateStr, setDateStr] = useState('');
    const [timeStr, setTimeStr] = useState('09:00');
    const [message, setMessage] = useState('Entregar 10%');
    const [reminders, setReminders] = useState<Reminder[]>([]);

    useEffect(() => {
        registerForPushNotificationsAsync();
        loadReminders();
    }, [user]);

    const loadReminders = () => {
        if (user) {
            // Assuming we want to show all future reminders or current month. 
            // For MVP, simplifying to show current month reminders or all.
            // Using current month for now as per DB requirements.
            const currentMonth = new Date().toISOString().slice(0, 7);
            setReminders(getReminders(user.id, currentMonth));
        }
    };

    const handleSchedule = async () => {
        if (!user) return;

        // Parse Date
        // Expected format YYYY-MM-DD HH:mm
        const dateParts = dateStr.split('-');
        const timeParts = timeStr.split(':');

        if (dateParts.length !== 3 || timeParts.length !== 2) {
            Alert.alert('Invalid Date/Time', 'Please use YYYY-MM-DD and HH:mm format');
            return;
        }

        const targetDate = new Date(
            parseInt(dateParts[0]),
            parseInt(dateParts[1]) - 1,
            parseInt(dateParts[2]),
            parseInt(timeParts[0]),
            parseInt(timeParts[1])
        );

        if (isNaN(targetDate.getTime())) {
            Alert.alert('Invalid Date', 'Check your input');
            return;
        }

        const now = new Date();
        const diffSeconds = (targetDate.getTime() - now.getTime()) / 1000;

        if (diffSeconds <= 0) {
            Alert.alert('Invalid Time', 'Please choose a time in the future');
            return;
        }

        // Save to DB
        const month = dateStr.slice(0, 7);
        addReminder(user.id, month, targetDate.toISOString(), message);

        // Schedule Notification
        await schedulePushNotification('Reminder', message, diffSeconds);

        Alert.alert('Scheduled', 'Notification set!');
        loadReminders();
        setDateStr('');
    };

    return (
        <Screen>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <Bell color={theme.colors.accent} size={32} />
                </View>
                <Text style={styles.title}>Reminders</Text>
            </View>

            <View style={styles.formCard}>
                <Text style={styles.subtitle}>New Reminder</Text>
                <Input
                    label="Date (YYYY-MM-DD)"
                    placeholder="2026-01-20"
                    value={dateStr}
                    onChangeText={setDateStr}
                    keyboardType="numbers-and-punctuation"
                />
                <View style={styles.row}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                        <Input
                            label="Time (HH:mm)"
                            placeholder="09:00"
                            value={timeStr}
                            onChangeText={setTimeStr}
                        />
                    </View>
                    <View style={{ flex: 1.5 }}>
                        <Input
                            label="Message"
                            value={message}
                            onChangeText={setMessage}
                        />
                    </View>
                </View>

                <Button title="Set Reminder" onPress={handleSchedule} />
            </View>

            <Text style={styles.sectionTitle}>Upcoming</Text>
            <FlatList
                data={reminders}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.reminderItem}>
                        <Calendar color={theme.colors.textSecondary} size={20} />
                        <View style={styles.reminderContent}>
                            <Text style={styles.reminderMsg}>{item.message}</Text>
                            <Text style={styles.reminderTime}>{new Date(item.reminder_date).toLocaleString()}</Text>
                        </View>
                    </View>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No reminders set.</Text>}
            />
        </Screen>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    iconContainer: {
        marginRight: theme.spacing.m,
    },
    title: {
        fontSize: theme.fontSize.header,
        color: theme.colors.text,
        fontWeight: 'bold',
    },
    formCard: {
        backgroundColor: theme.colors.card,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.l,
    },
    subtitle: {
        color: theme.colors.text,
        fontSize: theme.fontSize.subtitle,
        fontWeight: 'bold',
        marginBottom: theme.spacing.m,
    },
    row: {
        flexDirection: 'row',
    },
    sectionTitle: {
        color: theme.colors.text,
        fontSize: theme.fontSize.subtitle,
        marginBottom: theme.spacing.m,
        fontWeight: 'bold',
    },
    reminderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.inputBackground,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.s,
        marginBottom: theme.spacing.s,
    },
    reminderContent: {
        marginLeft: theme.spacing.m,
    },
    reminderMsg: {
        color: theme.colors.text,
        fontWeight: 'bold',
    },
    reminderTime: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.small,
    },
    emptyText: {
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: theme.spacing.m,
    }
});
