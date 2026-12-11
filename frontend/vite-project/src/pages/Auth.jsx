import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Mail,
  Lock,
  User,
  Calendar,
  Ruler,
  Weight,
  Shield,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Leaf,
} from 'lucide-react';
import TiltCard from '../Components/TiltCard';
import culinarySpreadImg from '../assets/culinary-spread.jpg';
import './Auth.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function Auth({ user, onLogin, onLogout }) {
  let [mode, setMode] = useState('login');
  let [showPassword, setShowPassword] = useState(false);
  let [loading, setLoading] = useState(false);
  let [errorMessage, setErrorMessage] = useState('');
  let [successMessage, setSuccessMessage] = useState('');

  let [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  let [registerData, setRegisterData] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
    role: 'User',
  });

  let [fieldErrors, setFieldErrors] = useState({});
  let navigate = useNavigate();
  let location = useLocation();
  let redirectPath = (location.state && location.state.from) || '/foods';

  let switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
    setFieldErrors({});
    setShowPassword(false);
  };

  let handleLoginChange = (event) => {
    let { name, value } = event.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  let handleRegisterChange = (event) => {
    let { name, value } = event.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  let validateLogin = () => {
    let errors = {};
    let trimmedEmail = loginData.email.trim();

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!loginData.password) {
      errors.password = 'Please enter your password.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  let validateRegister = () => {
    let errors = {};
    let trimmedName = registerData.name.trim();
    let trimmedEmail = registerData.email.trim();
    let ageNumber = Number(registerData.age);
    let heightNumber = Number(registerData.height);
    let weightNumber = Number(registerData.weight);

    if (!trimmedName) {
      errors.name = 'Name is required.';
    } else if (trimmedName.length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    } else if (trimmedName.length > 20) {
      errors.name = 'Name must be at most 20 characters.';
    }

    if (!registerData.age) {
      errors.age = 'Age is required.';
    } else if (Number.isNaN(ageNumber) || ageNumber < 16) {
      errors.age = 'Age must be at least 16 years old.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!registerData.password) {
      errors.password = 'Password is required.';
    } else if (registerData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (!registerData.height) {
      errors.height = 'Height is required.';
    } else if (Number.isNaN(heightNumber) || heightNumber <= 0) {
      errors.height = 'Please enter a valid height.';
    }

    if (!registerData.weight) {
      errors.weight = 'Weight is required.';
    } else if (Number.isNaN(weightNumber) || weightNumber <= 0) {
      errors.weight = 'Please enter a valid weight.';
    }

    if (registerData.role !== 'User' && registerData.role !== 'admin') {
      errors.role = 'Please select a valid account type.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  let extractFriendlyError = (error, fallbackMessage) => {
    if (error.code === 'ECONNABORTED') {
      return 'We could not complete your request right now. If creating an account, this email may already be registered.';
    }
    if (error.response) {
      let status = error.response.status;
      let data = error.response.data;
      if (status === 429) {
        return 'Too many sign-in attempts right now. Please wait a few minutes and try again.';
      }
      if (typeof data === 'string' && data.trim()) {
        return data;
      }
      if (data && data.message) {
        return data.message;
      }
    }
    if (error.request) {
      return 'Unable to connect right now. Please check your connection and try again.';
    }
    return fallbackMessage;
  };

  let handleLoginSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateLogin()) {
      return;
    }

    setLoading(true);
    try {
      let response = await axios.post(
        `${API_BASE_URL}/api/users/login`,
        {
          email: loginData.email.trim(),
          password: loginData.password,
        },
        { timeout: 10000 }
      );

      let data = response.data;
      if (data && data.Token) {
        localStorage.setItem('token', data.Token);
        if (onLogin) {
          onLogin(data.Token);
        }
        setSuccessMessage('Welcome back! Signing you in...');
        navigate(redirectPath);
      } else {
        setErrorMessage(
          (data && data.message) ||
            'Sign in failed. Please check your email and password.'
        );
      }
    } catch (error) {
      setErrorMessage(
        extractFriendlyError(error, 'Sign in failed. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  let handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateRegister()) {
      return;
    }

    setLoading(true);
    try {
      let payload = {
        name: registerData.name.trim(),
        age: Number(registerData.age),
        email: registerData.email.trim(),
        password: registerData.password,
        height: Number(registerData.height),
        weight: Number(registerData.weight),
        role: registerData.role,
      };

      await axios.post(`${API_BASE_URL}/api/users/register`, payload, {
        timeout: 10000,
      });

      setLoginData({
        email: payload.email,
        password: '',
      });
      setRegisterData({
        name: '',
        age: '',
        email: '',
        password: '',
        height: '',
        weight: '',
        role: 'User',
      });
      setFieldErrors({});
      setMode('login');
      setShowPassword(false);
      setSuccessMessage('Your account is ready! Sign in below to continue.');
    } catch (error) {
      setErrorMessage(
        extractFriendlyError(error, 'Account creation failed. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <section className="auth-page page-enter">
        <div className="container auth-container">
          <TiltCard className="auth-card auth-signed-in-card" glowColor="lime" maxTilt={4}>
            <span className="badge badge-lime">Signed In</span>
            <h1 className="auth-signed-in-title">You are already signed in</h1>
            <p className="auth-signed-in-desc">
              Active account: <strong>{user.email}</strong>
            </p>
            <div className="auth-signed-in-actions">
              <Link to="/foods" className="btn btn-primary">
                <span>Browse Foods</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/track" className="btn btn-secondary">
                <span>My Daily Track</span>
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={onLogout}
              >
                Sign Out
              </button>
            </div>
          </TiltCard>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-page page-enter">
      <div className="container auth-grid">
        <div className="auth-info-panel">
          <span className="badge badge-lime auth-info-badge">
            <Leaf size={14} />
            Neutrifying Membership
          </span>

          <h1 className="auth-info-title">
            {mode === 'login' ? (
              <>
                Welcome Back to{' '}
                <span className="editorial-serif auth-accent-text">
                  Mindful Eating.
                </span>
              </>
            ) : (
              <>
                Begin Your{' '}
                <span className="editorial-serif auth-accent-text">
                  Personal Nutrition
                </span>{' '}
                Space.
              </>
            )}
          </h1>

          <p className="auth-info-subtitle">
            {mode === 'login'
              ? 'Sign in to explore detailed dish nutrition, log your daily servings, and keep track of your meals.'
              : 'Set up your personal profile with your age, height, and weight to unlock the full food library and daily meal tracking.'}
          </p>

          <TiltCard className="auth-photo-card" glowColor="gold" maxTilt={4}>
            <div className="auth-photo-frame">
              <img
                src={culinarySpreadImg}
                alt="Fresh fruits, grains, and wholesome dishes"
                className="auth-photo-img"
              />
              <div className="auth-photo-scrim" />
              <div className="auth-photo-caption">
                <span className="badge badge-gold">Daily Wellness</span>
                <p>Personal food logs, tailored to your everyday meals.</p>
              </div>
            </div>
          </TiltCard>

          <div className="auth-highlights">
            <TiltCard className="auth-highlight-card" glowColor="lime" maxTilt={4}>
              <span className="auth-highlight-label">Private Food Journal</span>
              <p className="auth-highlight-text">
                Your saved meal logs and daily nutrition summaries stay organized under your personal account.
              </p>
            </TiltCard>
            <TiltCard className="auth-highlight-card" glowColor="gold" maxTilt={4}>
              <span className="auth-highlight-label">Complete Nutrient View</span>
              <p className="auth-highlight-text">
                Inspect calories, protein, carbs, fiber, vitamins, and minerals for every food before you track it.
              </p>
            </TiltCard>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Account options">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={
                mode === 'login' ? 'auth-tab auth-tab-active' : 'auth-tab'
              }
              onClick={() => switchMode('login')}
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={
                mode === 'register' ? 'auth-tab auth-tab-active' : 'auth-tab'
              }
              onClick={() => switchMode('register')}
            >
              <UserPlus size={16} />
              <span>Create Account</span>
            </button>
          </div>

          {errorMessage && (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="auth-alert auth-alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>{successMessage}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    className={
                      fieldErrors.email
                        ? 'form-input form-input-error'
                        : 'form-input'
                    }
                  />
                </div>
                {fieldErrors.email && (
                  <span className="field-error">{fieldErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <div className="input-wrapper">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    className={
                      fieldErrors.password
                        ? 'form-input form-input-password form-input-error'
                        : 'form-input form-input-password'
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="field-error">{fieldErrors.password}</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary auth-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="spin-icon" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={17} />
                    <span>Sign In</span>
                  </>
                )}
              </button>

              <p className="auth-switch-hint">
                New to Neutrifying?{' '}
                <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => switchMode('register')}
                >
                  Create an account
                </button>
              </p>
            </form>
          ) : (
            <form
              className="auth-form"
              onSubmit={handleRegisterSubmit}
              noValidate
            >
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="reg-name" className="form-label">
                    Full Name
                  </label>
                  <div className="input-wrapper">
                    <User size={16} className="input-icon" />
                    <input
                      id="reg-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="3–20 characters"
                      value={registerData.name}
                      onChange={handleRegisterChange}
                      className={
                        fieldErrors.name
                          ? 'form-input form-input-error'
                          : 'form-input'
                      }
                    />
                  </div>
                  {fieldErrors.name && (
                    <span className="field-error">{fieldErrors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-age" className="form-label">
                    Age
                  </label>
                  <div className="input-wrapper">
                    <Calendar size={16} className="input-icon" />
                    <input
                      id="reg-age"
                      name="age"
                      type="number"
                      min="16"
                      placeholder="16+"
                      value={registerData.age}
                      onChange={handleRegisterChange}
                      className={
                        fieldErrors.age
                          ? 'form-input form-input-error'
                          : 'form-input'
                      }
                    />
                  </div>
                  {fieldErrors.age && (
                    <span className="field-error">{fieldErrors.age}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    className={
                      fieldErrors.email
                        ? 'form-input form-input-error'
                        : 'form-input'
                    }
                  />
                </div>
                {fieldErrors.email && (
                  <span className="field-error">{fieldErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password
                </label>
                <div className="input-wrapper">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    className={
                      fieldErrors.password
                        ? 'form-input form-input-password form-input-error'
                        : 'form-input form-input-password'
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="field-error">{fieldErrors.password}</span>
                )}
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="reg-height" className="form-label">
                    Height (cm)
                  </label>
                  <div className="input-wrapper">
                    <Ruler size={16} className="input-icon" />
                    <input
                      id="reg-height"
                      name="height"
                      type="number"
                      min="1"
                      step="any"
                      placeholder="e.g. 170"
                      value={registerData.height}
                      onChange={handleRegisterChange}
                      className={
                        fieldErrors.height
                          ? 'form-input form-input-error'
                          : 'form-input'
                      }
                    />
                  </div>
                  {fieldErrors.height && (
                    <span className="field-error">{fieldErrors.height}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-weight" className="form-label">
                    Weight (kg)
                  </label>
                  <div className="input-wrapper">
                    <Weight size={16} className="input-icon" />
                    <input
                      id="reg-weight"
                      name="weight"
                      type="number"
                      min="1"
                      step="any"
                      placeholder="e.g. 65"
                      value={registerData.weight}
                      onChange={handleRegisterChange}
                      className={
                        fieldErrors.weight
                          ? 'form-input form-input-error'
                          : 'form-input'
                      }
                    />
                  </div>
                  {fieldErrors.weight && (
                    <span className="field-error">{fieldErrors.weight}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-role" className="form-label">
                  Account Type
                </label>
                <div className="input-wrapper">
                  <Shield size={16} className="input-icon" />
                  <select
                    id="reg-role"
                    name="role"
                    value={registerData.role}
                    onChange={handleRegisterChange}
                    className={
                      fieldErrors.role
                        ? 'form-input form-select form-input-error'
                        : 'form-input form-select'
                    }
                  >
                    <option value="User">Personal Tracker</option>
                    <option value="admin">Food Curator (Admin)</option>
                  </select>
                </div>
                {fieldErrors.role && (
                  <span className="field-error">{fieldErrors.role}</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary auth-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="spin-icon" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={17} />
                    <span>Create Account</span>
                  </>
                )}
              </button>

              <p className="auth-switch-hint">
                Already have an account?{' '}
                <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => switchMode('login')}
                >
                  Sign in here
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default Auth;
