import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  X,
  Calendar,
  Scale,
  Flame,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
} from 'lucide-react';
import './TrackModal.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getTodayInputDate() {
  let now = new Date();
  let year = now.getFullYear();
  let month = String(now.getMonth() + 1).padStart(2, '0');
  let day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatToBackendDate(inputDate) {
  let parts = inputDate.split('-');
  if (parts.length !== 3) {
    let now = new Date();
    return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
  }
  let year = Number(parts[0]);
  let month = Number(parts[1]);
  let day = Number(parts[2]);
  return `${day}/${month}/${year}`;
}

function scaleValue(baseValue, quantity) {
  let base = Number(baseValue) || 0;
  let qty = Number(quantity) || 0;
  let scaled = base * qty;
  return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1);
}

function TrackModal({ food, user, token, onClose }) {
  let [quantity, setQuantity] = useState('1');
  let [dateValue, setDateValue] = useState(getTodayInputDate);
  let [loading, setLoading] = useState(false);
  let [errorMessage, setErrorMessage] = useState('');
  let [successMessage, setSuccessMessage] = useState('');

  if (!food) {
    return null;
  }

  let servingSize = Number(food.servingSize) || 100;
  let servingUnit = food.servingUnit || 'g';
  let numericQty = Number(quantity);
  let validQty = !Number.isNaN(numericQty) && numericQty > 0 ? numericQty : 0;

  let handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!user || !user.id || !token) {
      setErrorMessage('Please sign in again to track food items.');
      return;
    }

    if (Number.isNaN(numericQty) || numericQty <= 0) {
      setErrorMessage('Please enter a valid serving quantity greater than 0.');
      return;
    }

    if (!dateValue) {
      setErrorMessage('Please select a date.');
      return;
    }

    setLoading(true);
    try {
      let formattedDate = formatToBackendDate(dateValue);
      let payload = {
        userId: user.id,
        foodId: food._id,
        quantity: numericQty,
        date: formattedDate,
      };

      let response = await axios.post(
        `${API_BASE_URL}/api/track/addFoodToTrack`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        }
      );

      let message =
        (response.data && response.data.message) ||
        'Food item added to the track successfully';
      setSuccessMessage(`${message} (${formattedDate})`);
    } catch (error) {
      if (error.response) {
        let data = error.response.data;
        if (typeof data === 'string' && data.trim()) {
          setErrorMessage(data);
        } else if (data && data.message) {
          setErrorMessage(data.message);
        } else {
          setErrorMessage('Failed to add food to your track.');
        }
      } else {
        setErrorMessage(
          'Unable to save this meal right now. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="track-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-modal-title"
      onClick={onClose}
    >
      <div
        className="track-modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="track-modal-header">
          <div>
            <span className="badge badge-lime">{food.category}</span>
            <h2 id="track-modal-title" className="track-modal-title">
              Track {food.name}
            </h2>
            <p className="track-modal-subtitle">
              1 serving = {servingSize} {servingUnit} ({food.foodType})
            </p>
          </div>
          <button
            type="button"
            className="track-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {errorMessage && (
          <div className="track-modal-alert track-modal-error" role="alert">
            <AlertCircle size={17} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="track-modal-alert track-modal-success" role="status">
            <CheckCircle2 size={17} />
            <span>{successMessage}</span>
          </div>
        )}

        <form className="track-modal-form" onSubmit={handleSubmit}>
          <div className="track-modal-inputs">
            <div className="track-field">
              <label htmlFor="track-quantity" className="track-label">
                Quantity (servings)
              </label>
              <div className="track-input-wrap">
                <Scale size={16} className="track-input-icon" />
                <input
                  id="track-quantity"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  className="track-input"
                  required
                />
              </div>
              <span className="track-helper">
                Total portion: {scaleValue(servingSize, validQty)} {servingUnit}
              </span>
            </div>

            <div className="track-field">
              <label htmlFor="track-date" className="track-label">
                Date
              </label>
              <div className="track-input-wrap">
                <Calendar size={16} className="track-input-icon" />
                <input
                  id="track-date"
                  type="date"
                  value={dateValue}
                  onChange={(event) => setDateValue(event.target.value)}
                  className="track-input"
                  required
                />
              </div>
              <span className="track-helper">
                For {formatToBackendDate(dateValue)}
              </span>
            </div>
          </div>

          <div className="track-preview-box">
            <div className="track-preview-top">
              <span className="track-preview-heading">Estimated Intake</span>
              <span className="track-preview-kcal">
                <Flame size={15} />
                {scaleValue(food.calories, validQty)} kcal
              </span>
            </div>

            <div className="track-preview-macros">
              <div>
                <span className="track-preview-label">Protein</span>
                <span className="track-preview-val">
                  {scaleValue(food.protein, validQty)} g
                </span>
              </div>
              <div>
                <span className="track-preview-label">Carbs</span>
                <span className="track-preview-val">
                  {scaleValue(food.carbs, validQty)} g
                </span>
              </div>
              <div>
                <span className="track-preview-label">Fiber</span>
                <span className="track-preview-val">
                  {scaleValue(food.fiber, validQty)} g
                </span>
              </div>
              <div>
                <span className="track-preview-label">Sugar</span>
                <span className="track-preview-val">
                  {scaleValue(food.sugar, validQty)} g
                </span>
              </div>
            </div>
          </div>

          <div className="track-modal-actions">
            {successMessage ? (
              <>
                <Link to="/track" className="btn btn-secondary" onClick={onClose}>
                  View My Track
                </Link>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onClose}
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="spin-icon" />
                      <span>Logging...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>Add to Track</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default TrackModal;
