import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_TASKS, MOCK_PROJECTS, INITIAL_NOTIFICATIONS } from '../../utils/mockData';

const loadSavedData = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      // Проверяем на наличие старых английских имен в сохраненных данных
      const isOutdated = saved.includes("Alice Smith") || saved.includes("Bob Jones");
      if (!isOutdated) {
        return JSON.parse(saved);
      }
    }
    localStorage.removeItem(key);
    return fallback;
  } catch (e) {
    return fallback;
  }
};

const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {}
};

const initialState = {
  tasks: loadSavedData('tm_tasks', INITIAL_TASKS),
  projects: MOCK_PROJECTS,
  notifications: loadSavedData('tm_notifications', INITIAL_NOTIFICATIONS)
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask: (state, action) => {
      const { task, currentUser } = action.payload;
      
      // Генерация уникального ID задачи
      const numericIds = state.tasks
        .map(t => parseInt(t.id.replace('TSK-', '')))
        .filter(id => !isNaN(id));
      const nextIdNum = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 101;
      const newId = `TSK-${nextIdNum}`;

      const timestamp = new Date().toISOString();
      const newTask = {
        ...task,
        id: newId,
        createdAt: timestamp.split('T')[0],
        updatedAt: timestamp.split('T')[0],
        checklists: task.checklists || [],
        comments: [],
        attachments: task.attachments || [],
        history: [
          {
            id: `h_${Date.now()}_1`,
            userId: currentUser.id,
            userName: currentUser.name,
            action: 'Создал(а) задачу',
            timestamp
          }
        ]
      };

      state.tasks.unshift(newTask);
      saveToLocalStorage('tm_tasks', state.tasks);

      // Создание уведомления для назначенного исполнителя, если он не является создателем
      if (task.assigneeId && task.assigneeId !== currentUser.id) {
        state.notifications.unshift({
          id: `n_${Date.now()}`,
          taskId: newId,
          taskTitle: task.title,
          userId: currentUser.id,
          userName: currentUser.name,
          action: 'назначил(а) вас исполнителем задачи',
          createdAt: timestamp,
          read: false
        });
        saveToLocalStorage('tm_notifications', state.notifications);
      }
    },

    updateTask: (state, action) => {
      const { taskId, updates, currentUser } = action.payload;
      const taskIndex = state.tasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return;

      const task = state.tasks[taskIndex];
      const timestamp = new Date().toISOString();
      const historyEntries = [];

      // Обнаруживать изменение статуса
      if (updates.status && updates.status !== task.status) {
        const statusNames = {
          todo: "К выполнению",
          progress: "В работе",
          review: "На проверке",
          done: "Завершена",
          deferred: "Отложена",
        };
        historyEntries.push({
          id: `h_${Date.now()}_status`,
          userId: currentUser.id,
          userName: currentUser.name,
          action: `изменил(а) статус на "${statusNames[updates.status]}"`,
          timestamp,
        });

        // Уведомить создателя или правопреемников
        const notifyTargets = [
          task.creatorId,
          task.assigneeId,
          ...task.coAssignees,
        ].filter((uid) => uid && uid !== currentUser.id);

        notifyTargets.forEach((uid) => {
          state.notifications.unshift({
            id: `n_${Date.now()}_status_${uid}`,
            taskId: task.id,
            taskTitle: task.title,
            userId: currentUser.id,
            userName: currentUser.name,
            action: `изменил(а) статус на "${statusNames[updates.status]}"`,
            createdAt: timestamp,
            read: false,
          });
        });
      }

      // Обнаруживать изменение исполнителя
      if (updates.assigneeId && updates.assigneeId !== task.assigneeId) {
        historyEntries.push({
          id: `h_${Date.now()}_assignee`,
          userId: currentUser.id,
          userName: currentUser.name,
          action: "изменил(а) исполнителя",
          timestamp,
        });

        if (updates.assigneeId !== currentUser.id) {
          state.notifications.unshift({
            id: `n_${Date.now()}_assignee`,
            taskId: task.id,
            taskTitle: task.title,
            userId: currentUser.id,
            userName: currentUser.name,
            action: "назначил(а) вас исполнителем задачи",
            createdAt: timestamp,
            read: false,
          });
        }
      }

      // Обнаруживать изменения в соисполнителях
      state.tasks[taskIndex] = {
        ...task,
        ...updates,
        updatedAt: timestamp.split("T")[0],
        history: [...(task.history || []), ...historyEntries],
      };

      saveToLocalStorage("tm_tasks", state.tasks);
      saveToLocalStorage("tm_notifications", state.notifications);
    },

    deleteTask: (state, action) => {
      const taskId = action.payload;
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      saveToLocalStorage('tm_tasks', state.tasks);
    },

    // Редукторы контрольного списка
    toggleChecklistItem: (state, action) => {
      const { taskId, itemId, currentUser } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      const item = task.checklists.find(i => i.id === itemId);
      if (!item) return;

      item.completed = !item.completed;
      task.updatedAt = new Date().toISOString().split('T')[0];

      // Добавить в историю
      task.history.push({
        id: `h_${Date.now()}_chk`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: `${item.completed ? 'выполнил(а)' : 'отменил(а) выполнение'} пункта чек-листа: "${item.text}"`,
        timestamp: new Date().toISOString()
      });

      saveToLocalStorage('tm_tasks', state.tasks);
    },

    addChecklistItem: (state, action) => {
      const { taskId, text, currentUser } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      const newItem = {
        id: `c_${Date.now()}`,
        text,
        completed: false
      };

      task.checklists.push(newItem);
      task.updatedAt = new Date().toISOString().split('T')[0];

      // Добавить в историю
      task.history.push({
        id: `h_${Date.now()}_chka`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: `добавил(а) пункт чек-листа: "${text}"`,
        timestamp: new Date().toISOString()
      });

      saveToLocalStorage('tm_tasks', state.tasks);
    },

    deleteChecklistItem: (state, action) => {
      const { taskId, itemId, currentUser } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      const item = task.checklists.find(i => i.id === itemId);
      const text = item ? item.text : '';

      task.checklists = task.checklists.filter(i => i.id !== itemId);
      task.updatedAt = new Date().toISOString().split('T')[0];

      if (text) {
        task.history.push({
          id: `h_${Date.now()}_chkd`,
          userId: currentUser.id,
          userName: currentUser.name,
          action: `удалил(а) пункт чек-листа: "${text}"`,
          timestamp: new Date().toISOString()
        });
      }

      saveToLocalStorage('tm_tasks', state.tasks);
    },

    // Редукторы комментариев
    addComment: (state, action) => {
      const { taskId, text, currentUser } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      const timestamp = new Date().toISOString();
      const newComment = {
        id: `cm_${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        text,
        createdAt: timestamp
      };

      task.comments.push(newComment);
      task.updatedAt = timestamp.split('T')[0];

      // Добавить в историю
      task.history.push({
        id: `h_${Date.now()}_comm`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: `добавил(а) комментарий`,
        timestamp
      });

      saveToLocalStorage('tm_tasks', state.tasks);

      // Обработка упоминаний в комментариях для уведомлений
      const mentionedUsernames = (text.match(/@\w+/g) || []).map(m => m.substring(1));
      
      const notifyTargets = new Set();
      
      // если кто-то будет упомянут
      mentionedUsernames.forEach(username => {
        // Найти идентификатор пользователя по имени пользователя
        // Для простоты поиска пользователя в общем состоянии. В React мы можем искать.
        // В реальном приложении мы бы использовали глобальный список пользователей из состояния authSlice.
        // Для демонстрации мы будем использовать фиктивный список пользователей.
      });

      // Уведомления для создателя и исполнителя задачи, если они не являются текущим пользователем
      if (task.creatorId && task.creatorId !== currentUser.id) notifyTargets.add(task.creatorId);
      if (task.assigneeId && task.assigneeId !== currentUser.id) notifyTargets.add(task.assigneeId);
      task.coAssignees.forEach(uid => {
        if (uid !== currentUser.id) notifyTargets.add(uid);
      });

      notifyTargets.forEach(uid => {
        state.notifications.unshift({
          id: `n_${Date.now()}_comm_${uid}`,
          taskId: task.id,
          taskTitle: task.title,
          userId: currentUser.id,
          userName: currentUser.name,
          action: `оставил(а) комментарий в вашей задаче`,
          createdAt: timestamp,
          read: false
        });
      });

      saveToLocalStorage('tm_notifications', state.notifications);
    },

    // Редуктор для отметки уведомления как прочитанного
    markNotificationRead: (state, action) => {
      const notificationId = action.payload;
      const notification = state.notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.read = true;
        saveToLocalStorage('tm_notifications', state.notifications);
      }
    },

    markAllNotificationsRead: (state) => {
      state.notifications.forEach(n => { n.read = true; });
      saveToLocalStorage('tm_notifications', state.notifications);
    },

    // Редукторы вложений
    addAttachment: (state, action) => {
      const { taskId, fileName, fileSize, fileType, currentUser } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      task.attachments.push({
        id: `att_${Date.now()}`,
        name: fileName,
        size: fileSize,
        type: fileType
      });

      task.history.push({
        id: `h_${Date.now()}_att`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: `прикрепил(а) файл: "${fileName}"`,
        timestamp: new Date().toISOString()
      });

      saveToLocalStorage('tm_tasks', state.tasks);
    },

    deleteAttachment: (state, action) => {
      const { taskId, attachmentId, currentUser } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      const att = task.attachments.find(a => a.id === attachmentId);
      const fileName = att ? att.name : '';

      task.attachments = task.attachments.filter(a => a.id !== attachmentId);

      if (fileName) {
        task.history.push({
          id: `h_${Date.now()}_attd`,
          userId: currentUser.id,
          userName: currentUser.name,
          action: `удалил(а) файл: "${fileName}"`,
          timestamp: new Date().toISOString()
        });
      }

      saveToLocalStorage('tm_tasks', state.tasks);
    }
  }
});

export const {
  addTask,
  updateTask,
  deleteTask,
  toggleChecklistItem,
  addChecklistItem,
  deleteChecklistItem,
  addComment,
  markNotificationRead,
  markAllNotificationsRead,
  addAttachment,
  deleteAttachment
} = tasksSlice.actions;

export default tasksSlice.reducer;
