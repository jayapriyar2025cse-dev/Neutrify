import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  Utensils,
  CalendarCheck,
  Sparkles,
  Flame,
  Sprout,
  Scale,
  HeartPulse,
} from 'lucide-react';
import TiltCard from '../Components/TiltCard';
import heroNutritionImg from '../assets/hero-nutrition.jpg';
import culinarySpreadImg from '../assets/culinary-spread.jpg';
import './Home.css';

function Home({ user }) {
  let capabilities = [
    {
      icon: Utensils,
      tag: 'Curated Library',
      glow: 'lime',
      title: 'Wholesome Food Profiles',
      description:
        'Browse nourishing Fruits, traditional Indian Dishes, and everyday Grains—clearly labeled Vegetarian or Non-Vegetarian.',
    },
    {
      icon: Search,
      tag: 'Instant Lookup',
      glow: 'gold',
      title: 'Find Any Dish in Seconds',
      description:
        'Search meals and ingredients by name to check serving sizes, energy, protein, fiber, and essential minerals before you eat.',
    },
    {
      icon: CalendarCheck,
      tag: 'Daily Balance',
      glow: 'lime',
      title: 'Mindful Intake Logging',
      description:
        'Record your meal servings for any day and review your combined calorie, macro, and micronutrient totals at a glance.',
    },
  ];

  let nutrientGroups = [
    {
      group: 'Energy & Macronutrients',
      subtitle: 'Track what fuels your body through the day.',
      accent: 'lime',
      items: ['Calories', 'Protein', 'Carbs', 'Fiber', 'Sugar', 'Saturated Fat'],
    },
    {
      group: 'Minerals & Essential Vitamins',
      subtitle: 'Stay mindful of the subtle nutrients in every dish.',
      accent: 'gold',
      items: ['Cholesterol', 'Sodium', 'Potassium', 'Vitamin C', 'Calcium', 'Iron'],
    },
  ];

  let workflowSteps = [
    {
      number: '01',
      title: 'Create Your Profile',
      detail:
        'Sign up with your name, age, height, and weight to start building your personal nutrition space.',
    },
    {
      number: '02',
      title: 'Explore Whole Foods',
      detail:
        'Search across categories, compare serving portions, and inspect 12 nutrition details for every dish.',
    },
    {
      number: '03',
      title: 'Track Every Day',
      detail:
        'Log your servings by date and see your daily calories, protein, carbs, fiber, and minerals add up cleanly.',
    },
  ];

  return (
    <div className="home-page page-enter">
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="badge badge-lime hero-eyebrow">
              <Sprout size={14} />
              Mindful Nutrition &amp; Daily Tracking
            </span>

            <h1 className="hero-title">
              Nourish Your Day with{' '}
              <span className="hero-title-accent editorial-serif">
                Intentional Clarity.
              </span>
            </h1>

            <p className="hero-subtitle">
              Discover complete macro and micronutrient insights across Fruits,
              Indian Dishes, and Grains—and keep a calm, accurate record of
              every meal you enjoy.
            </p>

            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/foods" className="btn btn-primary">
                    <span>Explore Food Library</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link to="/track" className="btn btn-secondary">
                    <CalendarCheck size={17} />
                    <span>Open My Track</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/auth" className="btn btn-primary">
                    <span>Start Your Journey</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link to="/foods" className="btn btn-secondary">
                    <span>Explore Foods</span>
                  </Link>
                </>
              )}
            </div>

            <div className="hero-meta-row">
              <div className="hero-meta-item">
                <span className="hero-meta-value">3</span>
                <span className="hero-meta-label">Curated Categories</span>
              </div>
              <div className="hero-meta-divider" />
              <div className="hero-meta-item">
                <span className="hero-meta-value">12</span>
                <span className="hero-meta-label">Tracked Nutrients</span>
              </div>
              <div className="hero-meta-divider" />
              <div className="hero-meta-item">
                <span className="hero-meta-value">Daily</span>
                <span className="hero-meta-label">Meal History</span>
              </div>
            </div>
          </div>

          <div className="hero-visual-wrapper">
            <TiltCard className="hero-showcase-card" glowColor="lime" maxTilt={5}>
              <div className="hero-image-frame">
                <img
                  src={heroNutritionImg}
                  alt="Nourishing bowl with roasted vegetables, avocado, chickpeas, microgreens, and grains"
                  className="hero-showcase-image"
                />
                <div className="hero-image-scrim" />

                <div className="hero-floating-top">
                  <span className="badge badge-lime hero-glass-badge">
                    <Sparkles size={13} />
                    Balanced Whole Foods
                  </span>
                  <span className="hero-kcal-pill">
                    <Flame size={14} />
                    Calories &amp; Macros
                  </span>
                </div>

                <div className="hero-floating-bottom">
                  <div className="hero-glass-panel">
                    <div className="hero-glass-row">
                      <div>
                        <p className="hero-glass-kicker">Everyday Clarity</p>
                        <h2 className="hero-glass-title">
                          Every Serving Measured
                        </h2>
                      </div>
                      <span className="badge badge-gold">Vegetarian &amp; Non-Veg</span>
                    </div>

                    <div className="hero-glass-metrics">
                      <div className="hero-glass-metric">
                        <span>Protein</span>
                        <strong>g</strong>
                      </div>
                      <div className="hero-glass-metric">
                        <span>Carbs</span>
                        <strong>g</strong>
                      </div>
                      <div className="hero-glass-metric">
                        <span>Fiber</span>
                        <strong>g</strong>
                      </div>
                      <div className="hero-glass-metric">
                        <span>Minerals</span>
                        <strong>mg</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      <section className="section-surface capabilities-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-gold">Why Neutrifying</span>
            <h2 className="section-title">
              Designed for{' '}
              <span className="editorial-serif">Everyday Balance</span>
            </h2>
            <p className="section-subtitle">
              Understand what is on your plate without clutter—explore real
              nutrient breakdowns and keep a personal log of every meal.
            </p>
          </div>

          <div className="capabilities-grid">
            {capabilities.map((item) => {
              let IconComponent = item.icon;
              return (
                <TiltCard
                  key={item.title}
                  as="article"
                  className="capability-card"
                  glowColor={item.glow}
                  maxTilt={6}
                >
                  <div className="capability-top">
                    <span className="capability-icon-box">
                      <IconComponent size={20} />
                    </span>
                    <span className="capability-tag">{item.tag}</span>
                  </div>
                  <h3 className="capability-title">{item.title}</h3>
                  <p className="capability-desc">{item.description}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      <section className="editorial-feature-section">
        <div className="container editorial-feature-grid">
          <TiltCard className="editorial-photo-card" glowColor="gold" maxTilt={4}>
            <div className="editorial-photo-wrap">
              <img
                src={culinarySpreadImg}
                alt="Traditional Indian dishes, fresh fruits, sprouted grains, and herbs on dark slate"
                className="editorial-photo"
                loading="lazy"
              />
              <div className="editorial-photo-overlay" />
              <div className="editorial-photo-caption">
                <span className="badge badge-gold">Real Meals</span>
                <p>Fruits · Indian Dishes · Grains</p>
              </div>
            </div>
          </TiltCard>

          <div className="editorial-copy-block">
            <span className="badge badge-lime">
              <HeartPulse size={14} />
              Complete 12-Nutrient Insight
            </span>
            <h2 className="section-title">
              Beyond Just Calories — See Every{' '}
              <span className="editorial-serif">Macro &amp; Mineral</span>
            </h2>
            <p className="editorial-copy-text">
              Whether you are checking a bowl of fresh fruit, a comforting
              home-cooked Indian dish, or wholesome grains, Neutrifying gives
              you transparent per-serving measurements you can scale to your
              exact meal portion.
            </p>

            <div className="nutrients-stacked">
              {nutrientGroups.map((group) => (
                <TiltCard
                  key={group.group}
                  className="nutrient-group-card"
                  glowColor={group.accent}
                  maxTilt={4}
                >
                  <div className="nutrient-group-header">
                    <Scale
                      size={18}
                      className={
                        group.accent === 'lime'
                          ? 'nutrient-icon-lime'
                          : 'nutrient-icon-gold'
                      }
                    />
                    <div>
                      <h3>{group.group}</h3>
                      <p className="nutrient-group-sub">{group.subtitle}</p>
                    </div>
                  </div>
                  <div className="nutrient-pill-list">
                    {group.items.map((nutrient) => (
                      <span key={nutrient} className="nutrient-pill">
                        {nutrient}
                      </span>
                    ))}
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-surface workflow-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-gold">Simple Routine</span>
            <h2 className="section-title">
              Three Steps to{' '}
              <span className="editorial-serif">Mindful Eating</span>
            </h2>
          </div>

          <div className="workflow-grid">
            {workflowSteps.map((step, index) => (
              <TiltCard
                key={step.number}
                className="workflow-card"
                glowColor={index === 1 ? 'gold' : 'lime'}
                maxTilt={6}
              >
                <span className="workflow-number">{step.number}</span>
                <h3 className="workflow-title">{step.title}</h3>
                <p className="workflow-detail">{step.detail}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <TiltCard className="cta-banner" glowColor="lime" maxTilt={3}>
            <div className="cta-banner-inner">
              <div className="cta-banner-text">
                <span className="badge badge-lime cta-badge">
                  Ready When You Are
                </span>
                <h2>
                  {user
                    ? 'Ready to log today’s nourishing meals?'
                    : 'Bring calm precision to every meal you track'}
                </h2>
                <p>
                  {user
                    ? 'Jump into the food library to look up dishes or review your daily intake log.'
                    : 'Create your account in moments to browse foods and record your daily nutrition.'}
                </p>
              </div>
              <div className="cta-banner-actions">
                <Link to={user ? '/foods' : '/auth'} className="btn btn-primary">
                  <span>{user ? 'Go to Foods' : 'Create Free Account'}</span>
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </TiltCard>
        </div>
      </section>
    </div>
  );
}

export default Home;
