'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function ExpenseCharts({ expenses }) {
    // 1. Process Data for Category Pie Chart (Expenses Only)
    const categoryData = expenses
        .filter(e => e.target_account === 'expense')
        .reduce((acc, curr) => {
            const existing = acc.find(item => item.name === curr.category);
            if (existing) {
                existing.value += Number(curr.amount);
            } else {
                acc.push({ name: curr.category, value: Number(curr.amount) });
            }
            return acc;
        }, []);

    // 2. Process Data for Wealth Distribution Bar Chart
    const accountData = [
        { name: 'Expenses', value: 0 },
        { name: 'Savings', value: 0 },
        { name: 'Investments', value: 0 },
    ];

    expenses.forEach(e => {
        if (e.target_account === 'expense') accountData[0].value += Number(e.amount);
        if (e.target_account === 'savings') accountData[1].value += Number(e.amount);
        if (e.target_account === 'investment') accountData[2].value += Number(e.amount);
    });

    if (expenses.length === 0) return null;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Category Pie Chart */}
            <div className="card h-[400px] flex flex-col p-4">
                <h3 className="text-lg font-semibold mb-4 text-center text-muted-foreground uppercase tracking-wide">Expense Categories</h3>
                <div style={{ width: '100%', height: '300px' }}>
                    {categoryData.length > 0 ? (
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#18181b', borderRadius: '8px', border: 'none', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                            No expense data yet.
                        </div>
                    )}
                </div>
            </div>

            {/* Wealth Distribution Bar Chart */}
            <div className="card h-[400px] flex flex-col p-4">
                <h3 className="text-lg font-semibold mb-4 text-center text-muted-foreground uppercase tracking-wide">Wealth Distribution</h3>
                <div style={{ width: '100%', height: '300px' }}>
                    <ResponsiveContainer>
                        <BarChart data={accountData}>
                            <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                contentStyle={{ backgroundColor: '#18181b', borderRadius: '8px', border: 'none', color: '#fff' }}
                            />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {accountData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.name === 'Expenses' ? '#ef4444' : entry.name === 'Savings' ? '#10b981' : '#3b82f6'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
