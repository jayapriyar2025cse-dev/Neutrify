import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Search,
  X,
  RotateCcw,
  AlertCircle,
  Loader2,
  UtensilsCrossed,
  PlusCircle,
  SlidersHorizontal,
} from 'lucide-react';
import FoodCard from '../Components/FoodCard';
import TrackModal from '../Components/TrackModal';
import './Foods.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let CATEGORY_OPTIONS = ['All', 'Fruits', 'Indian Dishes', 'Grains'];
let FOOD_TYPE_OPTIONS = ['All', 'Vegetarian', 'Non-Vegetarian'];

async function requestFoods(queryText, authToken) {
  if (!authToken) {
    return {
      foods: [],
      activeQuery: '',
      errorMessage: 'Please sign in to explore the food library.',
      isUnauthorized: true,
    };
  }

  let trimmed = (queryText || '').trim();
  let endpoint = trimmed
    ? `${API_BASE_URL}/api/foods/search/${encodeURIComponent(trimmed)}`
    : `${API_BASE_URL}/api/foods/foods`;

  try {
    let response = await axios.get(endpoint, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      timeout: 10000,
    });

    let list = Array.isArray(response.data) ? response.data : [];
    return {
      foods: list,
      activeQuery: trimmed,
      errorMessage: '',
      isUnauthorized: false,
    };
  } catch (error) {
    if (error.response) {
      let status = error.response.status;
      let data = error.response.data;
      if (status === 401) {
        return {
          foods: [],
          activeQuery: trimmed,
          errorMessage:
            (data && data.message) ||
            'Your session is invalid or expired. Please sign in again.',
          isUnauthorized: true,
        };
      }
      if (status === 404) {
        return {
          foods: [],
          activeQuery: trimmed,
          errorMessage: '',
          isUnauthorized: false,
        };
      }
      return {
        foods: [],
        activeQuery: trimmed,
        errorMessage: (data && data.message) || 'Failed to load food items.',
        isUnauthorized: false,
      };
    }

    return {
      foods: [],
      activeQuery: trimmed,
      errorMessage:
        'Unable to load foods right now. Please check your connection and try again.',
      isUnauthorized: false,
    };
  }
}

function Foods({ user, token }) {
  let [foods, setFoods] = useState([]);
  let [searchInput, setSearchInput] = useState('');
  let [activeQuery, setActiveQuery] = useState('');
  let [selectedCategory, setSelectedCategory] = useState('All');
  let [selectedFoodType, setSelectedFoodType] = useState('All');
  let [loading, setLoading] = useState(true);
  let [errorMessage, setErrorMessage] = useState('');
  let [isUnauthorized, setIsUnauthorized] = useState(false);
  let [selectedFood, setSelectedFood] = useState(null);

  let loadFoods = async (queryText) => {
    setLoading(true);
    setErrorMessage('');
    setIsUnauthorized(false);
    let result = await requestFoods(queryText, token);
    setFoods(result.foods);
    setActiveQuery(result.activeQuery);
    setErrorMessage(result.errorMessage);
    setIsUnauthorized(result.isUnauthorized);
    setLoading(false);
  };

  useEffect(() => {
    let isCancelled = false;

    let initFoods = async () => {
      let result = await requestFoods('', token);
      if (!isCancelled) {
        setFoods(result.foods);
        setActiveQuery(result.activeQuery);
        setErrorMessage(result.errorMessage);
        setIsUnauthorized(result.isUnauthorized);
        setLoading(false);
      }
    };

    initFoods();

    return () => {
      isCancelled = true;
    };
  }, [token]);

  let handleSearchSubmit = (event) => {
    event.preventDefault();
    loadFoods(searchInput);
  };

  let handleClearSearch = () => {
    setSearchInput('');
    if (activeQuery !== '') {
      loadFoods('');
    }
  };

  let handleResetAll = () => {
    setSearchInput('');
    setSelectedCategory('All');
    setSelectedFoodType('All');
    if (activeQuery !== '') {
      loadFoods('');
    }
  };

  let handleRetry = () => {
    loadFoods(activeQuery || searchInput);
  };

  let filteredFoods = foods.filter((item) => {
    let categoryMatch =
      selectedCategory === 'All' || item.category === selectedCategory;
    let typeMatch =
      selectedFoodType === 'All' || item.foodType === selectedFoodType;
    return categoryMatch && typeMatch;
  });

  let isAdmin = user && user.role === 'admin';

  return (
    <section className="foods-page page-enter">
      <div className="container">
        <div className="foods-header">
          <div className="foods-header-text">
            <span className="badge badge-lime">Food Library</span>
            <h1 className="foods-title">
              Explore{' '}
              <span className="editorial-serif foods-title-accent">
                Wholesome Foods
              </span>{' '}
              &amp; Nutrients
            </h1>
            <p className="foods-subtitle">
              Search dishes by name, compare full macro and micronutrient
              profiles, and log servings straight to your daily track.
            </p>
          </div>

          {isAdmin && (
            <Link to="/add-food" className="btn btn-secondary foods-admin-btn">
              <PlusCircle size={17} />
              <span>Add New Food</span>
            </Link>
          )}
        </div>

        <div className="foods-toolbar">
          <form className="foods-search-form" onSubmit={handleSearchSubmit}>
            <div className="foods-search-input-wrap">
              <Search size={18} className="foods-search-icon" />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search food by name (e.g. Apple, Paneer, Oats)..."
                aria-label="Search food by name"
                className="foods-search-input"
              />
              {searchInput && (
                <button
                  type="button"
                  className="foods-search-clear"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary foods-search-btn"
              disabled={loading}
            >
              Search
            </button>
          </form>

          <div className="foods-filters-row">
            <div className="foods-filter-group">
              <span className="foods-filter-label">
                <SlidersHorizontal size={14} />
                Category:
              </span>
              <div className="foods-filter-pills">
                {CATEGORY_OPTIONS.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={
                      selectedCategory === category
                        ? 'filter-pill filter-pill-active'
                        : 'filter-pill'
                    }
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="foods-filter-group">
              <span className="foods-filter-label">Type:</span>
              <div className="foods-filter-pills">
                {FOOD_TYPE_OPTIONS.map((foodType) => (
                  <button
                    key={foodType}
                    type="button"
                    onClick={() => setSelectedFoodType(foodType)}
                    className={
                      selectedFoodType === foodType
                        ? 'filter-pill filter-pill-gold'
                        : 'filter-pill'
                    }
                  >
                    {foodType}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {!loading && !errorMessage && (
          <div className="foods-results-bar">
            <p className="foods-results-count">
              Showing <strong>{filteredFoods.length}</strong>{' '}
              {filteredFoods.length === 1 ? 'food item' : 'food items'}
              {activeQuery ? (
                <>
                  {' '}
                  for &ldquo;<span>{activeQuery}</span>&rdquo;
                </>
              ) : null}
            </p>

            {(activeQuery ||
              selectedCategory !== 'All' ||
              selectedFoodType !== 'All') && (
              <button
                type="button"
                className="foods-reset-link"
                onClick={handleResetAll}
              >
                <RotateCcw size={14} />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="foods-state-card" role="status" aria-live="polite">
            <Loader2 size={32} className="spin-icon foods-state-icon-lime" />
            <h2>Loading food profiles...</h2>
            <p>Preparing your curated nutrition library.</p>
          </div>
        ) : errorMessage ? (
          <div className="foods-state-card foods-error-card" role="alert">
            <AlertCircle size={34} className="foods-state-icon-error" />
            <h2>Unable to Load Foods</h2>
            <p>{errorMessage}</p>
            <div className="foods-state-actions">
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
        ) : filteredFoods.length === 0 ? (
          <div className="foods-state-card">
            <UtensilsCrossed size={34} className="foods-state-icon-gold" />
            <h2>No Matching Foods Found</h2>
            <p>
              {activeQuery
                ? `No food items matched "${activeQuery}" with the active filters.`
                : 'No food items match the currently selected category or food type.'}
            </p>
            <div className="foods-state-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetAll}
              >
                <RotateCcw size={16} />
                <span>Show All Foods</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="foods-grid">
            {filteredFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onTrackClick={(chosenFood) => setSelectedFood(chosenFood)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedFood && (
        <TrackModal
          food={selectedFood}
          user={user}
          token={token}
          onClose={() => setSelectedFood(null)}
        />
      )}
    </section>
  );
}

export default Foods;
