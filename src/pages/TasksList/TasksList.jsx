import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  LayoutGrid, 
  List as ListIcon, 
  X,
  PlusCircle
} from 'lucide-react';
import { TaskItem } from '../../components/TaskItem/TaskItem';
import { Modal } from '../../components/UI/Modal';
import { 
  setFilter, 
  clearFilters, 
  setViewMode, 
  setSorting 
} from '../../store/slices/uiSlice';
import { addTask } from '../../store/slices/tasksSlice';
import { exportTasksToCSV } from '../../utils/exportUtils';
import { isOverdue } from '../../utils/dateUtils';
import './TasksList.css';

export const TasksList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Средства выбора состояний
  const tasks = useSelector((state) => state.tasks.tasks);
  const projects = useSelector((state) => state.tasks.projects);
  const users = useSelector((state) => state.auth.users);
  const currentUser = useSelector((state) => state.auth.currentUser);
  
  const theme = useSelector((state) => state.ui.theme);
  const viewMode = useSelector((state) => state.ui.viewMode);
  const filters = useSelector((state) => state.ui.filters);
  const sortBy = useSelector((state) => state.ui.sortBy);
  const sortOrder = useSelector((state) => state.ui.sortOrder);

  // Локальное состояние для создания модального задания
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newProject, setNewProject] = useState(projects[0]?.name || '');
  const [newAssignee, setNewAssignee] = useState('');
  const [newCoAssignees, setNewCoAssignees] = useState([]);
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueDate, setNewDueDate] = useState('');
  const [newTagsString, setNewTagsString] = useState('');

  // Права доступа
  const canCreateTask = currentUser?.role !== 'guest';

  // Сопоставление пользователей для отображения
  const usersMap = React.useMemo(() => {
    return users.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {});
  }, [users]);

  // Фильтрация задач на основе выбранных фильтров
  const filteredTasks = React.useMemo(() => {
    return tasks.filter(task => {
      // 1. Поиск по тексту
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchLower);
        const matchesDesc = task.description.toLowerCase().includes(searchLower);
        const matchesId = task.id.toLowerCase().includes(searchLower);
        if (!matchesTitle && !matchesDesc && !matchesId) return false;
      }

      // 2. проект
      if (filters.project && task.project !== filters.project) return false;

      // 3. статус
      if (filters.status && task.status !== filters.status) return false;

      // 4. Приоритет
      if (filters.priority && task.priority !== filters.priority) return false;

      // 5. Исполнитель
      if (filters.assigneeId && task.assigneeId !== filters.assigneeId) return false;

      // 6. Фильтр дедлайна
      if (filters.dateFilter !== 'all') {
        const todayStr = new Date().toISOString().split('T')[0];
        
        if (filters.dateFilter === 'overdue') {
          if (!isOverdue(task.dueDate, task.status)) return false;
        } else if (filters.dateFilter === 'today') {
          if (task.dueDate !== todayStr) return false;
        } else if (filters.dateFilter === 'week') {
          if (!task.dueDate) return false;
          const taskDate = new Date(task.dueDate);
          const nextWeek = new Date();
          nextWeek.setDate(nextWeek.getDate() + 7);
          const today = new Date();
          today.setHours(0,0,0,0);
          if (taskDate < today || taskDate > nextWeek) return false;
        }
      }

      return true;
    });
  }, [tasks, filters]);

  // Сортировка задач на основе выбранных критериев
  const sortedTasks = React.useMemo(() => {
    const sorted = [...filteredTasks];
    sorted.sort((a, b) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';

      if (sortBy === 'dueDate') {
        // Если у задачи нет дедлайна, она считается "позже" других задач
        if (!valA) return 1;
        if (!valB) return -1;
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredTasks, sortBy, sortOrder]);

  const handleFilterChange = (key, value) => {
    dispatch(setFilter({ key, value }));
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  const handleExportCSV = () => {
    exportTasksToCSV(sortedTasks, usersMap);
  };

  // Создание новой задачи
  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const tags = newTagsString
      ? newTagsString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
      : [];

    const taskPayload = {
      title: newTitle,
      description: newDesc,
      project: newProject,
      status: 'todo',
      priority: newPriority,
      assigneeId: newAssignee || null,
      coAssignees: newCoAssignees,
      dueDate: newDueDate || null,
      tags
    };

    dispatch(addTask({ task: taskPayload, currentUser }));

    // Сброс формы и закрытие модального окна
    setNewTitle('');
    setNewDesc('');
    setNewAssignee('');
    setNewCoAssignees([]);
    setNewPriority('medium');
    setNewDueDate('');
    setNewTagsString('');
    setIsModalOpen(false);
  };

  const handleCoAssigneeToggle = (userId) => {
    if (newCoAssignees.includes(userId)) {
      setNewCoAssignees(newCoAssignees.filter(id => id !== userId));
    } else {
      setNewCoAssignees([...newCoAssignees, userId]);
    }
  };

  // Конфигурация столбцов Kanban
  const columns = [
    { id: 'todo', title: 'К выполнению', count: sortedTasks.filter(t => t.status === 'todo').length },
    { id: 'progress', title: 'В работе', count: sortedTasks.filter(t => t.status === 'progress').length },
    { id: 'review', title: 'На проверке', count: sortedTasks.filter(t => t.status === 'review').length },
    { id: 'done', title: 'Завершена', count: sortedTasks.filter(t => t.status === 'done').length },
    { id: 'deferred', title: 'Отложена', count: sortedTasks.filter(t => t.status === 'deferred').length }
  ];

  return (
    <div className="tasks-list-page">
      <div className="tasks-header">
        <div>
          <h1 className="page-title">Задачи</h1>
          <p className="page-subtitle">Просмотр, создание и фильтрация задач</p>
        </div>

        <div className="tasks-header-actions">
          <button
            className="btn btn-secondary"
            onClick={handleExportCSV}
            title="Экспортировать текущий список задач в CSV"
          >
            <Download size={16} />
            Экспорт CSV
          </button>

          {canCreateTask && (
            <button
              className="btn btn-primary"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={16} />
              Создать задачу
            </button>
          )}
        </div>
      </div>

      {/* Фильтры и строка поиска */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Поиск по названию, описанию или ID..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
          />
          {filters.search && (
            <button
              className="search-clear-btn"
              onClick={() => handleFilterChange("search", "")}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filters-grid">
          <select
            className="form-select select-sm"
            value={filters.project}
            onChange={(e) => handleFilterChange("project", e.target.value)}
          >
            <option value="">Все проекты</option>
            {projects.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>

          {viewMode === "list" && (
            <select
              className="form-select select-sm"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">Все статусы</option>
              <option value="todo">К выполнению</option>
              <option value="progress">В работе</option>
              <option value="review">На проверке</option>
              <option value="done">Завершена</option>
              <option value="deferred">Отложена</option>
            </select>
          )}

          <select
            className="form-select select-sm"
            value={filters.priority}
            onChange={(e) => handleFilterChange("priority", e.target.value)}
          >
            <option value="">Все приоритеты</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>

          <select
            className="form-select select-sm"
            value={filters.assigneeId}
            onChange={(e) => handleFilterChange("assigneeId", e.target.value)}
          >
            <option value="">Все исполнители</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          <select
            className="form-select select-sm"
            value={filters.dateFilter}
            onChange={(e) => handleFilterChange("dateFilter", e.target.value)}
          >
            <option value="all">Любой срок</option>
            <option value="overdue">Просроченные</option>
            <option value="today">На сегодня</option>
            <option value="week">На неделю</option>
          </select>
        </div>

        <div className="filters-bottom-row">
          <div className="sort-controls">
            <span className="sort-label">Сортировка:</span>
            <select
              className="form-select select-xs"
              value={sortBy}
              onChange={(e) => dispatch(setSorting({ sortBy: e.target.value }))}
            >
              <option value="createdAt">Дата создания</option>
              <option value="updatedAt">Дата обновления</option>
              <option value="dueDate">Срок выполнения</option>
            </select>
            <select
              className="form-select select-xs"
              value={sortOrder}
              onChange={(e) =>
                dispatch(setSorting({ sortOrder: e.target.value }))
              }
            >
              <option value="desc">По убыванию</option>
              <option value="asc">По возрастанию</option>
            </select>
          </div>

          <div className="view-toggle-controls">
            <button
              className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => dispatch(setViewMode("list"))}
              title="Список"
            >
              <ListIcon size={14} />
            </button>
            <button
              className={`toggle-btn ${viewMode === "kanban" ? "active" : ""}`}
              onClick={() => dispatch(setViewMode("kanban"))}
              title="Kanban доска"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>

        {Object.values(filters).some((val) => val !== "" && val !== "all") && (
          <div className="active-filters-row">
            <button className="clear-filters-btn" onClick={handleClearFilters}>
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>

      {/* Основные виды */}
      {viewMode === "list" ? (
        /* просмотр списка */
        <div className="list-view-container">
          {sortedTasks.length === 0 ? (
            <div className="empty-state">
              <span>Задачи не найдены</span>
            </div>
          ) : (
            <div className="list-view-grid">
              {sortedTasks.map((task) => (
                <TaskItem key={task.id} task={task} usersMap={usersMap} />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ПРОСМОТР ДОСКИ КАНБАН */
        <div className="kanban-board-container">
          <div className="kanban-columns">
            {columns.map((col) => {
              const colTasks = sortedTasks.filter((t) => t.status === col.id);
              return (
                <div key={col.id} className="kanban-column">
                  <div className="kanban-column-header">
                    <span className="kanban-column-title">{col.title}</span>
                    <span className="kanban-column-count">{col.count}</span>
                  </div>

                  <div className="kanban-column-body">
                    {colTasks.length === 0 ? (
                      <div className="kanban-column-empty">
                        <span>Нет задач</span>
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          usersMap={usersMap}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Модальное окно создания задачи */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Создать новую задачу"
      >
        <form onSubmit={handleCreateTask} className="create-task-form">
          <div className="form-group">
            <label className="form-label">Название задачи *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="Например: Сверстать мобильный хедер"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Описание</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Подробное техническое задание..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Проект *</label>
              <select
                className="form-select"
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Приоритет</label>
              <select
                className="form-select"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Исполнитель</label>
              <select
                className="form-select"
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
              >
                <option value="">Не назначен</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Дедлайн (Срок)</label>
              <input
                type="date"
                className="form-input"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Соисполнители</label>
            <div className="co-assignees-selector">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className={`co-assignee-tag ${newCoAssignees.includes(u.id) ? "active" : ""}`}
                  onClick={() => handleCoAssigneeToggle(u.id)}
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Теги (через запятую)</label>
            <input
              type="text"
              className="form-input"
              placeholder="UI, Релиз, Баг"
              value={newTagsString}
              onChange={(e) => setNewTagsString(e.target.value)}
            />
          </div>

          <div className="modal-actions-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              Создать
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default TasksList;
