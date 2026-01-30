import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
// ... (imports remain)

// ...

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';
import { getMonthTotal, getRecordsByMonth, deleteRecord, Record } from '../database/operations';
import { RecordItem } from '../components/RecordItem';
import { Plus, Bell, LogOut, RefreshCcw, ChevronLeft, ChevronRight } from 'lucide-react-native';

export const HomeScreen = () => {
    const { user, logout } = useAuth();
    const navigation = useNavigation<any>();
    const [records, setRecords] = useState<Record[]>([]);
    const [total, setTotal] = useState(0);

    // Use local time for initial state
    const [currentMonth, setCurrentMonth] = useState(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    });

    const changeMonth = (direction: -1 | 1) => {
        const [year, month] = currentMonth.split('-').map(Number);
        const date = new Date(year, month - 1 + direction, 1); // JS months are 0-indexed
        const newYear = date.getFullYear();
        const newMonth = String(date.getMonth() + 1).padStart(2, '0');
        setCurrentMonth(`${newYear}-${newMonth}`);
    };

    const loadData = useCallback(() => {
        if (!user) return;
        const monthRecords = getRecordsByMonth(user.id, currentMonth);
        const monthTotal = getMonthTotal(user.id, currentMonth);
        setRecords(monthRecords);
        setTotal(monthTotal);
    }, [user, currentMonth]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const handleDelete = (id: number) => {
        Alert.alert(
            "Delete Record",
            "Are you sure you want to delete this record?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        const success = deleteRecord(id);
                        if (success) {
                            loadData();
                        }
                    }
                }
            ]
        );
    };

    const monthLabel = new Date(currentMonth + '-01T12:00:00') // Add time to avoid timezone shifts
        .toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    return (
        <Screen>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {user?.name}</Text>
                    <Text style={styles.date}>Track your progress</Text>
                </View>
                <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                    <LogOut color={theme.colors.danger} size={24} />
                </TouchableOpacity>
            </View>

            {/* Monthly Summary Card */}
            <View style={styles.summaryCard}>
                <View style={styles.monthRow}>
                    <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.navBtn}>
                        <ChevronLeft color={theme.colors.primary} size={24} />
                    </TouchableOpacity>

                    <Text style={styles.monthLabel}>{monthLabel}</Text>

                    <TouchableOpacity onPress={() => changeMonth(1)} style={styles.navBtn}>
                        <ChevronRight color={theme.colors.primary} size={24} />
                    </TouchableOpacity>
                </View>
                <Text style={styles.totalLabel}>Total Percentage Value</Text>
                <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actions}>
                <Button
                    title="Add New"
                    onPress={() => navigation.navigate('Calculator')}
                    style={styles.actionBtn}
                    variant="primary"
                />
                <Button
                    title="Reminders"
                    onPress={() => navigation.navigate('Reminders')}
                    style={styles.actionBtn}
                    variant="secondary"
                />
            </View>

            {/* Recent Records */}
            <View style={styles.listContainer}>
                <View style={styles.listHeader}>
                    <Text style={styles.sectionTitle}>Recent Records</Text>
                    <TouchableOpacity onPress={loadData}>
                        <RefreshCcw size={20} color={theme.colors.primary} />
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={records}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => <RecordItem record={item} onDelete={handleDelete} />}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No records for this month</Text>
                        </View>
                    }
                />
            </View>

            {/* Floating Action Button (Alternative) */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('Calculator')}
            >
                <Plus color="#FFF" size={32} />
            </TouchableOpacity>
        </Screen>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    greeting: {
        fontSize: theme.fontSize.title,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    date: {
        fontSize: theme.fontSize.body,
        color: theme.colors.textSecondary,
    },
    logoutBtn: {
        padding: 8
    },
    summaryCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        marginBottom: theme.spacing.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    monthRow: {
        flexDirection: 'row',
        marginBottom: theme.spacing.s,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    monthLabel: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        fontSize: theme.fontSize.body,
        textTransform: 'uppercase',
    },
    navBtn: {
        padding: 4,
    },
    totalLabel: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.small,
    },
    totalValue: {
        color: theme.colors.text,
        fontSize: 40,
        fontWeight: 'bold',
        marginVertical: theme.spacing.s,
    },
    actions: {
        flexDirection: 'row',
        gap: theme.spacing.m,
        marginBottom: theme.spacing.l,
    },
    actionBtn: {
        flex: 1,
    },
    listContainer: {
        flex: 1,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    sectionTitle: {
        fontSize: theme.fontSize.subtitle,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    emptyState: {
        padding: theme.spacing.xl,
        alignItems: 'center',
    },
    emptyText: {
        color: theme.colors.textSecondary,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    }
});
