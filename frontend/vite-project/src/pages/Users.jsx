import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Users as UsersIcon,
  ShieldCheck,
  Search,
  X,
  RotateCcw,
  AlertCircle,
  Loader2,
  UserCheck,
  Mail,
  Calendar,
} from 'lucide-react';
import TiltCard from '../Components/TiltCard';
import './Users.css';

let API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let ROLE_FILTERS = [
  { value: 'All', label: 'All Members' },
  { value: 'User', label: 'Personal Trackers' },
  { value: 'admin', label: 'Curators (Admin)' },
];

function formatJoinDate(isoString) {
  if (!isoString) {
    return 'Recent';
  }
  let dateObj = new Date(isoString);
  if (Number.isNaN(dateObj.getTime())) {
    return 'Recent';
  }
  return dateObj.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

async function requestAllUsers(authToken) {
  if (!authToken) {
    return {
      users: [],
      errorMessage: 'Please sign in as a curator to view the member directory.',
      isUnauthorized: true,
    };
  }

  try {
    let response = await axios.get(`${API_BASE_URL}/api/users/users`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      timeout: 10000,
    });

    return {
      users: Array.isArray(response.data) ? response.data : [],
      errorMessage: '',
      isUnauthorized: false,
    };
  } catch (error) {
    if (error.response) {
      let status = error.response.status;
      let data = error.response.data;
      if (status === 401) {
        return {
          users: [],
          errorMessage:
            typeof data === 'string' && data.trim()
              ? data
              : (data && data.message) ||
                'Curator permission is required to view this page.',
          isUnauthorized: true,
        };
      }
      return {
        users: [],
        errorMessage:
          (data && data.message) || 'Unable to load members right now.',
        isUnauthorized: false,
      };
    }

    return {
      users: [],
      errorMessage:
        'Unable to load members right now. Please check your connection and try again.',
      isUnauthorized: false,
    };
  }
}

function Users({ token }) {
  let [users, setUsers] = useState([]);
  let [searchText, setSearchText] = useState('');
  let [roleFilter, setRoleFilter] = useState('All');
  let [loading, setLoading] = useState(true);
  let [errorMessage, setErrorMessage] = useState('');
  let [isUnauthorized, setIsUnauthorized] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    let initUsers = async () => {
      let result = await requestAllUsers(token);
      if (!isCancelled) {
        setUsers(result.users);
        setErrorMessage(result.errorMessage);
        setIsUnauthorized(result.isUnauthorized);
        setLoading(false);
      }
    };

    initUsers();

    return () => {
      isCancelled = true;
    };
  }, [token]);

  let handleRetry = async () => {
    setLoading(true);
    setErrorMessage('');
    setIsUnauthorized(false);
    let result = await requestAllUsers(token);
    setUsers(result.users);
    setErrorMessage(result.errorMessage);
    setIsUnauthorized(result.isUnauthorized);
    setLoading(false);
  };

  let normalizedQuery = searchText.trim().toLowerCase();
  let filteredUsers = users.filter((member) => {
    let matchesRole = roleFilter === 'All' || member.role === roleFilter;
    let matchesQuery =
      !normalizedQuery ||
      (member.name && member.name.toLowerCase().includes(normalizedQuery)) ||
      (member.email && member.email.toLowerCase().includes(normalizedQuery));
    return matchesRole && matchesQuery;
  });

  let trackerCount = users.filter((member) => member.role === 'User').length;
  let adminCount = users.filter((member) => member.role === 'admin').length;

  return (
    <section className="users-page page-enter">
      <div className="container">
        <div className="users-header">
          <div>
            <span className="badge badge-gold">
              <ShieldCheck size={14} />
              Curator Directory
            </span>
            <h1 className="users-title">
              Neutrifying{' '}
              <span className="editorial-serif users-title-accent">
                Members
              </span>
            </h1>
            <p className="users-subtitle">
              Overview of registered Neutrifying accounts, roles, and join
              dates.
            </p>
          </div>
        </div>

        {!loading && !errorMessage && (
          <>
            <div className="users-stats-grid">
              <TiltCard className="users-stat-card" glowColor="lime" maxTilt={6}>
                <div className="users-stat-top">
                  <span className="users-stat-label">Total Members</span>
                  <UsersIcon size={17} className="users-icon-lime" />
                </div>
                <span className="users-stat-value tabular-num">
                  {users.length}
                </span>
                <span className="users-stat-hint">Registered accounts</span>
              </TiltCard>

              <TiltCard className="users-stat-card" glowColor="lime" maxTilt={6}>
                <div className="users-stat-top">
                  <span className="users-stat-label">Personal Trackers</span>
                  <UserCheck size={17} className="users-icon-lime" />
                </div>
                <span className="users-stat-value tabular-num">
                  {trackerCount}
                </span>
                <span className="users-stat-hint">Standard members</span>
              </TiltCard>

              <TiltCard className="users-stat-card" glowColor="gold" maxTilt={6}>
                <div className="users-stat-top">
                  <span className="users-stat-label">Curators (Admin)</span>
                  <ShieldCheck size={17} className="users-icon-gold" />
                </div>
                <span className="users-stat-value tabular-num">
                  {adminCount}
                </span>
                <span className="users-stat-hint">Food library curators</span>
              </TiltCard>
            </div>

            <div className="users-toolbar">
              <div className="users-search-wrap">
                <Search size={17} className="users-search-icon" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Filter by member name or email..."
                  aria-label="Filter members"
                  className="users-search-input"
                />
                {searchText && (
                  <button
                    type="button"
                    className="users-search-clear"
                    onClick={() => setSearchText('')}
                    aria-label="Clear filter"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="users-role-pills">
                {ROLE_FILTERS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRoleFilter(option.value)}
                    className={
                      roleFilter === option.value
                        ? option.value === 'admin'
                          ? 'users-pill users-pill-gold'
                          : 'users-pill users-pill-active'
                        : 'users-pill'
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {loading ? (
          <div className="users-state-card" role="status" aria-live="polite">
            <Loader2 size={32} className="spin-icon users-icon-lime" />
            <h2>Loading Members...</h2>
            <p>Preparing the Neutrifying member directory.</p>
          </div>
        ) : errorMessage ? (
          <div className="users-state-card users-error-card" role="alert">
            <AlertCircle size={34} className="users-icon-error" />
            <h2>Unable to Load Members</h2>
            <p>{errorMessage}</p>
            <div className="users-state-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRetry}
              >
                <RotateCcw size={16} />
                <span>Retry</span>
              </button>
              {isUnauthorized && (
                <Link to="/" className="btn btn-secondary">
                  Back to Home
                </Link>
              )}
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-state-card">
            <UsersIcon size={34} className="users-icon-gold" />
            <h2>No Matching Members</h2>
            <p>
              No accounts matched your current search or role filter.
            </p>
            <div className="users-state-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setSearchText('');
                  setRoleFilter('All');
                }}
              >
                <RotateCcw size={16} />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="users-grid">
            {filteredUsers.map((member) => {
              let isMemberAdmin = member.role === 'admin';
              let initial = member.name
                ? member.name.charAt(0).toUpperCase()
                : member.email
                  ? member.email.charAt(0).toUpperCase()
                  : 'U';

              return (
                <TiltCard
                  key={member._id}
                  as="article"
                  className="user-directory-card"
                  glowColor={isMemberAdmin ? 'gold' : 'lime'}
                  maxTilt={5}
                >
                  <div className="user-card-top">
                    <div className="user-card-avatar">{initial}</div>
                    <span
                      className={
                        isMemberAdmin ? 'badge badge-gold' : 'badge badge-lime'
                      }
                    >
                      {isMemberAdmin ? 'Curator' : 'Member'}
                    </span>
                  </div>

                  <h2 className="user-card-name">{member.name}</h2>

                  <div className="user-card-meta-list">
                    <div className="user-card-meta-row">
                      <Mail size={14} />
                      <span>{member.email}</span>
                    </div>
                    <div className="user-card-meta-row">
                      <Calendar size={14} />
                      <span>Joined {formatJoinDate(member.createdAt)}</span>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Users;
