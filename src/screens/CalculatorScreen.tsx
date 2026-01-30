import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Screen } from '../components/Screen';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { theme } from '../theme';
import { useAuth } from '../context/AuthContext';
import { addRecord } from '../database/operations';
import { Calculator, Calendar } from 'lucide-react-native';

export const CalculatorScreen = () => {
    const [amount, setAmount] = useState('');
    const [percentage, setPercentage] = useState('');
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const { user } = useAuth();
    const navigation = useNavigation();

    const calculateResult = () => {
        const amt = parseFloat(amount);
        const perc = parseFloat(percentage);
        if (isNaN(amt) || isNaN(perc)) return 0;
        return (amt * perc) / 100;
    };

    const handleSave = () => {
        if (!user) return;
        const amt = parseFloat(amount);
        const perc = parseFloat(percentage);

        if (isNaN(amt) || isNaN(perc)) {
            Alert.alert('Invalid Input', 'Please enter valid numbers');
            return;
        }

        const record = addRecord(user.id, amt, perc, date);
        if (record) {
            Alert.alert('Success', 'Record saved!');
            navigation.goBack();
        } else {
            Alert.alert('Error', 'Failed to save record');
        }
    };

    const onChangeDate = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
    };

    const result = calculateResult();

    return (
        <Screen>
            <View style={styles.header}>
                <Text style={styles.title}>New Calculation</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.iconRow}>
                    <Calculator color={theme.colors.primary} size={32} />
                </View>
                <Text style={styles.resultLabel}>Result</Text>
                <Text style={styles.resultValue}>${result.toFixed(2)}</Text>
            </View>

            <View style={styles.form}>
                <Input
                    label="Total Amount ($)"
                    placeholder="0.00"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                />

                <Input
                    label="Percentage (%)"
                    placeholder="0"
                    value={percentage}
                    onChangeText={setPercentage}
                    keyboardType="numeric"
                />

                <View style={styles.dateContainer}>
                    <Text style={styles.label}>Date</Text>
                    <TouchableOpacity
                        style={styles.dateBtn}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Calendar color={theme.colors.textSecondary} size={20} />
                        <Text style={styles.dateText}>{date.toLocaleDateString()}</Text>
                    </TouchableOpacity>
                </View>

                {showDatePicker && (
                    <DateTimePicker
                        value={date}
                        mode="date"
                        display="default"
                        onChange={onChangeDate}
                    />
                )}

                <View style={styles.spacer} />

                <Button title="Save Record" onPress={handleSave} />
                <Button title="Cancel" variant="secondary" onPress={() => navigation.goBack()} />
            </View>
        </Screen>
    );
};

const styles = StyleSheet.create({
    header: {
        marginBottom: theme.spacing.l,
    },
    title: {
        fontSize: theme.fontSize.title,
        color: theme.colors.text,
        fontWeight: 'bold',
    },
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    iconRow: {
        marginBottom: theme.spacing.m,
    },
    resultLabel: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.body,
        marginBottom: theme.spacing.s,
    },
    resultValue: {
        color: theme.colors.primary,
        fontSize: 48,
        fontWeight: 'bold',
    },
    form: {
        flex: 1,
    },
    dateContainer: {
        marginBottom: theme.spacing.m,
    },
    label: {
        color: theme.colors.textSecondary,
        fontSize: theme.fontSize.small,
        marginBottom: theme.spacing.s,
        fontWeight: '500',
    },
    dateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        gap: theme.spacing.s,
    },
    dateText: {
        color: theme.colors.text,
        fontSize: theme.fontSize.body,
    },
    spacer: {
        height: theme.spacing.l,
    }
});
