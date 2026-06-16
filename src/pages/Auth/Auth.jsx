import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  User, 
  Settings, 
  CheckCircle, 
  Eye, 
  Lock, 
  Mail, 
  UserPlus, 
  KeyRound,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  login, 
  loginWithCredentials, 
  registerUser, 
  clearAuthErrors 
} from '../../store/slices/authSlice';
import './Auth.css';

export const Auth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const users = useSelector((state) => state.auth.users);
  const error = useSelector((state) => state.auth.error);
  const registrationError = useSelector(
    (state) => state.auth.registrationError,
  );
  const currentUser = useSelector((state) => state.auth.currentUser);

  // Вкладки аутентификации: 'вход' | 'регистрация'
  const [activeTab, setActiveTab] = useState("login");
  const [showDemoLogin, setShowDemoLogin] = useState(false);

  // Состояния формы
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("developer"); // роль по умолчанию

  useEffect(() => {
    // Устранение ошибок при переключении вкладок.
    dispatch(clearAuthErrors());
  }, [activeTab, dispatch]);

  useEffect(() => {
    // В случае успешного входа в систему, вас перенаправит на главную страницу.
    if (currentUser) {
      navigate("/");
    }
  }, [currentUser, navigate]);

  const handleDemoLogin = (userId) => {
    dispatch(login(userId));
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword) return;
    dispatch(
      loginWithCredentials({
        username: loginUsername.trim(),
        password: loginPassword,
      }),
    );
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (
      !regName.trim() ||
      !regUsername.trim() ||
      !regEmail.trim() ||
      !regPassword
    )
      return;
    dispatch(
      registerUser({
        name: regName.trim(),
        username: regUsername.trim().toLowerCase(),
        email: regEmail.trim(),
        password: regPassword,
        role: regRole,
      }),
    );
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <Shield size={16} />;
      case "manager":
        return <Settings size={16} />;
      case "developer":
        return <CheckCircle size={16} />;
      case "qa":
        return <CheckCircle size={16} />;
      case "guest":
        return <Eye size={16} />;
      default:
        return <User size={16} />;
    }
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: "Администратор",
      manager: "Менеджер проектов",
      developer: "Разработчик",
      qa: "Тестировщик (QA)",
      guest: "Наблюдатель (Гость)",
    };
    return roles[role] || role;
  };

  // Фильтрация демонстрационных пользователей (исходные тестовые пользователи по умолчанию)
  // Список пользователей демо-версии:
  const demoUsers = users.filter((u) =>
    ["1", "2", "3", "4", "5"].includes(u.id),
  );

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="logo-icon"></span>
            <h1>TaskCore</h1>
          </div>
          <p className="auth-subtitle">
            Управление задачами команды разработки
          </p>
        </div>

        <div className="auth-card">
          {/* Вкладки форм */}
          <div className="auth-tabs">
            <button
              className={`auth-tab ${activeTab === "login" ? "active" : ""}`}
              onClick={() => setActiveTab("login")}
            >
              Вход
            </button>
            <button
              className={`auth-tab ${activeTab === "register" ? "active" : ""}`}
              onClick={() => setActiveTab("register")}
            >
              Регистрация
            </button>
          </div>

          {activeTab === "login" ? (
            /* ФОРМА ВХОДА*/
            <form onSubmit={handleLoginSubmit} className="auth-form">
              {error && <div className="auth-error-msg">{error}</div>}

              <div className="form-group">
                <label className="form-label">Имя пользователя (Логин)</label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Введите логин (напр. bob)"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Пароль</label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    required
                    placeholder="Введите пароль (для демо-аккаунтов: 123)"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn">
                Войти в систему
              </button>
            </form>
          ) : (
            /* РЕГИСТРАЦИОННАЯ ФОРМА */
            <form onSubmit={handleRegisterSubmit} className="auth-form">
              {registrationError && (
                <div className="auth-error-msg">{registrationError}</div>
              )}

              <div className="form-group">
                <label className="form-label">Полное имя (ФИО)</label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Иван Иванов"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Имя пользователя (Логин)</label>
                <div className="input-with-icon">
                  <UserPlus size={16} className="input-icon" />
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="ivan123"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Электронная почта (Email)</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    type="email"
                    className="form-input"
                    required
                    placeholder="ivan@devteam.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Пароль</label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    required
                    placeholder="Минимум 3 символа"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Роль в команде</label>
                <select
                  className="form-select"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                >
                  <option value="manager">Менеджер проектов</option>
                  <option value="developer">Разработчик</option>
                  <option value="qa">Тестировщик</option>
                  <option value="guest">Наблюдатель (Только чтение)</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn">
                Зарегистрироваться
              </button>
            </form>
          )}

          {/* Быстрая демонстрация раздела авторизации */}
          <div className="demo-accounts-accordion">
            <button
              type="button"
              className="demo-accordion-header"
              onClick={() => setShowDemoLogin(!showDemoLogin)}
            >
              <KeyRound size={14} />
              <span>Войти через демонстрационный профиль</span>
              {showDemoLogin ? (
                <ChevronUp size={14} />
              ) : (
                <ChevronDown size={14} />
              )}
            </button>

            {showDemoLogin && (
              <div className="demo-accounts-body">
                <p className="demo-accounts-tip">
                  Кликните по аккаунту для мгновенного демо-входа с
                  предзаполненными правами:
                </p>
                <div className="demo-users-list">
                  {demoUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className="demo-user-mini-card"
                      onClick={() => handleDemoLogin(user.id)}
                    >
                      <div className="demo-mini-avatar">{user.avatar}</div>
                      <div className="demo-mini-details">
                        <span className="demo-mini-name">{user.name}</span>
                        <span className="demo-mini-role">
                          {getRoleIcon(user.role)} {getRoleLabel(user.role)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="auth-footer">
          <span>TaskCore v1.0.0 &middot; Minimalist Team Task Manager</span>
        </div>
      </div>
    </div>
  );
};
export default Auth;
