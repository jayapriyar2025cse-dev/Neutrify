import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Menu,
  X,
  LogOut,
  LogIn,
  PlusCircle,
  Utensils,
  CalendarCheck,
  Home as HomeIcon,
  UserCircle,
  Users,
} from 'lucide-react';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  let [menuOpen, setMenuOpen] = useState(false);
  let navigate = useNavigate();

  let handleToggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  let handleCloseMenu = () => {
    setMenuOpen(false);
  };

  let handleLogoutClick = () => {
    setMenuOpen(false);
    if (onLogout) {
      onLogout();
    }
    navigate('/');
  };

  let isAdmin = user && user.role === 'admin';
  let userInitial =
    user && user.email ? user.email.charAt(0).toUpperCase() : 'U';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={handleCloseMenu}>
          <span className="navbar-brand-mark">
            <Leaf size={18} />
          </span>
          <span className="navbar-brand-text">Neutrifying</span>
        </Link>

        <nav className="navbar-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'navbar-link navbar-link-active' : 'navbar-link'
            }
          >
            <HomeIcon size={16} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/foods"
            className={({ isActive }) =>
              isActive ? 'navbar-link navbar-link-active' : 'navbar-link'
            }
          >
            <Utensils size={16} />
            <span>Foods</span>
          </NavLink>

          <NavLink
            to="/track"
            className={({ isActive }) =>
              isActive ? 'navbar-link navbar-link-active' : 'navbar-link'
            }
          >
            <CalendarCheck size={16} />
            <span>My Track</span>
          </NavLink>

          {user && (
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                isActive ? 'navbar-link navbar-link-active' : 'navbar-link'
              }
            >
              <UserCircle size={16} />
              <span>My Profile</span>
            </NavLink>
          )}

          {isAdmin && (
            <>
              <NavLink
                to="/add-food"
                className={({ isActive }) =>
                  isActive ? 'navbar-link navbar-link-active' : 'navbar-link'
                }
              >
                <PlusCircle size={16} />
                <span>Add Food</span>
              </NavLink>

              <NavLink
                to="/users"
                className={({ isActive }) =>
                  isActive ? 'navbar-link navbar-link-active' : 'navbar-link'
                }
              >
                <Users size={16} />
                <span>Users</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link
                to="/profile"
                className="navbar-user-chip"
                title={`View profile for ${user.email}`}
              >
                <span className="navbar-user-avatar">{userInitial}</span>
                <span className="navbar-user-email">{user.email}</span>
                <span
                  className={isAdmin ? 'badge badge-gold' : 'badge badge-lime'}
                >
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                className="btn btn-outline navbar-auth-btn"
                onClick={handleLogoutClick}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary navbar-auth-btn">
              <LogIn size={16} />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          className="navbar-mobile-toggle"
          onClick={handleToggleMenu}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar-mobile-drawer">
          <div className="container navbar-mobile-content">
            <NavLink
              to="/"
              end
              onClick={handleCloseMenu}
              className={({ isActive }) =>
                isActive ? 'navbar-mobile-link active' : 'navbar-mobile-link'
              }
            >
              <HomeIcon size={17} />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/foods"
              onClick={handleCloseMenu}
              className={({ isActive }) =>
                isActive ? 'navbar-mobile-link active' : 'navbar-mobile-link'
              }
            >
              <Utensils size={17} />
              <span>Foods</span>
            </NavLink>

            <NavLink
              to="/track"
              onClick={handleCloseMenu}
              className={({ isActive }) =>
                isActive ? 'navbar-mobile-link active' : 'navbar-mobile-link'
              }
            >
              <CalendarCheck size={17} />
              <span>My Track</span>
            </NavLink>

            {user && (
              <NavLink
                to="/profile"
                onClick={handleCloseMenu}
                className={({ isActive }) =>
                  isActive ? 'navbar-mobile-link active' : 'navbar-mobile-link'
                }
              >
                <UserCircle size={17} />
                <span>My Profile</span>
              </NavLink>
            )}

            {isAdmin && (
              <>
                <NavLink
                  to="/add-food"
                  onClick={handleCloseMenu}
                  className={({ isActive }) =>
                    isActive ? 'navbar-mobile-link active' : 'navbar-mobile-link'
                  }
                >
                  <PlusCircle size={17} />
                  <span>Add Food</span>
                </NavLink>

                <NavLink
                  to="/users"
                  onClick={handleCloseMenu}
                  className={({ isActive }) =>
                    isActive ? 'navbar-mobile-link active' : 'navbar-mobile-link'
                  }
                >
                  <Users size={17} />
                  <span>Users</span>
                </NavLink>
              </>
            )}

            <div className="navbar-mobile-divider" />

            {user ? (
              <div className="navbar-mobile-user">
                <Link
                  to="/profile"
                  onClick={handleCloseMenu}
                  className="navbar-user-chip"
                >
                  <span className="navbar-user-avatar">{userInitial}</span>
                  <span className="navbar-user-email">{user.email}</span>
                  <span
                    className={
                      isAdmin ? 'badge badge-gold' : 'badge badge-lime'
                    }
                  >
                    {user.role}
                  </span>
                </Link>
                <button
                  type="button"
                  className="btn btn-outline navbar-mobile-action"
                  onClick={handleLogoutClick}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={handleCloseMenu}
                className="btn btn-primary navbar-mobile-action"
              >
                <LogIn size={16} />
                <span>Sign In / Register</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
