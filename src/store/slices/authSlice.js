import { createSlice } from '@reduxjs/toolkit';
import { MOCK_USERS } from '../../utils/mockData';

// Загрузка списка пользователей (постоянная имитационная база данных учетных записей)
const loadSavedUsersList = () => {
  try {
    const saved = localStorage.getItem('tm_users_list');
    return saved ? JSON.parse(saved) : MOCK_USERS;
  } catch (e) {
    return MOCK_USERS;
  }
};

const savedUsers = loadSavedUsersList();

// Попытка загрузить начального пользователя из localStorage
const loadSavedUser = (usersList) => {
  try {
    const saved = localStorage.getItem('tm_current_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Проверка, существует ли пользователь в списке пользователей
      const updatedUser = usersList.find(u => u.id === parsed.id);
      if (updatedUser) return updatedUser;
    }
    return usersList[1]; // Возвращаем пользователя с индексом 1 по умолчанию (например, "Марьям Аблахатова")
  } catch (e) {
    return usersList[1];
  }
};

const initialState = {
  currentUser: loadSavedUser(savedUsers),
  users: savedUsers,
  error: null,
  registrationError: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Демонстрационный быстрый вход в систему (просто нажмите на профиль)
    login: (state, action) => {
      const user = state.users.find(u => u.id === action.payload);
      if (user) {
        state.currentUser = user;
        state.error = null;
        localStorage.setItem('tm_current_user', JSON.stringify(user));
      }
    },
    // Стандартная аутентификация по учетным данным
    loginWithCredentials: (state, action) => {
      const { username, password } = action.payload;
      const user = state.users.find(
        u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
      );
      if (user) {
        state.currentUser = user;
        state.error = null;
        localStorage.setItem('tm_current_user', JSON.stringify(user));
      } else {
        state.error = 'Неверное имя пользователя или пароль';
      }
    },
    // Регистрация нового пользователя
    registerUser: (state, action) => {
      const { name, username, email, password, role } = action.payload;
      
      const usernameExists = state.users.some(
        u => u.username.toLowerCase() === username.toLowerCase()
      );
      
      if (usernameExists) {
        state.registrationError = 'Пользователь с таким логином уже существует';
        return;
      }

      // Генерация аватара на основе имени пользователя
      const words = name.trim().split(' ');
      let avatar = '';
      if (words.length > 0) {
        avatar += words[0][0]?.toUpperCase() || '';
        if (words.length > 1) {
          avatar += words[1][0]?.toUpperCase() || '';
        } else {
          avatar += words[0][1]?.toUpperCase() || '';
        }
      }
      avatar = avatar || '??';

      // Генерация следующего числового ID
      const numericIds = state.users
        .map(u => parseInt(u.id))
        .filter(id => !isNaN(id));
      const nextId = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 101;

      const newUser = {
        id: String(nextId),
        username,
        name,
        role,
        email,
        avatar,
        password
      };

      state.users.push(newUser);
      state.currentUser = newUser;
      state.registrationError = null;

      localStorage.setItem('tm_users_list', JSON.stringify(state.users));
      localStorage.setItem('tm_current_user', JSON.stringify(newUser));
    },
    logout: (state) => {
      state.currentUser = null;
      state.error = null;
      state.registrationError = null;
      localStorage.removeItem('tm_current_user');
    },
    updateUserRole: (state, action) => {
      const { userId, role } = action.payload;
      const user = state.users.find(u => u.id === userId);
      if (user) {
        user.role = role;
        localStorage.setItem('tm_users_list', JSON.stringify(state.users));
        if (state.currentUser && state.currentUser.id === userId) {
          state.currentUser.role = role;
          localStorage.setItem('tm_current_user', JSON.stringify(state.currentUser));
        }
      }
    },
    clearAuthErrors: (state) => {
      state.error = null;
      state.registrationError = null;
    }
  }
});

export const { 
  login, 
  loginWithCredentials, 
  registerUser, 
  logout, 
  updateUserRole,
  clearAuthErrors
} = authSlice.actions;

export default authSlice.reducer;
