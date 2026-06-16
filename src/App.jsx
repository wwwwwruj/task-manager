import React, { useEffect } from 'react';
import { Provider, useSelector } from 'react-redux';
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate 
} from 'react-router-dom';
import store from './store';

// Страницы
import Auth from './pages/Auth/Auth';
import Dashboard from './pages/Dashboard/Dashboard';
import TasksList from './pages/TasksList/TasksList';
import TaskCard from './pages/TaskCard/TaskCard';

// Компоненты
import Sidebar from './components/Layout/Sidebar';

// Обертка для приложения, чтобы управлять темой и макетом
const MainApp = () => {
  const currentUser = useSelector((state) => state.auth.currentUser);
  const theme = useSelector((state) => state.ui.theme);

  // Синхронизация темы с атрибутом HTML
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Обертка для защищенных маршрутов
  const ProtectedRoute = ({ children }) => {
    if (!currentUser) {
      return <Navigate to="/auth" replace />;
    }
    return children;
  };

  return (
    <Routes>
      {/* Аутентичный маршрут */}
      <Route path="/auth" element={
        currentUser ? <Navigate to="/" replace /> : <Auth />
      } />

      {/* Основные маршруты, защищенные приложением */}
      <Route path="/*" element={
        <ProtectedRoute>
          <div className="app-container">
            <Sidebar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/tasks" element={<TasksList />} />
                <Route path="/tasks/:id" element={<TaskCard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </ProtectedRoute>
      } />
    </Routes>
  );
};

export const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <MainApp />
      </BrowserRouter>
    </Provider>
  );
};

export default App;
