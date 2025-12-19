import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(request, { params }) {
    try {
        const { id } = params;

        if (!id) {
            return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
        }

        const client = await pool.connect();
        const result = await client.query('DELETE FROM expenses WHERE id = $1 RETURNING *', [id]);
        client.release();

        if (result.rowCount === 0) {
            return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
        }

        return NextResponse.json(result.rows[0]);
    } catch (err) {
        console.error('Failed to delete expense:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
