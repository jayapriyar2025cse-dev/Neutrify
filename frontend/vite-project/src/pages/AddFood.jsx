import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  PlusCircle,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';
import './AddFood.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let CATEGORY_OPTIONS = ['Fruits', 'Indian Dishes', 'Grains'];
let FOOD_TYPE_OPTIONS = ['Vegetarian', 'Non-Vegetarian'];

let INITIAL_FORM = {
  name: '',
  category: 'Indian Dishes',
  foodType: 'Vegetarian',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
};

let MACRO_FIELDS = [
  { name: 'calories', label: 'Calories (kcal)', placeholder: 'e.g. 250' },
  { name: 'protein', label: 'Protein (g)', placeholder: 'e.g. 12.5' },
  { name: 'carbs', label: 'Carbs (g)', placeholder: 'e.g. 30' },
  { name: 'fiber', label: 'Fiber (g)', placeholder: 'e.g. 4.2' },
  { name: 'sugar', label: 'Sugar (g)', placeholder: 'e.g. 3.5' },
  { name: 'saturatedFat', label: 'Saturated Fat (g)', placeholder: 'e.g. 2.1' },
];

let MICRO_FIELDS = [
  { name: 'cholesterol', label: 'Cholesterol (mg)', placeholder: 'e.g. 0' },
  { name: 'sodium', label: 'Sodium (mg)', placeholder: 'e.g. 320' },
  { name: 'potassium', label: 'Potassium (mg)', placeholder: 'e.g. 280' },
  { name: 'vitaminC', label: 'Vitamin C (mg)', placeholder: 'e.g. 15' },
  { name: 'calcium', label: 'Calcium (mg)', placeholder: 'e.g. 110' },
  { name: 'iron', label: 'Iron (mg)', placeholder: 'e.g. 2.4' },
];

function AddFood({ token }) {
  let [formData, setFormData] = useState(INITIAL_FORM);
  let [fieldErrors, setFieldErrors] = useState({});
  let [loading, setLoading] = useState(false);
  let [errorMessage, setErrorMessage] = useState('');
  let [successMessage, setSuccessMessage] = useState('');
  let [previewBroken, setPreviewBroken] = useState(false);

  let handleChange = (event) => {
    let { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'image') {
      setPreviewBroken(false);
    }
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  let validateForm = () => {
    let errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Food name is required.';
    } else if (formData.name.trim().length < 3) {
      errors.name = 'Food name must be at least 3 characters.';
    }

    if (!CATEGORY_OPTIONS.includes(formData.category)) {
      errors.category = 'Please choose a valid category.';
    }

    if (!FOOD_TYPE_OPTIONS.includes(formData.foodType)) {
      errors.foodType = 'Please choose a valid food type.';
    }

    if (!formData.image.trim()) {
      errors.image = 'Image URL is required.';
    }

    let servingNum = Number(formData.servingSize);
    if (formData.servingSize === '' || Number.isNaN(servingNum) || servingNum <= 0) {
      errors.servingSize = 'Serving size must be greater than 0.';
    }

    if (!formData.servingUnit.trim()) {
      errors.servingUnit = 'Serving unit is required (e.g. g, ml, bowl).';
    }

    let numericKeys = [
      'calories',
      'protein',
      'carbs',
      'fiber',
      'sugar',
      'saturatedFat',
      'cholesterol',
      'sodium',
      'potassium',
      'vitaminC',
      'calcium',
      'iron',
    ];

    for (let i = 0; i < numericKeys.length; i++) {
      let key = numericKeys[i];
      let rawVal = formData[key];
      let numVal = Number(rawVal);
      if (rawVal === '' || Number.isNaN(numVal) || numVal < 0) {
        errors[key] = 'Enter a number (0 or higher).';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  let handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateForm()) {
      setErrorMessage('Please fix the highlighted fields before submitting.');
      return;
    }

    if (!token) {
      setErrorMessage('Curator sign-in is required to add new food items.');
      return;
    }

    setLoading(true);
    try {
      let payload = {
        name: formData.name.trim(),
        category: formData.category,
        foodType: formData.foodType,
        image: formData.image.trim(),
        servingSize: Number(formData.servingSize),
        servingUnit: formData.servingUnit.trim(),
        calories: Number(formData.calories),
        protein: Number(formData.protein),
        carbs: Number(formData.carbs),
        fiber: Number(formData.fiber),
        sugar: Number(formData.sugar),
        saturatedFat: Number(formData.saturatedFat),
        cholesterol: Number(formData.cholesterol),
        sodium: Number(formData.sodium),
        potassium: Number(formData.potassium),
        vitaminC: Number(formData.vitaminC),
        calcium: Number(formData.calcium),
        iron: Number(formData.iron),
      };

      let response = await axios.post(
        `${API_BASE_URL}/api/foods/addfood`,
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
        'New food added successfully';
      setSuccessMessage(`${message}: "${payload.name}"`);
      setFormData(INITIAL_FORM);
      setFieldErrors({});
      setPreviewBroken(false);
    } catch (error) {
      if (error.response) {
        let data = error.response.data;
        if (typeof data === 'string' && data.trim()) {
          setErrorMessage(data);
        } else if (data && data.message) {
          setErrorMessage(data.message);
        } else {
          setErrorMessage('Failed to add new food item.');
        }
      } else {
        setErrorMessage(
          'Unable to save this food item right now. Please check your connection and try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="add-food-page page-enter">
      <div className="container">
        <div className="add-food-header">
          <div>
            <span className="badge badge-gold">
              <ShieldCheck size={14} />
              Curator Studio
            </span>
            <h1 className="add-food-title">
              Add New{' '}
              <span className="editorial-serif add-food-title-accent">
                Food Item
              </span>
            </h1>
            <p className="add-food-subtitle">
              Add a new dish or ingredient to the library with complete
              serving, macro, and micronutrient details.
            </p>
          </div>

          <Link to="/foods" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Back to Food Library</span>
          </Link>
        </div>

        {errorMessage && (
          <div className="add-food-alert add-food-error" role="alert">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="add-food-alert add-food-success" role="status">
            <CheckCircle2 size={18} />
            <div className="add-food-success-content">
              <span>{successMessage}</span>
              <Link to="/foods" className="add-food-success-link">
                View in Foods Catalog
              </Link>
            </div>
          </div>
        )}

        <form className="add-food-form" onSubmit={handleSubmit} noValidate>
          <div className="add-food-section-card">
            <h2 className="add-food-section-title">1. Food Identity &amp; Serving</h2>

            <div className="add-food-grid-2">
              <div className="add-food-field">
                <label htmlFor="food-name" className="add-food-label">
                  Food Name
                </label>
                <input
                  id="food-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Paneer Tikka (min 3 characters)"
                  value={formData.name}
                  onChange={handleChange}
                  className={
                    fieldErrors.name
                      ? 'add-food-input add-food-input-error'
                      : 'add-food-input'
                  }
                />
                {fieldErrors.name && (
                  <span className="add-food-field-error">{fieldErrors.name}</span>
                )}
              </div>

              <div className="add-food-field">
                <label htmlFor="food-image" className="add-food-label">
                  Image URL
                </label>
                <input
                  id="food-image"
                  name="image"
                  type="url"
                  placeholder="https://example.com/food-image.jpg"
                  value={formData.image}
                  onChange={handleChange}
                  className={
                    fieldErrors.image
                      ? 'add-food-input add-food-input-error'
                      : 'add-food-input'
                  }
                />
                {fieldErrors.image && (
                  <span className="add-food-field-error">{fieldErrors.image}</span>
                )}
              </div>
            </div>

            <div className="add-food-grid-4">
              <div className="add-food-field">
                <label htmlFor="food-category" className="add-food-label">
                  Category
                </label>
                <select
                  id="food-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="add-food-input add-food-select"
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <span className="add-food-field-error">
                    {fieldErrors.category}
                  </span>
                )}
              </div>

              <div className="add-food-field">
                <label htmlFor="food-type" className="add-food-label">
                  Dietary Type
                </label>
                <select
                  id="food-type"
                  name="foodType"
                  value={formData.foodType}
                  onChange={handleChange}
                  className="add-food-input add-food-select"
                >
                  {FOOD_TYPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors.foodType && (
                  <span className="add-food-field-error">
                    {fieldErrors.foodType}
                  </span>
                )}
              </div>

              <div className="add-food-field">
                <label htmlFor="food-serving-size" className="add-food-label">
                  Serving Size
                </label>
                <input
                  id="food-serving-size"
                  name="servingSize"
                  type="number"
                  min="1"
                  step="any"
                  value={formData.servingSize}
                  onChange={handleChange}
                  className={
                    fieldErrors.servingSize
                      ? 'add-food-input add-food-input-error'
                      : 'add-food-input'
                  }
                />
                {fieldErrors.servingSize && (
                  <span className="add-food-field-error">
                    {fieldErrors.servingSize}
                  </span>
                )}
              </div>

              <div className="add-food-field">
                <label htmlFor="food-serving-unit" className="add-food-label">
                  Serving Unit
                </label>
                <input
                  id="food-serving-unit"
                  name="servingUnit"
                  type="text"
                  placeholder="g, ml, piece"
                  value={formData.servingUnit}
                  onChange={handleChange}
                  className={
                    fieldErrors.servingUnit
                      ? 'add-food-input add-food-input-error'
                      : 'add-food-input'
                  }
                />
                {fieldErrors.servingUnit && (
                  <span className="add-food-field-error">
                    {fieldErrors.servingUnit}
                  </span>
                )}
              </div>
            </div>

            {formData.image.trim() && (
              <div className="add-food-image-preview">
                <div className="add-food-preview-meta">
                  <span className="add-food-preview-label">Live Food Preview</span>
                  <span className="add-food-preview-name">
                    {formData.name.trim() || 'Untitled Dish'} · {formData.category}
                  </span>
                </div>
                {!previewBroken ? (
                  <img
                    src={formData.image.trim()}
                    alt="Food preview"
                    className="add-food-preview-img"
                    onError={() => setPreviewBroken(true)}
                  />
                ) : (
                  <div className="add-food-preview-fallback">
                    <ImageIcon size={18} />
                    <span>Preview could not load from this URL</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="add-food-section-card">
            <h2 className="add-food-section-title">
              2. Macronutrients &amp; Energy (per serving)
            </h2>

            <div className="add-food-grid-3">
              {MACRO_FIELDS.map((field) => (
                <div key={field.name} className="add-food-field">
                  <label
                    htmlFor={`food-${field.name}`}
                    className="add-food-label"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`food-${field.name}`}
                    name={field.name}
                    type="number"
                    min="0"
                    step="any"
                    placeholder={field.placeholder}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className={
                      fieldErrors[field.name]
                        ? 'add-food-input add-food-input-error'
                        : 'add-food-input'
                    }
                  />
                  {fieldErrors[field.name] && (
                    <span className="add-food-field-error">
                      {fieldErrors[field.name]}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="add-food-section-card">
            <h2 className="add-food-section-title">
              3. Minerals &amp; Micronutrients (per serving)
            </h2>

            <div className="add-food-grid-3">
              {MICRO_FIELDS.map((field) => (
                <div key={field.name} className="add-food-field">
                  <label
                    htmlFor={`food-${field.name}`}
                    className="add-food-label"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`food-${field.name}`}
                    name={field.name}
                    type="number"
                    min="0"
                    step="any"
                    placeholder={field.placeholder}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className={
                      fieldErrors[field.name]
                        ? 'add-food-input add-food-input-error'
                        : 'add-food-input'
                    }
                  />
                  {fieldErrors[field.name] && (
                    <span className="add-food-field-error">
                      {fieldErrors[field.name]}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="add-food-submit-row">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setFormData(INITIAL_FORM);
                setFieldErrors({});
                setErrorMessage('');
                setSuccessMessage('');
              }}
              disabled={loading}
            >
              Reset Form
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="spin-icon" />
                  <span>Saving Food...</span>
                </>
              ) : (
                <>
                  <PlusCircle size={17} />
                  <span>Add Food Item</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default AddFood;
