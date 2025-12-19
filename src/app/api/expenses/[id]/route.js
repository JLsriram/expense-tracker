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

export async function PATCH(request, { params }) {
    try {
        const { id } = params;
        const body = await request.json();
        const { description, amount, date, frequency, category, target_account } = body;

        if (!id) {
            return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
        }

        const client = await pool.connect();

        // Dynamic query construction to update only provided fields
        const fields = [];
        const values = [];
        let idx = 1;

        if (description !== undefined) { fields.push(`description = $${idx++}`); values.push(description); }
        if (amount !== undefined) { fields.push(`amount = $${idx++}`); values.push(amount); }
        if (date !== undefined) { fields.push(`date = $${idx++}`); values.push(date); }
        if (frequency !== undefined) { fields.push(`frequency = $${idx++}`); values.push(frequency); }
        if (category !== undefined) { fields.push(`category = $${idx++}`); values.push(category); }
        if (target_account !== undefined) { fields.push(`target_account = $${idx++}`); values.push(target_account); }

        if (fields.length === 0) {
            client.release();
            return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
        }

        values.push(id);
        const query = `UPDATE expenses SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`;

        const result = await client.query(query, values);
        client.release();

        if (result.rowCount === 0) {
            return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
        }

        return NextResponse.json(result.rows[0]);
    } catch (err) {
        console.error('Failed to update expense:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
