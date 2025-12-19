'use client';

import { useState, useEffect } from 'react';
import { Wallet, TrendingUp, CreditCard, Plus, Trash2, Calendar, DollarSign, Tag } from 'lucide-react';

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'General',
    frequency: 'one-time',
    target_account: 'expense',
    date: new Date().toISOString().split('T')[0]
  });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await fetch('/api/expenses');
      const data = await res.json();
      setExpenses(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setExpenses(expenses.filter(e => e.id !== id));
      }
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        const newExpense = await res.json();
        setExpenses([newExpense, ...expenses]);
        setFormData({
          description: '',
          amount: '',
          category: 'General',
          frequency: 'one-time',
          target_account: 'expense',
          date: new Date().toISOString().split('T')[0]
        });
      }
    } catch (error) {
      console.error('Error adding:', error);
    } finally {
      setAdding(false);
    }
  };

  // Calculations
  const totalExpenses = expenses
    .filter(e => e.target_account === 'expense')
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  const totalSavings = expenses
    .filter(e => e.target_account === 'savings')
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  const totalInvestments = expenses
    .filter(e => e.target_account === 'investment')
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  return (
    <div className="container">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Finance Dashboard</h1>
        <p className="text-muted-foreground">Track your wealth distribution and spending.</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <SummaryCard
          title="Total Expenses"
          amount={totalExpenses}
          icon={<CreditCard className="w-6 h-6 text-red-400" />}
          color="border-red-500/20"
        />
        <SummaryCard
          title="Total Savings"
          amount={totalSavings}
          icon={<Wallet className="w-6 h-6 text-emerald-400" />}
          color="border-emerald-500/20"
        />
        <SummaryCard
          title="Total Investments"
          amount={totalInvestments}
          icon={<TrendingUp className="w-6 h-6 text-blue-400" />}
          color="border-blue-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Entry Form */}
        <div className="lg:col-span-1">
          <div className="card sticky top-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Add Entry
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Description</label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Grocery, Stock Purchase"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Amount</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="input pl-9"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    required
                    className="input"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Category</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Food"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Type</label>
                  <select
                    className="input"
                    value={formData.target_account}
                    onChange={e => setFormData({ ...formData, target_account: e.target.value })}
                  >
                    <option value="expense">Expense</option>
                    <option value="savings">Savings</option>
                    <option value="investment">Investment</option>
                  </select>
                </div>
                <div>
                  <label className="label">Frequency</label>
                  <select
                    className="input"
                    value={formData.frequency}
                    onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                  >
                    <option value="one-time">One-time</option>
                    <option value="recurring">Recurring</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={adding}
                className="btn btn-primary w-full justify-center"
              >
                {adding ? 'Adding...' : 'Add Transaction'}
              </button>
            </form>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>

            {loading ? (
              <p className="text-muted-foreground text-center py-8">Loading transactions...</p>
            ) : expenses.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No transactions found. Add one to get started!</p>
            ) : (
              <div className="space-y-4">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${expense.target_account === 'investment' ? 'bg-blue-500/10 text-blue-400' :
                        expense.target_account === 'savings' ? 'bg-emerald-500/10 text-emerald-400' :
                          'bg-red-500/10 text-red-400'
                        }`}>
                        {expense.target_account === 'investment' ? <TrendingUp size={20} /> :
                          expense.target_account === 'savings' ? <Wallet size={20} /> :
                            <CreditCard size={20} />}
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-200">{expense.description}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(expense.date).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Tag size={14} /> {expense.category}</span>
                          <span className="capitalize px-1.5 py-0.5 rounded bg-slate-700 text-xs">{expense.frequency}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`font-semibold text-lg ${expense.target_account === 'expense' ? 'text-slate-200' : 'text-emerald-400'
                        }`}>
                        {expense.target_account === 'expense' ? '-' : '+'}
                        ${Number(expense.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, amount, icon, color }) {
  return (
    <div className={`card ${color} border-l-4`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-muted-foreground font-medium">{title}</h3>
        {icon}
      </div>
      <p className="text-3xl font-bold">
        ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}
