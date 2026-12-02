import './FeaturePages.css';
import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [contributions, setContributions] = useState({});

  const [form, setForm] = useState({
    name: '',
    targetAmount: '',
    savedAmount: '0',
    targetDate: ''
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);

  // FETCH SAVINGS GOALS
  const fetchGoals = async () => {
    try {
      setError('');
      const data = await apiRequest('/savings-goals');
      setGoals(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // CREATE A NEW GOAL
  const handleCreateGoal = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setSuccess('');
      setSaving(true);

      const goalData = {
        name: form.name.trim(),
        targetAmount: Number(form.targetAmount),
        savedAmount: Number(form.savedAmount),
        targetDate: form.targetDate || null
      };

      await apiRequest('/savings-goals', {
        method: 'POST',
        body: JSON.stringify(goalData)
      });

      setForm({
        name: '',
        targetAmount: '',
        savedAmount: '0',
        targetDate: ''
      });

      setSuccess('Savings goal created successfully!');
      await fetchGoals();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ADD SAVINGS TO A GOAL
  const handleAddSavings = async (goal) => {
    const contribution = Number(contributions[goal._id]);

    if (!Number.isFinite(contribution) || contribution <= 0) {
      setError('Please enter a valid savings amount.');
      return;
    }

    const newSavedAmount = Number(goal.savedAmount) + contribution;

    if (newSavedAmount > Number(goal.targetAmount)) {
      setError('Savings cannot exceed the target amount.');
      return;
    }

    try {
      setError('');
      setSuccess('');

      await apiRequest(`/savings-goals/${goal._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          savedAmount: newSavedAmount
        })
      });

      setContributions((previous) => ({
        ...previous,
        [goal._id]: ''
      }));

      setSuccess('Savings progress updated successfully!');
      await fetchGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE A GOAL
  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm('Are you sure you want to delete this savings goal?')) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      await apiRequest(`/savings-goals/${goalId}`, {
        method: 'DELETE'
      });

      setSuccess('Savings goal deleted successfully!');
      await fetchGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalTarget = goals.reduce(
    (total, goal) => total + Number(goal.targetAmount),
    0
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + Number(goal.savedAmount),
    0
  );

  return (
    <div className="savings-page">

      <div className="savings-header">
        <div>
          <p className="savings-eyebrow">PLAN FOR WHAT MATTERS</p>
          <h1>Savings Goals</h1>
          <p>Turn your financial plans into achievable milestones.</p>
        </div>
      </div>

      {error && (
        <div className="savings-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="savings-message success-message">
          {success}
        </div>
      )}

      <div className="savings-summary">

        <div className="savings-summary-card">
          <span>Total goals</span>
          <strong>{goals.length}</strong>
        </div>

        <div className="savings-summary-card">
          <span>Total target</span>
          <strong>{formatCurrency(totalTarget)}</strong>
        </div>

        <div className="savings-summary-card">
          <span>Total saved</span>
          <strong>{formatCurrency(totalSaved)}</strong>
        </div>

      </div>

      <section className="savings-form-section">
        <div className="savings-section-heading">
          <h2>Create a savings goal</h2>
          <p>Decide what you're saving for and set your target.</p>
        </div>

        <form className="savings-form" onSubmit={handleCreateGoal}>

          <div className="savings-form-grid">

            <div className="savings-field">
              <label>Goal name</label>
              <input
                type="text"
                placeholder="e.g. New laptop"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
                maxLength={100}
              />
            </div>

            <div className="savings-field">
              <label>Target amount (₹)</label>
              <input
                type="number"
                placeholder="e.g. 50000"
                min="0.01"
                step="0.01"
                value={form.targetAmount}
                onChange={(e) =>
                  setForm({ ...form, targetAmount: e.target.value })
                }
                required
              />
            </div>

            <div className="savings-field">
              <label>Already saved (₹)</label>
              <input
                type="number"
                placeholder="0"
                min="0"
                step="0.01"
                value={form.savedAmount}
                onChange={(e) =>
                  setForm({ ...form, savedAmount: e.target.value })
                }
              />
            </div>

            <div className="savings-field">
              <label>Target date</label>
              <input
                type="date"
                value={form.targetDate}
                onChange={(e) =>
                  setForm({ ...form, targetDate: e.target.value })
                }
              />
            </div>

          </div>

          <button
            type="submit"
            className="savings-submit-btn"
            disabled={saving}
          >
            {saving ? 'Creating...' : 'Create savings goal'}
          </button>

        </form>
      </section>

      <section className="savings-goals-section">

        <div className="savings-section-heading">
          <h2>Your goals</h2>
          <p>Keep track of how close you are to achieving them.</p>
        </div>

        {loading ? (
          <p className="savings-empty">Loading your savings goals...</p>
        ) : goals.length === 0 ? (
          <div className="savings-empty">
            <h3>No savings goals yet</h3>
            <p>Create your first goal to start tracking your savings.</p>
          </div>
        ) : (

          <div className="savings-goals-grid">

            {goals.map((goal) => {
              const target = Number(goal.targetAmount);
              const saved = Number(goal.savedAmount);
              const remaining = Math.max(target - saved, 0);
              const percentage = target > 0
                ? Math.min((saved / target) * 100, 100)
                : 0;

              const completed = saved >= target;

              return (
                <article className="savings-goal-card" key={goal._id}>

                  <div className="savings-goal-top">
                    <div>
                      <h3>{goal.name}</h3>
                      {goal.targetDate && (
                        <span className="savings-target-date">
                          Target: {new Date(goal.targetDate).toLocaleDateString('en-IN')}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="savings-delete-btn"
                      onClick={() => handleDeleteGoal(goal._id)}
                    >
                      Delete
                    </button>
                  </div>

                  <div className="savings-progress-info">
                    <strong>{formatCurrency(saved)}</strong>
                    <span>of {formatCurrency(target)}</span>
                  </div>

                  <div className="savings-progress-track">
                    <div
                      className="savings-progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="savings-progress-labels">
                    <span>{percentage.toFixed(1)}% completed</span>
                    <span>
                      {completed
                        ? 'Goal achieved!'
                        : `${formatCurrency(remaining)} remaining`}
                    </span>
                  </div>

                  {!completed && (
                    <div className="savings-contribution">

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Amount to add (₹)"
                        value={contributions[goal._id] || ''}
                        onChange={(e) =>
                          setContributions((previous) => ({
                            ...previous,
                            [goal._id]: e.target.value
                          }))
                        }
                      />

                      <button
                        type="button"
                        onClick={() => handleAddSavings(goal)}
                      >
                        Add savings
                      </button>

                    </div>
                  )}

                </article>
              );
            })}

          </div>
        )}

      </section>

    </div>
  );
}

export default SavingsGoals;
