import './FeaturePages.css';
import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

function RecurringExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    amount: '',
    category: 'Food',
    description: '',
    frequency: 'monthly',
    startDate: new Date().toISOString().split('T')[0]
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount || 0);

  // FETCH RECURRING EXPENSES
  const fetchExpenses = async () => {
    try {
      setError('');

      const data = await apiRequest('/recurring-expenses');
      setExpenses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // CREATE RECURRING EXPENSE
  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setSuccess('');
      setSaving(true);

      await apiRequest('/recurring-expenses', {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(form.amount),
          category: form.category,
          description: form.description.trim(),
          frequency: form.frequency,
          startDate: form.startDate
        })
      });

      setForm({
        amount: '',
        category: 'Food',
        description: '',
        frequency: 'monthly',
        startDate: new Date().toISOString().split('T')[0]
      });

      setSuccess('Recurring expense created successfully!');
      await fetchExpenses();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // PAUSE OR RESUME
  const handleStatusChange = async (expense) => {
    try {
      setError('');
      setSuccess('');

      await apiRequest(
        `/recurring-expenses/${expense._id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isActive: !expense.isActive
          })
        }
      );

      setSuccess(
        expense.isActive
          ? 'Recurring expense paused successfully!'
          : 'Recurring expense resumed successfully!'
      );

      await fetchExpenses();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE RECURRING EXPENSE
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this recurring expense?')) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      await apiRequest(`/recurring-expenses/${id}`, {
        method: 'DELETE'
      });

      setSuccess('Recurring expense deleted successfully!');
      await fetchExpenses();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeCount = expenses.filter(
    (expense) => expense.isActive
  ).length;

  const monthlyTotal = expenses.reduce((total, expense) => {
    if (!expense.isActive) return total;

    const amount = Number(expense.amount);

    if (expense.frequency === 'daily') {
      return total + amount * 30;
    }

    if (expense.frequency === 'weekly') {
      return total + amount * 4.33;
    }

    return total + amount;
  }, 0);

  return (
    <div className="recurring-page">

      <div className="recurring-header">
        <div>
          <p className="recurring-eyebrow">AUTOMATE YOUR TRACKING</p>
          <h1>Recurring Expenses</h1>
          <p>
            Keep track of regular payments without manually
            recording them every time.
          </p>
        </div>
      </div>

      {error && (
        <div className="recurring-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="recurring-message success-message">
          {success}
        </div>
      )}

      <div className="recurring-summary">

        <div className="recurring-summary-card">
          <span>Total recurring rules</span>
          <strong>{expenses.length}</strong>
        </div>

        <div className="recurring-summary-card">
          <span>Active rules</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="recurring-summary-card">
          <span>Estimated monthly total</span>
          <strong>{formatCurrency(monthlyTotal)}</strong>
        </div>

      </div>

      <section className="recurring-form-section">

        <div className="recurring-section-heading">
          <h2>Add recurring expense</h2>
          <p>Set up a payment that repeats regularly.</p>
        </div>

        <form className="recurring-form" onSubmit={handleCreate}>

          <div className="recurring-form-grid">

            <div className="recurring-field">
              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 1500"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
                }
                required
              />
            </div>

            <div className="recurring-field">
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health">Health</option>
                <option value="Education">Education</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="recurring-field">
              <label>Description</label>
              <input
                type="text"
                placeholder="e.g. Monthly internet bill"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                required
                maxLength={150}
              />
            </div>

            <div className="recurring-field">
              <label>Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) =>
                  setForm({ ...form, frequency: e.target.value })
                }
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div className="recurring-field">
              <label>Starting date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                required
              />
            </div>

          </div>

          <button
            type="submit"
            className="recurring-submit-btn"
            disabled={saving}
          >
            {saving ? 'Creating...' : 'Create recurring expense'}
          </button>

        </form>
      </section>

      <section className="recurring-list-section">

        <div className="recurring-section-heading">
          <h2>Your recurring expenses</h2>
          <p>Manage your regular payments here.</p>
        </div>

        {loading ? (
          <p className="recurring-empty">Loading recurring expenses...</p>
        ) : expenses.length === 0 ? (
          <div className="recurring-empty">
            <h3>No recurring expenses yet</h3>
            <p>Add your first recurring expense to get started.</p>
          </div>
        ) : (

          <div className="recurring-list">

            {expenses.map((expense) => (

              <article className="recurring-card" key={expense._id}>

                <div className="recurring-card-main">

                  <div className="recurring-card-details">
                    <h3>{expense.description}</h3>
                    <span>{expense.category}</span>
                  </div>

                  <div className="recurring-card-amount">
                    <strong>{formatCurrency(expense.amount)}</strong>
                    <span>{expense.frequency}</span>
                  </div>

                </div>

                <div className="recurring-card-bottom">

                  <div className="recurring-card-status">
                    <span
                      className={
                        expense.isActive
                          ? 'recurring-status-active'
                          : 'recurring-status-paused'
                      }
                    >
                      {expense.isActive ? 'Active' : 'Paused'}
                    </span>

                    <span>
                      Next date: {
                        new Date(expense.nextRunDate)
                          .toLocaleDateString('en-IN')
                      }
                    </span>
                  </div>

                  <div className="recurring-card-actions">

                    <button
                      type="button"
                      className="recurring-toggle-btn"
                      onClick={() => handleStatusChange(expense)}
                    >
                      {expense.isActive ? 'Pause' : 'Resume'}
                    </button>

                    <button
                      type="button"
                      className="recurring-delete-btn"
                      onClick={() => handleDelete(expense._id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default RecurringExpenses;
