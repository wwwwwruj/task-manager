import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Activity,
  Bell,
  Check
} from 'lucide-react';
import { 
  markNotificationRead, 
  markAllNotificationsRead 
} from '../../store/slices/tasksSlice';
import { isOverdue, formatDateTime } from '../../utils/dateUtils';
import './Dashboard.css';

export const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const tasks = useSelector((state) => state.tasks.tasks);
  const projects = useSelector((state) => state.tasks.projects);
  const notifications = useSelector((state) => state.tasks.notifications);
  const users = useSelector((state) => state.auth.users);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const theme = useSelector((state) => state.ui.theme);

  const usersMap = React.useMemo(() => {
    return users.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {});
  }, [users]);

  // Константы даты
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Расчеты ключевых показателей эффективности
  const totalTasks = tasks.length;
  const activeTasks = tasks.filter(t => t.status !== 'done' && t.status !== 'deferred').length;
  
  const tasksDueToday = tasks.filter(t => t.dueDate === todayStr && t.status !== 'done').length;
  
  const overdueTasks = tasks.filter(t => isOverdue(t.dueDate, t.status)).length;
  
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  // 2. Диаграмма 1: Данные о ходе реализации проекта
  // Строим структуру гистограммы: { project: 'Apollo', 'К выполнению': 2, 'В работе': 1, ... }
  const projectChartData = React.useMemo(() => {
    const statusKeys = {
      todo: 'К выполнению',
      progress: 'В работе',
      review: 'На проверке',
      done: 'Завершена',
      deferred: 'Отложена'
    };

    return projects.map(proj => {
      const dataItem = { name: proj.name };
      // Инициализировать все статусы значением 0.
      Object.values(statusKeys).forEach(val => {
        dataItem[val] = 0;
      });

      // Фильтрация задач для этого проекта
      const projTasks = tasks.filter(t => t.project === proj.name);
      projTasks.forEach(task => {
        const label = statusKeys[task.status] || task.status;
        dataItem[label] = (dataItem[label] || 0) + 1;
      });

      return dataItem;
    });
  }, [tasks, projects]);

  // 3. Диаграмма 2: Данные о рабочей нагрузке команды
// Создание данных, показывающих количество задач на пользователя: { name: 'Charlie', tasks: 3 }
  const teamWorkloadData = React.useMemo(() => {
    return users.map(u => {
      const userTasksCount = tasks.filter(t => t.assigneeId === u.id && t.status !== 'done' && t.status !== 'deferred').length;
      return {
        name: u.name.split(' ')[0], // Только имя
        'Активные задачи': userTasksCount
      };
    });
  }, [tasks, users]);

  // Оформление диаграммы (цвета из переменных)
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#223047' : '#e5e7eb';
  const labelColor = isDark ? '#9ca3af' : '#4b5563';

  const statusColors = {
    'К выполнению': isDark ? '#71717a' : '#4b5563',
    'В работе': '#3b82f6',
    'На проверке': '#eab308',
    'Завершена': '#22c55e',
    'Отложена': '#a855f7'
  };

  const handleNotificationClick = (n) => {
    dispatch(markNotificationRead(n.id));
    navigate(`/tasks/${n.taskId}`);
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Панель управления</h1>
          <p className="page-subtitle">Сводка по проекту и загрузка команды</p>
        </div>
      </div>

      {/* Сетка KPI*/}
      <div className="kpis-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Активные задачи</span>
            <div className="kpi-icon-bg info"><Activity size={18} /></div>
          </div>
          <div className="kpi-value">{activeTasks}</div>
          <div className="kpi-desc">Всего в работе у команды: {totalTasks}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">На сегодня</span>
            <div className="kpi-icon-bg warning"><Clock size={18} /></div>
          </div>
          <div className="kpi-value">{tasksDueToday}</div>
          <div className="kpi-desc">Задачи с дедлайном сегодня</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Просрочено</span>
            <div className="kpi-icon-bg danger"><AlertTriangle size={18} /></div>
          </div>
          <div className={`kpi-value ${overdueTasks > 0 ? 'overdue-alert' : ''}`}>{overdueTasks}</div>
          <div className="kpi-desc">Требуют немедленного внимания</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Процент выполнения</span>
            <div className="kpi-icon-bg success"><CheckCircle2 size={18} /></div>
          </div>
          <div className="kpi-value">{completionRate}%</div>
          <div className="kpi-progress-bar-container">
            <div 
              className="kpi-progress-bar" 
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Основная строка контента */}
      <div className="dashboard-row">
        {/* Левая колонка: Диаграммы */}
        <div className="dashboard-charts-column">
          {/* Диаграмма 1: Ход выполнения проекта */}
          <div className="chart-card">
            <h3 className="chart-title">Прогресс по проектам</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={260}>
                <RechartsBarChart
                  data={projectChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" stroke={labelColor} fontSize={12} tickLine={false} />
                  <YAxis stroke={labelColor} fontSize={12} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDark ? '#121215' : '#ffffff', 
                      borderColor: isDark ? '#26262b' : '#e5e7eb',
                      color: isDark ? '#f4f4f5' : '#111827'
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="К выполнению" stackId="a" fill={statusColors['К выполнению']} />
                  <Bar dataKey="В работе" stackId="a" fill={statusColors['В работе']} />
                  <Bar dataKey="На проверке" stackId="a" fill={statusColors['На проверке']} />
                  <Bar dataKey="Завершена" stackId="a" fill={statusColors['Завершена']} />
                  <Bar dataKey="Отложена" stackId="a" fill={statusColors['Отложена']} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Диаграмма 2: Рабочая нагрузка */}
          <div className="chart-card">
            <h3 className="chart-title">Загрузка команды (активные задачи)</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={240}>
                <RechartsBarChart
                  data={teamWorkloadData}
                  layout="vertical"
                  margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" stroke={labelColor} fontSize={12} tickLine={false} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" stroke={labelColor} fontSize={12} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDark ? '#121215' : '#ffffff', 
                      borderColor: isDark ? '#26262b' : '#e5e7eb',
                      color: isDark ? '#f4f4f5' : '#111827'
                    }}
                  />
                  <Bar dataKey="Активные задачи" fill={isDark ? '#e4e4e7' : '#111827'} radius={[0, 4, 4, 0]} barSize={16} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Правая колонка: Лента и Уведомления */}
        <div className="dashboard-feed-column">
          <div className="feed-card">
            <div className="feed-header">
              <div className="feed-header-title">
                <Bell size={16} />
                <h3>Уведомления</h3>
              </div>
              {notifications.some(n => !n.read) && (
                <button 
                  className="btn-link-action"
                  onClick={() => dispatch(markAllNotificationsRead())}
                >
                  <Check size={14} />
                  Прочитать все
                </button>
              )}
            </div>

            <div className="notifications-list">
              {notifications.length === 0 ? (
                <div className="feed-empty">
                  <span>Нет новых уведомлений</span>
                </div>
              ) : (
                notifications.map((n) => {
                  const notifier = usersMap[n.userId];
                  return (
                    <div 
                      key={n.id} 
                      className={`notification-item ${n.read ? 'read' : ''}`}
                      onClick={() => handleNotificationClick(n)}
                    >
                      <div className="notification-avatar">
                        {notifier?.avatar || '?'}
                      </div>
                      <div className="notification-body">
                        <p className="notification-text">
                          <strong>{n.userName}</strong> {n.action}
                        </p>
                        <span className="notification-task-title">
                          Задача: {n.taskTitle}
                        </span>
                        <span className="notification-time">
                          {formatDateTime(n.createdAt)}
                        </span>
                      </div>
                      {!n.read && <span className="notification-unread-dot"></span>}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
