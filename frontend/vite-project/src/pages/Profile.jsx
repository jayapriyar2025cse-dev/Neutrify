import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  User,
  Mail,
  Calendar,
  Ruler,
  Weight,
  Shield,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Activity,
  Sparkles,
} from 'lucide-react';
import TiltCard from '../Components/TiltCard';
import './Profile.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function formatMemberDate(isoString) {
  if (!isoString) {
    return 'Recent Member';
  }
  let dateObj = new Date(isoString);
  if (Number.isNaN(dateObj.getTime())) {
    return 'Recent Member';
  }
  return dateObj.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function calculateBmi(weightKg, heightCm) {
  let weight = Number(weightKg);
  let heightM = Number(heightCm) / 100;
  if (!weight || !heightM || heightM <= 0) {
    return null;
  }
  let bmi = weight / (heightM * heightM);
  return bmi.toFixed(1);
}

async function requestProfile(authToken) {
  if (!authToken) {
    return {
      profile: null,
      errorMessage: 'Please sign in to view your profile.',
      isUnauthorized: true,
    };
  }

  try {
    let response = await axios.get(`${API_BASE_URL}/api/users/profile`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      timeout: 10000,
    });
    return {
      profile: response.data || null,
      errorMessage: '',
      isUnauthorized: false,
    };
  } catch (error) {
    if (error.response) {
      let status = error.response.status;
      let data = error.response.data;
      if (status === 401) {
        return {
          profile: null,
          errorMessage:
            (data && data.message) ||
            'Your session has expired. Please sign in again.',
          isUnauthorized: true,
        };
      }
      return {
        profile: null,
        errorMessage:
          (data && data.message) || 'Unable to load your profile right now.',
        isUnauthorized: false,
      };
    }

    return {
      profile: null,
      errorMessage:
        'Unable to load your profile right now. Please check your connection and try again.',
      isUnauthorized: false,
    };
  }
}

function Profile({ token }) {
  let [profile, setProfile] = useState(null);
  let [formData, setFormData] = useState({
    name: '',
    age: '',
    height: '',
    weight: '',
  });
  let [fieldErrors, setFieldErrors] = useState({});
  let [loading, setLoading] = useState(true);
  let [saving, setSaving] = useState(false);
  let [errorMessage, setErrorMessage] = useState('');
  let [saveError, setSaveError] = useState('');
  let [saveSuccess, setSaveSuccess] = useState('');
  let [isUnauthorized, setIsUnauthorized] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    let initProfile = async () => {
      let result = await requestProfile(token);
      if (!isCancelled) {
        setProfile(result.profile);
        if (result.profile) {
          setFormData({
            name: result.profile.name || '',
            age:
              result.profile.age !== undefined
                ? String(result.profile.age)
                : '',
            height:
              result.profile.height !== undefined
                ? String(result.profile.height)
                : '',
            weight:
              result.profile.weight !== undefined
                ? String(result.profile.weight)
                : '',
          });
        }
        setErrorMessage(result.errorMessage);
        setIsUnauthorized(result.isUnauthorized);
        setLoading(false);
      }
    };

    initProfile();

    return () => {
      isCancelled = true;
    };
  }, [token]);

  let handleRetry = async () => {
    setLoading(true);
    setErrorMessage('');
    setIsUnauthorized(false);
    let result = await requestProfile(token);
    setProfile(result.profile);
    if (result.profile) {
      setFormData({
        name: result.profile.name || '',
        age:
          result.profile.age !== undefined ? String(result.profile.age) : '',
        height:
          result.profile.height !== undefined
            ? String(result.profile.height)
            : '',
        weight:
          result.profile.weight !== undefined
            ? String(result.profile.weight)
            : '',
      });
    }
    setErrorMessage(result.errorMessage);
    setIsUnauthorized(result.isUnauthorized);
    setLoading(false);
  };

  let handleChange = (event) => {
    let { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (saveSuccess) {
      setSaveSuccess('');
    }
    if (saveError) {
      setSaveError('');
    }
  };

  let validateForm = () => {
    let errors = {};
    let trimmedName = formData.name.trim();
    let ageNum = Number(formData.age);
    let heightNum = Number(formData.height);
    let weightNum = Number(formData.weight);

    if (!trimmedName) {
      errors.name = 'Name is required.';
    } else if (trimmedName.length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    } else if (trimmedName.length > 20) {
      errors.name = 'Name must be at most 20 characters.';
    }

    if (formData.age === '' || Number.isNaN(ageNum) || ageNum < 16) {
      errors.age = 'Age must be at least 16 years old.';
    }

    if (formData.height === '' || Number.isNaN(heightNum) || heightNum <= 0) {
      errors.height = 'Please enter a valid positive height.';
    }

    if (formData.weight === '' || Number.isNaN(weightNum) || weightNum <= 0) {
      errors.weight = 'Please enter a valid positive weight.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  let handleSubmit = async (event) => {
    event.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      let payload = {
        name: formData.name.trim(),
        age: Number(formData.age),
        height: Number(formData.height),
        weight: Number(formData.weight),
      };

      let response = await axios.put(
        `${API_BASE_URL}/api/users/profile`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        }
      );

      let updated = (response.data && response.data.user) || null;
      if (updated) {
        setProfile(updated);
        setFormData({
          name: updated.name || '',
          age: updated.age !== undefined ? String(updated.age) : '',
          height: updated.height !== undefined ? String(updated.height) : '',
          weight: updated.weight !== undefined ? String(updated.weight) : '',
        });
      }
      setSaveSuccess(
        (response.data && response.data.message) ||
          'Your profile details have been updated.'
      );
    } catch (error) {
      if (error.response) {
        let data = error.response.data;
        if (typeof data === 'string' && data.trim()) {
          setSaveError(data);
        } else if (data && data.message) {
          setSaveError(data.message);
        } else {
          setSaveError('Unable to update profile right now.');
        }
      } else {
        setSaveError(
          'Unable to save changes right now. Please check your connection and try again.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="profile-page page-enter">
        <div className="container">
          <div className="profile-state-card" role="status" aria-live="polite">
            <Loader2 size={32} className="spin-icon profile-icon-lime" />
            <h2>Loading Your Profile...</h2>
            <p>Preparing your personal nutrition details.</p>
          </div>
        </div>
      </section>
    );
  }

  if (errorMessage || !profile) {
    return (
      <section className="profile-page page-enter">
        <div className="container">
          <div className="profile-state-card profile-error-card" role="alert">
            <AlertCircle size={34} className="profile-icon-error" />
            <h2>Unable to Load Profile</h2>
            <p>{errorMessage || 'Profile details could not be loaded.'}</p>
            <div className="profile-state-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRetry}
              >
                <RotateCcw size={16} />
                <span>Retry</span>
              </button>
              {isUnauthorized && (
                <Link to="/auth" className="btn btn-secondary">
                  Sign In Again
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  let isAdmin = profile.role === 'admin';
  let initial = profile.name
    ? profile.name.charAt(0).toUpperCase()
    : profile.email
      ? profile.email.charAt(0).toUpperCase()
      : 'U';
  let bmiValue = calculateBmi(profile.weight, profile.height);

  return (
    <section className="profile-page page-enter">
      <div className="container">
        <div className="profile-header">
          <div>
            <span className="badge badge-lime">
              <Sparkles size={13} />
              Personal Account
            </span>
            <h1 className="profile-title">
              My{' '}
              <span className="editorial-serif profile-title-accent">
                Profile
              </span>
            </h1>
            <p className="profile-subtitle">
              View your personal details and keep your body measurements up to
              date.
            </p>
          </div>
        </div>

        <TiltCard
          className="profile-hero-card"
          glowColor={isAdmin ? 'gold' : 'lime'}
          maxTilt={3}
        >
          <div className="profile-hero-inner">
            <div className="profile-identity">
              <div className="profile-avatar">{initial}</div>
              <div>
                <div className="profile-name-row">
                  <h2 className="profile-name">{profile.name}</h2>
                  <span
                    className={isAdmin ? 'badge badge-gold' : 'badge badge-lime'}
                  >
                    {isAdmin ? 'Curator (Admin)' : 'Personal Tracker'}
                  </span>
                </div>
                <p className="profile-email">{profile.email}</p>
                <p className="profile-joined">
                  Member since {formatMemberDate(profile.createdAt)}
                </p>
              </div>
            </div>

            <div className="profile-hero-actions">
              <Link to="/track" className="btn btn-secondary">
                View Daily Track
              </Link>
              <Link to="/foods" className="btn btn-primary">
                Explore Foods
              </Link>
            </div>
          </div>
        </TiltCard>

        <div className="profile-metrics-grid">
          <TiltCard className="profile-metric-card" glowColor="lime" maxTilt={6}>
            <div className="profile-metric-top">
              <span className="profile-metric-label">Age</span>
              <Calendar size={17} className="profile-icon-lime" />
            </div>
            <span className="profile-metric-value tabular-num">
              {profile.age} yrs
            </span>
            <span className="profile-metric-hint">Personal profile</span>
          </TiltCard>

          <TiltCard className="profile-metric-card" glowColor="lime" maxTilt={6}>
            <div className="profile-metric-top">
              <span className="profile-metric-label">Height</span>
              <Ruler size={17} className="profile-icon-lime" />
            </div>
            <span className="profile-metric-value tabular-num">
              {profile.height} cm
            </span>
            <span className="profile-metric-hint">Measured stature</span>
          </TiltCard>

          <TiltCard className="profile-metric-card" glowColor="gold" maxTilt={6}>
            <div className="profile-metric-top">
              <span className="profile-metric-label">Weight</span>
              <Weight size={17} className="profile-icon-gold" />
            </div>
            <span className="profile-metric-value tabular-num">
              {profile.weight} kg
            </span>
            <span className="profile-metric-hint">Current record</span>
          </TiltCard>

          <TiltCard className="profile-metric-card" glowColor="gold" maxTilt={6}>
            <div className="profile-metric-top">
              <span className="profile-metric-label">BMI Index</span>
              <Activity size={17} className="profile-icon-gold" />
            </div>
            <span className="profile-metric-value tabular-num">
              {bmiValue || '—'}
            </span>
            <span className="profile-metric-hint">
              Calculated from height &amp; weight
            </span>
          </TiltCard>
        </div>

        <div className="profile-edit-layout">
          <div className="profile-readonly-card">
            <h3 className="profile-panel-title">Account Identity</h3>
            <p className="profile-panel-sub">
              Your email and account role remain fixed for account security.
            </p>

            <div className="profile-readonly-list">
              <div className="profile-readonly-item">
                <span className="profile-readonly-label">
                  <Mail size={15} />
                  Email Address
                </span>
                <span className="profile-readonly-val">{profile.email}</span>
              </div>
              <div className="profile-readonly-item">
                <span className="profile-readonly-label">
                  <Shield size={15} />
                  Account Type
                </span>
                <span className="profile-readonly-val">
                  {isAdmin ? 'Curator (admin)' : 'Personal Tracker (User)'}
                </span>
              </div>
            </div>
          </div>

          <form
            className="profile-edit-card"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="profile-edit-header">
              <div>
                <h3 className="profile-panel-title">Update Personal Details</h3>
                <p className="profile-panel-sub">
                  Edit your display name, age, height, or weight below.
                </p>
              </div>
            </div>

            {saveError && (
              <div className="profile-alert profile-alert-error" role="alert">
                <AlertCircle size={17} />
                <span>{saveError}</span>
              </div>
            )}

            {saveSuccess && (
              <div className="profile-alert profile-alert-success" role="status">
                <CheckCircle2 size={17} />
                <span>{saveSuccess}</span>
              </div>
            )}

            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="profile-name" className="profile-label">
                  Full Name
                </label>
                <div className="profile-input-wrap">
                  <User size={16} className="profile-input-icon" />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="3–20 characters"
                    className={
                      fieldErrors.name
                        ? 'profile-input profile-input-error'
                        : 'profile-input'
                    }
                  />
                </div>
                {fieldErrors.name && (
                  <span className="profile-field-error">{fieldErrors.name}</span>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="profile-age" className="profile-label">
                  Age (years)
                </label>
                <div className="profile-input-wrap">
                  <Calendar size={16} className="profile-input-icon" />
                  <input
                    id="profile-age"
                    name="age"
                    type="number"
                    min="16"
                    value={formData.age}
                    onChange={handleChange}
                    className={
                      fieldErrors.age
                        ? 'profile-input profile-input-error'
                        : 'profile-input'
                    }
                  />
                </div>
                {fieldErrors.age && (
                  <span className="profile-field-error">{fieldErrors.age}</span>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="profile-height" className="profile-label">
                  Height (cm)
                </label>
                <div className="profile-input-wrap">
                  <Ruler size={16} className="profile-input-icon" />
                  <input
                    id="profile-height"
                    name="height"
                    type="number"
                    min="1"
                    step="any"
                    value={formData.height}
                    onChange={handleChange}
                    className={
                      fieldErrors.height
                        ? 'profile-input profile-input-error'
                        : 'profile-input'
                    }
                  />
                </div>
                {fieldErrors.height && (
                  <span className="profile-field-error">
                    {fieldErrors.height}
                  </span>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="profile-weight" className="profile-label">
                  Weight (kg)
                </label>
                <div className="profile-input-wrap">
                  <Weight size={16} className="profile-input-icon" />
                  <input
                    id="profile-weight"
                    name="weight"
                    type="number"
                    min="1"
                    step="any"
                    value={formData.weight}
                    onChange={handleChange}
                    className={
                      fieldErrors.weight
                        ? 'profile-input profile-input-error'
                        : 'profile-input'
                    }
                  />
                </div>
                {fieldErrors.weight && (
                  <span className="profile-field-error">
                    {fieldErrors.weight}
                  </span>
                )}
              </div>
            </div>

            <div className="profile-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="spin-icon" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Profile</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Profile;
