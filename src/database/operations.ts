import { db } from './db';

// TYPES
export interface User {
    id: number;
    name: string;
    email?: string;
    created_at: string;
}

export interface Record {
    id: number;
    user_id: number;
    amount: number;
    percentage: number;
    result: number;
    record_date: string;
    month: string;
    created_at: string;
}

export interface Reminder {
    id: number;
    user_id: number;
    month: string;
    reminder_date: string;
    message: string;
    sent: number;
}

// USERS
export const registerUser = (name: string, email?: string): User | null => {
    try {
        const result = db.runSync('INSERT INTO users (name, email) VALUES (?, ?)', name, email ?? null);
        return getUser(result.lastInsertRowId);
    } catch (e) {
        console.error('Error registering user', e);
        return null;
    }
};

export const getUser = (id: number): User | null => {
    try {
        return db.getFirstSync<User>('SELECT * FROM users WHERE id = ?', id);
    } catch (e) {
        console.error('Error getting user', e);
        return null;
    }
};

export const getUserByName = (name: string): User | null => {
    try {
        return db.getFirstSync<User>('SELECT * FROM users WHERE name = ?', name);
    } catch (e) {
        console.error('Error getting user by name', e);
        return null;
    }
};

// RECORDS
export const addRecord = (userId: number, amount: number, percentage: number, date?: Date): Record | null => {
    const resultValue = (amount * percentage) / 100;
    const recordDate = date || new Date();

    // Use local time for month calculation to match UI
    const year = recordDate.getFullYear();
    const monthVal = String(recordDate.getMonth() + 1).padStart(2, '0');
    const month = `${year}-${monthVal}`;

    try {
        const res = db.runSync(
            'INSERT INTO records (user_id, amount, percentage, result, month, record_date) VALUES (?, ?, ?, ?, ?, ?)',
            userId, amount, percentage, resultValue, month, recordDate.toISOString()
        );
        return getRecord(res.lastInsertRowId);
    } catch (e) {
        console.error('Error adding record', e);
        return null;
    }
};

export const getRecord = (id: number): Record | null => {
    return db.getFirstSync<Record>('SELECT * FROM records WHERE id = ?', id);
};

export const getRecordsByMonth = (userId: number, month: string): Record[] => {
    try {
        return db.getAllSync<Record>('SELECT * FROM records WHERE user_id = ? AND month = ? ORDER BY record_date DESC', userId, month);
    } catch (e) {
        console.error('Error getting records', e);
        return [];
    }
};

export const getMonthTotal = (userId: number, month: string): number => {
    try {
        const res = db.getFirstSync<{ total: number }>('SELECT SUM(result) as total FROM records WHERE user_id = ? AND month = ?', userId, month);
        return res?.total || 0;
    } catch (e) {
        console.error('Error getting total', e);
        return 0;
    }
};

// DELETE RECORD
export const deleteRecord = (id: number): boolean => {
    try {
        db.runSync('DELETE FROM records WHERE id = ?', id);
        return true;
    } catch (e) {
        console.error('Error deleting record', e);
        return false;
    }
};

// REMINDERS
export const addReminder = (userId: number, month: string, reminderDate: string, message: string): boolean => {
    try {
        db.runSync(
            'INSERT INTO reminders (user_id, month, reminder_date, message) VALUES (?, ?, ?, ?)',
            userId, month, reminderDate, message
        );
        return true;
    } catch (e) {
        console.error('Error adding reminder', e);
        return false;
    }
};

export const getReminders = (userId: number, month: string): Reminder[] => {
    try {
        return db.getAllSync<Reminder>('SELECT * FROM reminders WHERE user_id = ? AND month = ?', userId, month);
    } catch (e) {
        console.error('Error getting reminders', e);
        return [];
    }
};
