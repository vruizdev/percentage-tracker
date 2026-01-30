
// Mock setup must be self-contained or use jest.mock
jest.mock('../database/db', () => ({
    db: {
        runSync: jest.fn(),
        getFirstSync: jest.fn(),
        getAllSync: jest.fn(),
    }
}));

// Import the mocked dependency to assert on it
import { db } from '../database/db';
import { addRecord, getMonthTotal, registerUser, deleteRecord } from '../database/operations';

describe('Database Operations', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('registerUser should insert user and return it', () => {
        // Cast to jest.Mock to get type safety and mock methods
        (db.runSync as jest.Mock).mockReturnValue({ lastInsertRowId: 1 });
        (db.getFirstSync as jest.Mock).mockReturnValue({ id: 1, name: 'TestUser', email: 'test@test.com' });

        const user = registerUser('TestUser', 'test@test.com');

        expect(db.runSync).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO users'),
            'TestUser',
            'test@test.com'
        );
        expect(user).toEqual({ id: 1, name: 'TestUser', email: 'test@test.com' });
    });

    test('addRecord should calculate result correctly and save', () => {
        (db.runSync as jest.Mock).mockReturnValue({ lastInsertRowId: 10 });
        (db.getFirstSync as jest.Mock).mockReturnValue({
            id: 10,
            user_id: 1,
            amount: 100,
            percentage: 10,
            result: 10,
            month: '2026-01'
        });

        const record = addRecord(1, 100, 10);

        expect(db.runSync).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO records'),
            1, 100, 10, 10, expect.any(String), expect.any(String)
        );
        expect(record?.result).toBe(10);
    });

    test('getMonthTotal should return sum from DB', () => {
        (db.getFirstSync as jest.Mock).mockReturnValue({ total: 150.50 });

        const total = getMonthTotal(1, '2026-01');

        expect(db.getFirstSync).toHaveBeenCalledWith(
            expect.stringContaining('SELECT SUM'),
            1, '2026-01'
        );
        expect(total).toBe(150.50);
    });

    test('deleteRecord should remove record and return true', () => {
        (db.runSync as jest.Mock).mockReturnValue({ changes: 1 });

        const result = deleteRecord(10);

        expect(db.runSync).toHaveBeenCalledWith(
            expect.stringContaining('DELETE FROM records'),
            10
        );
        expect(result).toBe(true);
    });
});
