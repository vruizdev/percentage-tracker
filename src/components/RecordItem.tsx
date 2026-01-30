import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../theme';
import { Record } from '../database/operations';
import { CircleDollarSign, Trash2 } from 'lucide-react-native';

interface RecordItemProps {
    record: Record;
    onDelete?: (id: number) => void;
}

export const RecordItem = ({ record, onDelete }: RecordItemProps) => {
    const date = new Date(record.created_at).toLocaleDateString();

    return (
        <View style={styles.container}>
            <View style={styles.leftContent}>
                <View style={styles.iconContainer}>
                    <CircleDollarSign color={theme.colors.primary} size={24} />
                </View>
                <View style={styles.content}>
                    <Text style={styles.amount}>${record.result.toFixed(2)}</Text>
                    <Text style={styles.subtitle}>{record.percentage}% of ${record.amount}</Text>
                </View>
            </View>

            <View style={styles.rightContent}>
                <Text style={styles.date}>{date}</Text>
                {onDelete && (
                    <TouchableOpacity onPress={() => onDelete(record.id)} style={styles.deleteBtn}>
                        <Trash2 color={theme.colors.danger} size={20} />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.s,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    rightContent: {
        alignItems: 'flex-end',
    },
    iconContainer: {
        marginRight: theme.spacing.m,
        padding: theme.spacing.s,
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.s,
    },
    content: {
        flex: 1,
    },
    amount: {
        color: theme.colors.text,
        fontSize: theme.fontSize.body,
        fontWeight: 'bold',
    },
    subtitle: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.small,
    },
    date: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.small,
        marginBottom: theme.spacing.s,
    },
    deleteBtn: {
        padding: 4,
    }
});
