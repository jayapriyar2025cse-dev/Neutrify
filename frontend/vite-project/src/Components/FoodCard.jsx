import { useState } from 'react';
import {
  Flame,
  Plus,
  ChevronDown,
  ChevronUp,
  Utensils,
} from 'lucide-react';
import TiltCard from './TiltCard';
import './FoodCard.css';

function formatNumber(value) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return '0';
  }
  let num = Number(value);
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function FoodCard({ food, onTrackClick }) {
  let [expanded, setExpanded] = useState(false);
  let [imageError, setImageError] = useState(false);

  let isVeg = food.foodType === 'Vegetarian';
  let servingSize = food.servingSize !== undefined ? food.servingSize : 100;
  let servingUnit = food.servingUnit || 'g';

  let micronutrients = [
    { label: 'Sugar', value: `${formatNumber(food.sugar)} g` },
    { label: 'Saturated Fat', value: `${formatNumber(food.saturatedFat)} g` },
    { label: 'Cholesterol', value: `${formatNumber(food.cholesterol)} mg` },
    { label: 'Sodium', value: `${formatNumber(food.sodium)} mg` },
    { label: 'Potassium', value: `${formatNumber(food.potassium)} mg` },
    { label: 'Vitamin C', value: `${formatNumber(food.vitaminC)} mg` },
    { label: 'Calcium', value: `${formatNumber(food.calcium)} mg` },
    { label: 'Iron', value: `${formatNumber(food.iron)} mg` },
  ];

  return (
    <TiltCard
      as="article"
      className="food-card"
      glowColor={isVeg ? 'lime' : 'gold'}
      maxTilt={6}
    >
      <div className="food-card-media">
        {food.image && !imageError ? (
          <img
            src={food.image}
            alt={food.name}
            className="food-card-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="food-card-image-fallback">
            <Utensils size={28} />
            <span>{food.category || 'Food Item'}</span>
          </div>
        )}
        <div className="food-card-media-scrim" aria-hidden="true" />

        <div className="food-card-badges">
          <span className="food-category-pill">{food.category}</span>
          <span
            className={
              isVeg
                ? 'badge badge-lime food-type-badge'
                : 'badge badge-gold food-type-badge'
            }
          >
            {food.foodType}
          </span>
        </div>
      </div>

      <div className="food-card-body">
        <div className="food-card-header">
          <div>
            <h3 className="food-card-title">{food.name}</h3>
            <p className="food-card-serving">
              Serving: {servingSize} {servingUnit}
            </p>
          </div>

          <div className="food-calorie-pill">
            <Flame size={14} />
            <span>{formatNumber(food.calories)} kcal</span>
          </div>
        </div>

        <div className="food-macro-grid">
          <div className="food-macro-box">
            <span className="food-macro-label">Protein</span>
            <span className="food-macro-value">
              {formatNumber(food.protein)} g
            </span>
          </div>
          <div className="food-macro-box">
            <span className="food-macro-label">Carbs</span>
            <span className="food-macro-value">
              {formatNumber(food.carbs)} g
            </span>
          </div>
          <div className="food-macro-box">
            <span className="food-macro-label">Fiber</span>
            <span className="food-macro-value">
              {formatNumber(food.fiber)} g
            </span>
          </div>
        </div>

        {expanded && (
          <div className="food-micro-panel">
            <div className="food-micro-grid">
              {micronutrients.map((item) => (
                <div key={item.label} className="food-micro-item">
                  <span className="food-micro-label">{item.label}</span>
                  <span className="food-micro-value">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="food-card-actions">
          <button
            type="button"
            className="btn btn-secondary food-details-btn"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? (
              <>
                <ChevronUp size={16} />
                <span>Hide Nutrients</span>
              </>
            ) : (
              <>
                <ChevronDown size={16} />
                <span>All Nutrients</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-primary food-track-btn"
            onClick={() => onTrackClick(food)}
          >
            <Plus size={16} />
            <span>Track</span>
          </button>
        </div>
      </div>
    </TiltCard>
  );
}

export default FoodCard;
