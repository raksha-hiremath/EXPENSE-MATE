
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';

function Auth({ onSuccess, onBack }) {
  const [isRegister, setIsRegister] = useState(false);
  const [authMethod, setAuthMethod] = useState('email');
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Keep reCAPTCHA instance between renders
  const recaptchaVerifierRef = useRef(null);
  const recaptchaContainerRef = useRef(null);

  const { login, register, phoneLogin } = useAuth();

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  // CLEAR RECAPTCHA
  const clearRecaptcha = () => {
    if (recaptchaVerifierRef.current) {
      recaptchaVerifierRef.current.clear();
      recaptchaVerifierRef.current = null;
    }
  };

  // CLEAN UP WHEN COMPONENT UNMOUNTS
  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  // EMAIL REGISTRATION AND LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    resetMessages();
    setLoading(true);

    try {
      if (isRegister) {
        await register(form);
      } else {
        await login({
          email: form.email,
          password: form.password
        });
      }

      onSuccess();

    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  // SEND OTP TO MOBILE NUMBER
  const sendOTP = async () => {
    resetMessages();

    if (!/^\+[1-9]\d{7,14}$/.test(phone.trim())) {
      setError(
        'Enter a valid phone number with country code, e.g. +919876543210'
      );
      return;
    }

    try {
      setLoading(true);

      // Create reCAPTCHA only if one does not already exist
      if (!recaptchaVerifierRef.current) {
        if (!recaptchaContainerRef.current) {
          throw new Error('reCAPTCHA container not found.');
        }

        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          recaptchaContainerRef.current,
          {
            size: 'invisible'
          }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        phone.trim(),
        recaptchaVerifierRef.current
      );

      setConfirmation(result);
      setSuccess('OTP sent successfully! Check your phone.');

    } catch (err) {
      console.error('OTP sending error:', err);

      setError(
        err.message || 'Failed to send OTP. Please try again.'
      );

      // Reset failed reCAPTCHA instance
      clearRecaptcha();

    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP AND LOGIN THROUGH EXPENSEMATE BACKEND
  const verifyOTP = async () => {
    resetMessages();

    if (!confirmation || otp.trim().length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }

    setLoading(true);

    try {
      // Verify OTP with Firebase
      const credential = await confirmation.confirm(otp.trim());

      // Get Firebase ID token
      const idToken = await credential.user.getIdToken();

      // Authenticate with ExpenseMate backend
      await phoneLogin(idToken, form.name);

      clearRecaptcha();

      onSuccess();

    } catch (err) {
      console.error('OTP verification error:', err);

      setError(
        err.message || 'OTP verification failed.'
      );

    } finally {
      setLoading(false);
    }
  };

  // SWITCH BETWEEN EMAIL AND PHONE AUTHENTICATION
  const switchMethod = (method) => {
    setAuthMethod(method);
    setConfirmation(null);
    setOtp('');
    setPhone('');
    resetMessages();
  };

  // SWITCH BETWEEN EMAIL LOGIN AND REGISTRATION
  const switchMode = () => {
    setIsRegister(!isRegister);
    resetMessages();
    setShowPassword(false);
  };

  // RESET PHONE ENTRY
  const changePhoneNumber = () => {
    setConfirmation(null);
    setOtp('');
    setPhone('');
    resetMessages();
  };

  return (
    <main className="auth-page">

      <button
        type="button"
        className="auth-back-button"
        onClick={onBack}
      >
        <span>←</span> Back to Home
      </button>

      <div className="auth-layout">

        {/* LEFT BRANDING PANEL */}

        <section className="auth-brand-panel">

          <div className="auth-brand-logo">
            Expense<span>Mate.</span>
          </div>

          <div className="auth-brand-content">

            <p className="auth-eyebrow">
              SMARTER MONEY MANAGEMENT
            </p>

            <h1>
              Your money.
              <br />
              Your goals.
              <br />
              <span>Your control.</span>
            </h1>

            <p className="auth-brand-description">
              Take charge of your finances with a simpler
              way to track expenses, manage budgets and
              build better financial habits.
            </p>

          </div>

          <div className="auth-visual">

            <div className="auth-visual-top">
              <span>MONTHLY OVERVIEW</span>
              <span className="auth-visual-dot">●</span>
            </div>

            <div className="auth-visual-balance">
              <span>Total budget</span>
              <strong>₹30,000</strong>
            </div>

            <div className="auth-visual-progress">
              <div />
            </div>

            <div className="auth-visual-bottom">

              <div>
                <span>Amount spent</span>
                <strong>₹12,450</strong>
              </div>

              <div>
                <span>Remaining</span>
                <strong>₹17,550</strong>
              </div>

            </div>

            <div className="auth-visual-chart">
              <span style={{ height: '38%' }} />
              <span style={{ height: '65%' }} />
              <span style={{ height: '48%' }} />
              <span style={{ height: '82%' }} />
              <span style={{ height: '58%' }} />
              <span style={{ height: '95%' }} />
              <span style={{ height: '70%' }} />
            </div>

          </div>

          <p className="auth-brand-footer">
            Make every rupee count.
          </p>

        </section>

        {/* RIGHT AUTHENTICATION PANEL */}

        <section className="auth-form-panel">

          <div className="auth-form-content">

            <div className="auth-mobile-logo">
              Expense<span>Mate.</span>
            </div>

            <p className="auth-form-eyebrow">
              {isRegister
                ? 'GET STARTED TODAY'
                : 'WELCOME TO EXPENSEMATE'}
            </p>

            <h2>
              {isRegister
                ? 'Create your account'
                : 'Welcome back!'}
            </h2>

            <p className="auth-form-description">
              Sign in using your email or mobile number.
            </p>

            {/* AUTHENTICATION METHOD SWITCH */}

            <div className="auth-method-switch">

              <button
                type="button"
                className={authMethod === 'email' ? 'active' : ''}
                onClick={() => switchMethod('email')}
              >
                Email
              </button>

              <button
                type="button"
                className={authMethod === 'phone' ? 'active' : ''}
                onClick={() => switchMethod('phone')}
              >
                Phone OTP
              </button>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}

            {success && (
              <div className="auth-success" role="status">
                {success}
              </div>
            )}

            {/* EMAIL AUTHENTICATION */}

            {authMethod === 'email' ? (

              <>

                <form
                  className="auth-form"
                  onSubmit={handleSubmit}
                >

                  {isRegister && (
                    <div className="auth-field">

                      <label htmlFor="auth-name">
                        Full name
                      </label>

                      <input
                        id="auth-name"
                        type="text"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            name: e.target.value
                          })
                        }
                        autoComplete="name"
                        required
                      />

                    </div>
                  )}

                  <div className="auth-field">

                    <label htmlFor="auth-email">
                      Email address
                    </label>

                    <input
                      id="auth-email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          email: e.target.value
                        })
                      }
                      autoComplete="email"
                      required
                    />

                  </div>

                  <div className="auth-field">

                    <label htmlFor="auth-password">
                      Password
                    </label>

                    <div className="auth-password-wrapper">

                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            password: e.target.value
                          })
                        }
                        autoComplete={
                          isRegister
                            ? 'new-password'
                            : 'current-password'
                        }
                        minLength={6}
                        required
                      />

                      <button
                        type="button"
                        className="auth-toggle-password"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>

                    </div>

                    {isRegister && (
                      <span className="auth-field-hint">
                        Use at least 6 characters.
                      </span>
                    )}

                  </div>

                  <button
                    type="submit"
                    className="auth-submit-button"
                    disabled={loading}
                  >
                    {loading
                      ? 'Please wait...'
                      : isRegister
                        ? 'Create Account'
                        : 'Sign In'}

                    {!loading && <span>→</span>}
                  </button>

                </form>

                <div className="auth-switch">

                  <span>
                    {isRegister
                      ? 'Already have an account?'
                      : "Don't have an account?"}
                  </span>

                  <button
                    type="button"
                    onClick={switchMode}
                  >
                    {isRegister
                      ? 'Sign In'
                      : 'Create an account'}
                  </button>

                </div>

              </>

            ) : (

              /* PHONE OTP AUTHENTICATION */

              <div className="auth-form">

                <div className="auth-field">

                  <label htmlFor="phone-name">
                    Full name (for new accounts)
                  </label>

                  <input
                    id="phone-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value
                      })
                    }
                  />

                </div>

                <div className="auth-field">

                  <label htmlFor="auth-phone">
                    Mobile number
                  </label>

                  <input
                    id="auth-phone"
                    type="tel"
                    placeholder="+919876543210"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value)
                    }
                    disabled={Boolean(confirmation)}
                  />

                  <span className="auth-field-hint">
                    Include your country code, e.g. +91 for India.
                  </span>

                </div>

                {!confirmation ? (

                  <button
                    type="button"
                    className="auth-submit-button"
                    onClick={sendOTP}
                    disabled={loading}
                  >
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                    {!loading && <span>→</span>}
                  </button>

                ) : (

                  <>

                    <div className="auth-field">

                      <label htmlFor="auth-otp">
                        6-digit OTP
                      </label>

                      <input
                        id="auth-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter OTP"
                        value={otp}
                        onChange={(e) =>
                          setOtp(
                            e.target.value.replace(/\D/g, '')
                          )
                        }
                      />

                    </div>

                    <button
                      type="button"
                      className="auth-submit-button"
                      onClick={verifyOTP}
                      disabled={loading}
                    >
                      {loading
                        ? 'Verifying...'
                        : 'Verify OTP & Sign In'}

                      {!loading && <span>→</span>}
                    </button>

                    <button
                      type="button"
                      onClick={changePhoneNumber}
                      disabled={loading}
                    >
                      Change phone number
                    </button>

                  </>

                )}

              </div>

            )}

            {/* FIREBASE RECAPTCHA */}

            <div
              id="recaptcha-container"
              ref={recaptchaContainerRef}
            />

            <div className="auth-security-note">
              <span>●</span>
              Your account and financial information are protected.
            </div>

          </div>

        </section>

      </div>

    </main>
  );
}

export default Auth;
