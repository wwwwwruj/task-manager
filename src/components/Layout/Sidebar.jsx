import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Sun, 
  Moon, 
  LogOut, 
  Menu, 
  X,
  UserCheck
} from 'lucide-react';
import { toggleTheme } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import './Sidebar.css';

export const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.auth.currentUser);
  const theme = useSelector((state) => state.ui.theme);
  const tasks = useSelector((state) => state.tasks.tasks);

  const [mobileOpen, setMobileOpen] = useState(false);

  // Подсчёт количества активных задач для получения значка.
  const activeTasksCount = tasks.filter(
    (t) => t.status !== "done" && t.status !== "deferred",
  ).length;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/auth");
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: "Администратор",
      manager: "Менеджер",
      developer: "Разработчик",
      qa: "Тестировщик",
      guest: "Наблюдатель",
    };
    return roles[role] || role;
  };

  if (!currentUser) return null;

  return (
    <>
      <button
        className="mobile-toggle-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle Menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon"></span>
            <h2>TaskCore</h2>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <LayoutDashboard size={18} />
            <span>Панель управления</span>
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <CheckSquare size={18} />
            <span>Задачи</span>
            {activeTasksCount > 0 && (
              <span className="nav-badge">{activeTasksCount}</span>
            )}
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar" title={currentUser.name}>
              {currentUser.avatar}
            </div>
            <div className="user-info">
              <div className="user-name">{currentUser.name}</div>
              <div className="user-role">{getRoleLabel(currentUser.role)}</div>
            </div>
          </div>

          <div className="sidebar-actions">
            <button
              className="action-btn"
              onClick={() => dispatch(toggleTheme())}
              title={
                theme === "light"
                  ? "Включить темную тему"
                  : "Включить светлую тему"
              }
            >
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
              <span>Тема</span>
            </button>

            <button
              className="action-btn logout"
              onClick={handleLogout}
              title="Выйти"
            >
              <LogOut size={16} />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}
    </>
  );
};
export default Sidebar;
