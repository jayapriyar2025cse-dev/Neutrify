import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar,
  Flame,
  Utensils,
  Plus,
  RotateCcw,
  AlertCircle,
  Loader2,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import TiltCard from '../Components/TiltCard';
import './Track.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getTodayInputDate() {
  let now = new Date();
  let year = now.getFullYear();
  let month = String(now.getMonth() + 1).padStart(2, '0');
  let day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateParamForBackend(inputDate) {
  if (!inputDate) {
    return `${getTodayInputDate()}T12:00:00`;
  }
  return `${inputDate}T12:00:00`;
}

function formatReadableDate(inputDate) {
  if (!inputDate) {
    return '';
  }
  let parts = inputDate.split('-');
  if (parts.length !== 3) {
    return inputDate;
  }
  let dateObj = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );
  return dateObj.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function parseBackendDateToInput(backendDate) {
  if (!backendDate || typeof backendDate !== 'string') {
    return null;
  }
  let parts = backendDate.split('/');
  if (parts.length !== 3) {
    return null;
  }
  let day = Number(parts[0]);
  let month = Number(parts[1]);
  let year = Number(parts[2]);
  if (
    Number.isNaN(day) ||
    Number.isNaN(month) ||
    Number.isNaN(year) ||
    day < 1 ||
    day > 31 ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatNumber(value) {
  let num = Number(value) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function computeDailyTotals(entries) {
  let totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fiber: 0,
    sugar: 0,
    saturatedFat: 0,
    cholesterol: 0,
    sodium: 0,
    potassium: 0,
    vitaminC: 0,
    calcium: 0,
    iron: 0,
  };

  for (let i = 0; i < entries.length; i++) {
    let entry = entries[i];
    let food = entry.foodId;
    if (!food || typeof food !== 'object') {
      continue;
    }
    let qty = Number(entry.quantity) || 0;
    totals.calories += (Number(food.calories) || 0) * qty;
    totals.protein += (Number(food.protein) || 0) * qty;
    totals.carbs += (Number(food.carbs) || 0) * qty;
    totals.fiber += (Number(food.fiber) || 0) * qty;
    totals.sugar += (Number(food.sugar) || 0) * qty;
    totals.saturatedFat += (Number(food.saturatedFat) || 0) * qty;
    totals.cholesterol += (Number(food.cholesterol) || 0) * qty;
    totals.sodium += (Number(food.sodium) || 0) * qty;
    totals.potassium += (Number(food.potassium) || 0) * qty;
    totals.vitaminC += (Number(food.vitaminC) || 0) * qty;
    totals.calcium += (Number(food.calcium) || 0) * qty;
    totals.iron += (Number(food.iron) || 0) * qty;
  }

  return totals;
}

function summarizeLoggedDates(allEntries) {
  let countsByInputDate = {};
  for (let i = 0; i < allEntries.length; i++) {
    let entry = allEntries[i];
    let inputDate = parseBackendDateToInput(entry.date);
    if (!inputDate) {
      continue;
    }
    if (!countsByInputDate[inputDate]) {
      countsByInputDate[inputDate] = {
        inputDate,
        displayDate: entry.date,
        count: 0,
      };
    }
    countsByInputDate[inputDate].count += 1;
  }

  return Object.values(countsByInputDate)
    .sort((a, b) => (a.inputDate < b.inputDate ? 1 : -1))
    .slice(0, 7);
}

async function requestTrackForDate(userId, inputDate, authToken) {
  if (!userId || !authToken) {
    return {
      entries: [],
      errorMessage: 'Please sign in to view your nutrition track.',
      isUnauthorized: true,
    };
  }

  let dateParam = encodeURIComponent(formatDateParamForBackend(inputDate));
  let url = `${API_BASE_URL}/api/track/mytrack/${encodeURIComponent(userId)}/${dateParam}`;

  try {
    let response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      timeout: 10000,
    });

    return {
      entries: Array.isArray(response.data) ? response.data : [],
      errorMessage: '',
      isUnauthorized: false,
    };
  } catch (error) {
    if (error.response) {
      let status = error.response.status;
      let data = error.response.data;
      if (status === 401) {
        return {
          entries: [],
          errorMessage:
            (data && data.message) ||
            'Your session is invalid or expired. Please sign in again.',
          isUnauthorized: true,
        };
      }
      return {
        entries: [],
        errorMessage:
          (data && data.message) || 'Failed to load your tracked foods.',
        isUnauthorized: false,
      };
    }

    return {
      entries: [],
      errorMessage:
        'Unable to load your daily track right now. Please check your connection and try again.',
      isUnauthorized: false,
    };
  }
}

async function requestAllTracks(userId, authToken) {
  if (!userId || !authToken) {
    return [];
  }
  try {
    let url = `${API_BASE_URL}/api/track/mytrack/${encodeURIComponent(userId)}`;
    let response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      timeout: 10000,
    });
    return Array.isArray(response.data) ? response.data : [];
  } catch {
    return [];
  }
}

function Track({ user, token }) {
  let [selectedDate, setSelectedDate] = useState(getTodayInputDate);
  let [entries, setEntries] = useState([]);
  let [recentDates, setRecentDates] = useState([]);
  let [showAllMicros, setShowAllMicros] = useState(false);
  let [loading, setLoading] = useState(true);
  let [errorMessage, setErrorMessage] = useState('');
  let [isUnauthorized, setIsUnauthorized] = useState(false);

  let userId = user && user.id ? user.id : '';

  useEffect(() => {
    let isCancelled = false;

    let loadData = async () => {
      let [dateResult, allResult] = await Promise.all([
        requestTrackForDate(userId, selectedDate, token),
        requestAllTracks(userId, token),
      ]);

      if (!isCancelled) {
        setEntries(dateResult.entries);
        setErrorMessage(dateResult.errorMessage);
        setIsUnauthorized(dateResult.isUnauthorized);
        setRecentDates(summarizeLoggedDates(allResult));
        setLoading(false);
      }
    };

    loadData();

    return () => {
      isCancelled = true;
    };
  }, [userId, selectedDate, token]);

  let handleDateChange = (event) => {
    let nextDate = event.target.value;
    if (nextDate) {
      setLoading(true);
      setErrorMessage('');
      setIsUnauthorized(false);
      setSelectedDate(nextDate);
    }
  };

  let handleQuickDateSelect = (inputDate) => {
    if (inputDate !== selectedDate) {
      setLoading(true);
      setErrorMessage('');
      setIsUnauthorized(false);
      setSelectedDate(inputDate);
    }
  };

  let handleRetry = async () => {
    setLoading(true);
    setErrorMessage('');
    setIsUnauthorized(false);
    let [dateResult, allResult] = await Promise.all([
      requestTrackForDate(userId, selectedDate, token),
      requestAllTracks(userId, token),
    ]);
    setEntries(dateResult.entries);
    setErrorMessage(dateResult.errorMessage);
    setIsUnauthorized(dateResult.isUnauthorized);
    setRecentDates(summarizeLoggedDates(allResult));
    setLoading(false);
  };

  let totals = computeDailyTotals(entries);

  let microMetrics = [
    { label: 'Sugar', value: `${formatNumber(totals.sugar)} g` },
    { label: 'Saturated Fat', value: `${formatNumber(totals.saturatedFat)} g` },
    { label: 'Cholesterol', value: `${formatNumber(totals.cholesterol)} mg` },
    { label: 'Sodium', value: `${formatNumber(totals.sodium)} mg` },
    { label: 'Potassium', value: `${formatNumber(totals.potassium)} mg` },
    { label: 'Vitamin C', value: `${formatNumber(totals.vitaminC)} mg` },
    { label: 'Calcium', value: `${formatNumber(totals.calcium)} mg` },
    { label: 'Iron', value: `${formatNumber(totals.iron)} mg` },
  ];

  return (
    <section className="track-page page-enter">
      <div className="container">
        <div className="track-header">
          <div className="track-header-text">
            <span className="badge badge-lime">Daily Nutrition Log</span>
            <h1 className="track-title">
              My{' '}
              <span className="editorial-serif track-title-accent">
                Daily Food
              </span>{' '}
              Track
            </h1>
            <p className="track-subtitle">
              Review your logged meal servings and see how your daily calories,
              macros, and essential minerals add up.
            </p>
          </div>

          <Link to="/foods" className="btn btn-primary track-add-btn">
            <Plus size={17} />
            <span>Log Food</span>
          </Link>
        </div>

        <div className="track-controls-bar">
          <div className="track-date-picker-group">
            <label htmlFor="track-date-filter" className="track-date-label">
              <Calendar size={16} />
              <span>Viewing Date:</span>
            </label>
            <input
              id="track-date-filter"
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="track-date-input"
            />
            <span className="track-readable-date">
              {formatReadableDate(selectedDate)}
            </span>
          </div>

          {recentDates.length > 0 && (
            <div className="track-recent-dates">
              <span className="track-recent-label">Logged dates:</span>
              <div className="track-recent-pills">
                {recentDates.map((item) => (
                  <button
                    key={item.inputDate}
                    type="button"
                    onClick={() => handleQuickDateSelect(item.inputDate)}
                    className={
                      selectedDate === item.inputDate
                        ? 'track-date-pill track-date-pill-active'
                        : 'track-date-pill'
                    }
                  >
                    <span>{item.displayDate}</span>
                    <span className="track-date-count">{item.count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="track-state-card" role="status" aria-live="polite">
            <Loader2 size={32} className="spin-icon track-icon-lime" />
            <h2>Loading your track...</h2>
            <p>Fetching logged meals for {formatReadableDate(selectedDate)}.</p>
          </div>
        ) : errorMessage ? (
          <div className="track-state-card track-error-card" role="alert">
            <AlertCircle size={34} className="track-icon-error" />
            <h2>Unable to Load Track</h2>
            <p>{errorMessage}</p>
            <div className="track-state-actions">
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
        ) : (
          <>
            <div className="track-summary-grid">
              <TiltCard className="track-summary-card track-summary-calories" glowColor="gold" maxTilt={6}>
                <div className="track-summary-top">
                  <span className="track-summary-label">Total Calories</span>
                  <Flame size={18} className="track-icon-gold" />
                </div>
                <span className="track-summary-value">
                  {formatNumber(totals.calories)} kcal
                </span>
                <span className="track-summary-meta">
                  Across {entries.length}{' '}
                  {entries.length === 1 ? 'entry' : 'entries'}
                </span>
              </TiltCard>

              <TiltCard className="track-summary-card" glowColor="lime" maxTilt={6}>
                <span className="track-summary-label">Total Protein</span>
                <span className="track-summary-value">
                  {formatNumber(totals.protein)} g
                </span>
                <span className="track-summary-meta">Daily total</span>
              </TiltCard>

              <TiltCard className="track-summary-card" glowColor="lime" maxTilt={6}>
                <span className="track-summary-label">Total Carbs</span>
                <span className="track-summary-value">
                  {formatNumber(totals.carbs)} g
                </span>
                <span className="track-summary-meta">Daily total</span>
              </TiltCard>

              <TiltCard className="track-summary-card" glowColor="lime" maxTilt={6}>
                <span className="track-summary-label">Total Fiber</span>
                <span className="track-summary-value">
                  {formatNumber(totals.fiber)} g
                </span>
                <span className="track-summary-meta">Daily total</span>
              </TiltCard>
            </div>

            {entries.length > 0 && (
              <div className="track-micro-card">
                <button
                  type="button"
                  className="track-micro-toggle"
                  onClick={() => setShowAllMicros(!showAllMicros)}
                  aria-expanded={showAllMicros}
                >
                  <span>Daily Micronutrient &amp; Mineral Totals</span>
                  {showAllMicros ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {showAllMicros && (
                  <div className="track-micro-grid">
                    {microMetrics.map((metric) => (
                      <div key={metric.label} className="track-micro-item">
                        <span className="track-micro-label">{metric.label}</span>
                        <span className="track-micro-value">{metric.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {entries.length === 0 ? (
              <div className="track-state-card">
                <CalendarCheck size={34} className="track-icon-gold" />
                <h2>No Meals Logged for This Date</h2>
                <p>
                  You have not logged any foods for{' '}
                  <strong>{formatReadableDate(selectedDate)}</strong>. Explore
                  the food library to add servings to your daily track.
                </p>
                <div className="track-state-actions">
                  <Link to="/foods" className="btn btn-primary">
                    <Plus size={16} />
                    <span>Browse Foods to Log</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="track-entries-section">
                <div className="track-entries-header">
                  <h2>Logged Food Items</h2>
                  <span className="track-entries-count">
                    {entries.length} {entries.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="track-entries-list">
                  {entries.map((entry) => {
                    let food = entry.foodId;
                    let qty = Number(entry.quantity) || 0;

                    if (!food || typeof food !== 'object') {
                      return (
                        <article key={entry._id} className="track-entry-card">
                          <div className="track-entry-main">
                            <div className="track-entry-fallback-thumb">
                              <Utensils size={20} />
                            </div>
                            <div className="track-entry-info">
                              <h3>Unavailable Food Reference</h3>
                              <p>
                                Quantity: {formatNumber(qty)} serving(s) · Date:{' '}
                                {entry.date}
                              </p>
                            </div>
                          </div>
                        </article>
                      );
                    }

                    let servingSize = Number(food.servingSize) || 100;
                    let servingUnit = food.servingUnit || 'g';
                    let totalPortion = servingSize * qty;
                    let isVeg = food.foodType === 'Vegetarian';

                    return (
                      <TiltCard
                        key={entry._id}
                        as="article"
                        className="track-entry-card"
                        glowColor={isVeg ? 'lime' : 'gold'}
                        maxTilt={4}
                      >
                        <div className="track-entry-inner">
                          <div className="track-entry-main">
                            {food.image ? (
                              <img
                                src={food.image}
                                alt={food.name}
                                className="track-entry-thumb"
                                loading="lazy"
                              />
                            ) : (
                              <div className="track-entry-fallback-thumb">
                                <Utensils size={20} />
                              </div>
                            )}

                            <div className="track-entry-info">
                              <div className="track-entry-badges">
                                <span className="track-entry-category">
                                  {food.category}
                                </span>
                                <span
                                  className={
                                    isVeg ? 'badge badge-lime' : 'badge badge-gold'
                                  }
                                >
                                  {food.foodType}
                                </span>
                              </div>

                              <h3 className="track-entry-name">{food.name}</h3>

                              <p className="track-entry-portion">
                                {formatNumber(qty)}{' '}
                                {qty === 1 ? 'serving' : 'servings'} ·{' '}
                                {formatNumber(totalPortion)} {servingUnit}
                              </p>
                            </div>
                          </div>

                          <div className="track-entry-nutrients">
                            <div className="track-entry-nutrient-box track-entry-kcal">
                              <span className="track-entry-n-label">Calories</span>
                              <span className="track-entry-n-val">
                                {formatNumber((Number(food.calories) || 0) * qty)}{' '}
                                kcal
                              </span>
                            </div>
                            <div className="track-entry-nutrient-box">
                              <span className="track-entry-n-label">Protein</span>
                              <span className="track-entry-n-val">
                                {formatNumber((Number(food.protein) || 0) * qty)} g
                              </span>
                            </div>
                            <div className="track-entry-nutrient-box">
                              <span className="track-entry-n-label">Carbs</span>
                              <span className="track-entry-n-val">
                                {formatNumber((Number(food.carbs) || 0) * qty)} g
                              </span>
                            </div>
                            <div className="track-entry-nutrient-box">
                              <span className="track-entry-n-label">Fiber</span>
                              <span className="track-entry-n-val">
                                {formatNumber((Number(food.fiber) || 0) * qty)} g
                              </span>
                            </div>
                          </div>
                        </div>
                      </TiltCard>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default Track;
