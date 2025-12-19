'use client';

import { useState, useEffect } from 'react';
import { Wallet, TrendingUp, CreditCard, Plus, Trash2, Calendar, DollarSign, Tag, Edit2, X } from 'lucide-react';
import ExpenseCharts from '@/components/ExpenseCharts';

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

  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);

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

  const startEdit = (expense) => {
    setEditingId(expense.id);
    // Format date for input: YYYY-MM-DD
    const dateStr = new Date(expense.date).toISOString().split('T')[0];
    setEditData({ ...expense, date: dateStr });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/expenses/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (res.ok) {
        const updated = await res.json();
        setExpenses(expenses.map(e => e.id === editingId ? updated : e));
        setEditingId(null);
        setEditData(null);
      }
    } catch (error) {
      console.error('Error updating:', error);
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
      <header className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            My Wealth
          </h1>
          <p className="text-muted-foreground">Personal Finance Dashboard</p>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-slide-up">
        <SummaryCard
          title="Expenses"
          amount={totalExpenses}
          icon={<CreditCard className="w-6 h-6 text-pink-400" />}
          trend="Total spent"
        />
        <SummaryCard
          title="Savings"
          amount={totalSavings}
          icon={<Wallet className="w-6 h-6 text-emerald-400" />}
          trend="Total saved"
        />
        <SummaryCard
          title="Investments"
          amount={totalInvestments}
          icon={<TrendingUp className="w-6 h-6 text-violet-400" />}
          trend="Total invested"
        />
      </div>

      {/* Visualizations */}
      <div className="animate-slide-up text-foreground" style={{ animationDelay: '0.1s' }}>
        <ExpenseCharts expenses={expenses} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Entry Form */}
        <div className="lg:col-span-1">
          <div className="card sticky top-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> New Entry
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Description</label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Salary, Rent, Stock"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Amount</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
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
                    placeholder="Category"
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
          <div className="card min-h-[500px]">
            <h2 className="text-xl font-semibold mb-6">Recent Transactions</h2>

            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : expenses.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No transactions found.</p>
            ) : (
              <div className="space-y-4">
                {expenses.map((expense, i) => (
                  <div
                    key={expense.id}
                    className="group flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all animate-slide-up"
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${expense.target_account === 'investment' ? 'bg-violet-500/20 text-violet-400' :
                        expense.target_account === 'savings' ? 'bg-emerald-500/20 text-emerald-400' :
                          'bg-pink-500/20 text-pink-400'
                        }`}>
                        {expense.target_account === 'investment' ? <TrendingUp size={20} /> :
                          expense.target_account === 'savings' ? <Wallet size={20} /> :
                            <CreditCard size={20} />}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-100">{expense.description}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1"><Calendar size={13} /> {new Date(expense.date).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Tag size={13} /> {expense.category}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] uppercase tracking-wider">{expense.frequency}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className={`font-bold text-lg ${expense.target_account === 'expense' ? 'text-slate-200' : 'text-emerald-400'
                        }`}>
                        {expense.target_account === 'expense' ? '-' : '+'}
                        ${Number(expense.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => startEdit(expense)}
                          className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal (Simple overlay) */}
      {editingId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="card w-full max-w-lg relative bg-[#09090b] border-slate-700">
            <button
              onClick={() => { setEditingId(null); setEditData(null); }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-white"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-6">Edit Transaction</h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="label">Description</label>
                <input
                  type="text"
                  className="input"
                  value={editData.description}
                  onChange={e => setEditData({ ...editData, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={editData.amount}
                    onChange={e => setEditData({ ...editData, amount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    className="input"
                    value={editData.date}
                    onChange={e => setEditData({ ...editData, date: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Type</label>
                  <select
                    className="input"
                    value={editData.target_account}
                    onChange={e => setEditData({ ...editData, target_account: e.target.value })}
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
                    value={editData.frequency}
                    onChange={e => setEditData({ ...editData, frequency: e.target.value })}
                  >
                    <option value="one-time">One-time</option>
                    <option value="recurring">Recurring</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingId(null)} className="btn btn-ghost w-full">Cancel</button>
                <button type="submit" className="btn btn-primary w-full">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, amount, icon, trend }) {
  return (
    <div className="card relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform scale-150 translate-x-2 -translate-y-2">
        {icon}
      </div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-muted-foreground font-medium text-sm uppercase tracking-wider">{title}</h3>
        <div className="p-2 rounded-lg bg-white/5">{icon}</div>
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-bold text-white tracking-tight">
          ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-muted-foreground">{trend}</p>
      </div>
    </div>
  );
}
