import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const client = await pool.connect();
        const result = await client.query('SELECT * FROM expenses ORDER BY date DESC, id DESC');
        client.release();
        return NextResponse.json(result.rows);
    } catch (err) {
        console.error('Failed to fetch expenses:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { description, amount, date, frequency, category, target_account } = body;

        // Basic validation
        if (!description || !amount) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const client = await pool.connect();
        const query = `
      INSERT INTO expenses (description, amount, date, frequency, category, target_account)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
        const values = [
            description,
            amount,
            date || new Date(),
            frequency || 'one-time',
            category || 'General',
            target_account || 'expense'
        ];

        const result = await client.query(query, values);
        client.release();

        return NextResponse.json(result.rows[0], { status: 201 });
    } catch (err) {
        console.error('Failed to create expense:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
