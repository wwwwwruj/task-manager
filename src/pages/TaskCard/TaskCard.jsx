import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  ArrowLeft, 
  Trash2, 
  Plus, 
  CheckSquare, 
  MessageSquare, 
  History, 
  Paperclip,
  Calendar,
  User,
  Tag,
  AlertCircle
} from 'lucide-react';
import { 
  updateTask, 
  deleteTask, 
  toggleChecklistItem, 
  addChecklistItem, 
  deleteChecklistItem, 
  addComment,
  addAttachment,
  deleteAttachment
} from '../../store/slices/tasksSlice';
import { formatDate, formatDateTime } from '../../utils/dateUtils';
import './TaskCard.css';

export const TaskCard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const tasks = useSelector((state) => state.tasks.tasks);
  const users = useSelector((state) => state.auth.users);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const projects = useSelector((state) => state.tasks.projects);

  const task = tasks.find(t => t.id === id);

  // Поиск пользователей
  const usersMap = React.useMemo(() => {
    return users.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {});
  }, [users]);

  // Локальные состояния редактирования
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task?.title || '');
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editedDesc, setEditedDesc] = useState(task?.description || '');
  
  const [newCommentText, setNewCommentText] = useState('');
  const [newChecklistItemText, setNewChecklistItemText] = useState('');
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' | 'history'

  //@mention заявляет
  const [showMentionSuggestions, setShowMentionSuggestions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');

  if (!task) {
    return (
      <div className="task-card-error">
        <AlertCircle size={40} className="error-icon" />
        <h2>Задача не найдена</h2>
        <button className="btn btn-secondary" onClick={() => navigate('/tasks')}>
          <ArrowLeft size={16} /> Вернуться к списку
        </button>
      </div>
    );
  }

  // Права доступа зависят от роли пользователя.
  const isGuest = currentUser?.role === 'guest';
  const isAdminOrManager = currentUser?.role === 'admin' || currentUser?.role === 'manager';
  const isAssignee = task.assigneeId === currentUser?.id;
  const isCoAssignee = task.coAssignees?.includes(currentUser?.id);
  
  // Можно редактировать параметры, если вы не гость.
  const canEdit = !isGuest;
  // Можно удалить задачу, если вы админ или менеджер
  const canDelete = isAdminOrManager;

  // Контрольный список расчетов прогресса
  const totalItems = task.checklists?.length || 0;
  const completedItems = task.checklists?.filter(i => i.completed).length || 0;
  const checklistPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Обработчики параметров задачи
  const handleUpdateField = (key, value) => {
    if (!canEdit) return;
    dispatch(updateTask({
      taskId: task.id,
      updates: { [key]: value },
      currentUser
    }));
  };

  const handleDelete = () => {
    if (!canDelete) return;
    if (window.confirm('Вы действительно хотите удалить эту задачу?')) {
      dispatch(deleteTask(task.id));
      navigate('/tasks');
    }
  };

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (editedTitle.trim() && editedTitle !== task.title) {
      handleUpdateField('title', editedTitle.trim());
    } else {
      setEditedTitle(task.title);
    }
  };

  const handleDescSubmit = () => {
    setIsEditingDesc(false);
    if (editedDesc !== task.description) {
      handleUpdateField('description', editedDesc);
    }
  };

  // Обработчики действий контрольного списка
  const handleToggleChecklist = (itemId) => {
    if (isGuest) return;
    dispatch(toggleChecklistItem({
      taskId: task.id,
      itemId,
      currentUser
    }));
  };

  const handleAddChecklist = (e) => {
    e.preventDefault();
    if (isGuest || !newChecklistItemText.trim()) return;
    dispatch(addChecklistItem({
      taskId: task.id,
      text: newChecklistItemText.trim(),
      currentUser
    }));
    setNewChecklistItemText('');
  };

  const handleDeleteChecklist = (itemId) => {
    if (isGuest) return;
    dispatch(deleteChecklistItem({
      taskId: task.id,
      itemId,
      currentUser
    }));
  };

  // Изменения в назначении соисполнителя
  const handleCoAssigneeChange = (userId) => {
    if (!canEdit) return;
    let updatedCoAssignees = [...(task.coAssignees || [])];
    if (updatedCoAssignees.includes(userId)) {
      updatedCoAssignees = updatedCoAssignees.filter(id => id !== userId);
    } else {
      updatedCoAssignees.push(userId);
    }
    handleUpdateField('coAssignees', updatedCoAssignees);
  };

  // Обработчики действий комментариев
  const handleCommentChange = (e) => {
    const value = e.target.value;
    setNewCommentText(value);

    // Упрощенный триггер @mention
    const words = value.split(' ');
    const lastWord = words[words.length - 1];
    if (lastWord.startsWith('@')) {
      setShowMentionSuggestions(true);
      setMentionQuery(lastWord.substring(1).toLowerCase());
    } else {
      setShowMentionSuggestions(false);
    }
  };

  const handleSelectMention = (username) => {
    const words = newCommentText.split(' ');
    words[words.length - 1] = `@${username} `;
    setNewCommentText(words.join(' '));
    setShowMentionSuggestions(false);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (isGuest || !newCommentText.trim()) return;
    dispatch(addComment({
      taskId: task.id,
      text: newCommentText.trim(),
      currentUser
    }));
    setNewCommentText('');
  };

  // Имитация загрузки файлов
  const handleFileUpload = (e) => {
    if (isGuest) return;
    const file = e.target.files[0];
    if (!file) return;

    // Имитация метаданных
    const sizeKB = Math.round(file.size / 1024);
    const sizeString = sizeKB > 1024 
      ? `${(sizeKB / 1024).toFixed(1)} MB` 
      : `${sizeKB} KB`;

    dispatch(addAttachment({
      taskId: task.id,
      fileName: file.name,
      fileSize: sizeString,
      fileType: file.type,
      currentUser
    }));
    //Сбросить значение входного файла
    e.target.value = '';
  };

  const handleDeleteAttachment = (attachmentId) => {
    if (isGuest) return;
    dispatch(deleteAttachment({
      taskId: task.id,
      attachmentId,
      currentUser
    }));
  };

  // Фильтр предложений @упоминаний
  const mentionSuggestions = users.filter(u => 
    u.username.toLowerCase().includes(mentionQuery) && u.id !== currentUser?.id
  );

  return (
    <div className="task-card-page">
      {/* Обратная ссылка и заголовок «Действия» */}
      <div className="task-card-header">
        <button className="back-btn" onClick={() => navigate("/tasks")}>
          <ArrowLeft size={16} />
          <span>Назад к списку</span>
        </button>

        {canDelete && (
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            <Trash2 size={14} />
            Удалить задачу
          </button>
        )}
      </div>

      <div className="task-card-body">
        {/* ЛЕВАЯ КОЛОНКА: Заголовок, Описание, Контрольный список, Вложения, Комментарии/История */}
        <div className="task-card-left-column">
          {/* Редактор названий */}
          <div className="task-title-section">
            <span className="task-id-badge">{task.id}</span>
            {isEditingTitle ? (
              <div className="title-edit-box">
                <input
                  type="text"
                  className="form-input title-input"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onBlur={handleTitleSubmit}
                  onKeyDown={(e) => e.key === "Enter" && handleTitleSubmit()}
                  autoFocus
                />
              </div>
            ) : (
              <h2
                className={`task-detail-title ${canEdit ? "editable" : ""}`}
                onClick={() => canEdit && setIsEditingTitle(true)}
                title={
                  canEdit ? "Нажмите для редактирования названия" : undefined
                }
              >
                {task.title}
              </h2>
            )}
          </div>

          {/* Редактор описания */}
          <div className="task-description-section">
            <h3 className="section-title">Описание</h3>
            {isEditingDesc ? (
              <div className="desc-edit-box">
                <textarea
                  className="form-input form-textarea desc-textarea"
                  value={editedDesc}
                  onChange={(e) => setEditedDesc(e.target.value)}
                  onBlur={handleDescSubmit}
                  autoFocus
                />
                <div className="desc-edit-actions">
                  <span className="helper-text">
                    Кликните вне поля для сохранения
                  </span>
                </div>
              </div>
            ) : (
              <p
                className={`task-detail-desc ${canEdit ? "editable" : ""} ${!task.description ? "empty" : ""}`}
                onClick={() => canEdit && setIsEditingDesc(true)}
                title={
                  canEdit ? "Нажмите для редактирования описания" : undefined
                }
              >
                {task.description ||
                  (canEdit ? "Добавить описание..." : "Описание отсутствует")}
              </p>
            )}
          </div>

          {/* Редактор чек-листа */}
          <div className="task-checklist-section">
            <div className="checklist-section-header">
              <h3 className="section-title">Чек-лист (Подзадачи)</h3>
              {totalItems > 0 && (
                <span className="checklist-pct">{checklistPercentage}%</span>
              )}
            </div>

            {totalItems > 0 && (
              <div className="checklist-progress-bar-container">
                <div
                  className="checklist-progress-bar"
                  style={{ width: `${checklistPercentage}%` }}
                ></div>
              </div>
            )}

            <div className="checklist-items-list">
              {task.checklists?.map((item) => (
                <div key={item.id} className="checklist-item-row">
                  <label
                    className={`checklist-item-label ${isGuest ? "disabled" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggleChecklist(item.id)}
                      disabled={isGuest}
                    />
                    <span className={item.completed ? "completed" : ""}>
                      {item.text}
                    </span>
                  </label>
                  {!isGuest && (
                    <button
                      type="button"
                      className="btn-icon delete-chk-btn"
                      onClick={() => handleDeleteChecklist(item.id)}
                      title="Удалить подзадачу"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {!isGuest && (
              <form
                onSubmit={handleAddChecklist}
                className="add-checklist-item-form"
              >
                <input
                  type="text"
                  placeholder="Добавить подзадачу..."
                  className="form-input input-sm"
                  value={newChecklistItemText}
                  onChange={(e) => setNewChecklistItemText(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-secondary btn-icon-only"
                >
                  <Plus size={14} />
                </button>
              </form>
            )}
          </div>

          {/* Область вложений */}
          <div className="task-attachments-section">
            <h3 className="section-title">Вложения</h3>

            <div className="attachments-list">
              {task.attachments?.length === 0 ? (
                <span className="no-attachments-text">
                  Нет прикрепленных файлов
                </span>
              ) : (
                task.attachments?.map((file) => (
                  <div key={file.id} className="attachment-file-card">
                    <Paperclip size={14} className="file-icon" />
                    <div className="file-details">
                      <span className="file-name" title={file.name}>
                        {file.name}
                      </span>
                      <span className="file-size">{file.size}</span>
                    </div>
                    {!isGuest && (
                      <button
                        className="btn-icon delete-file-btn"
                        onClick={() => handleDeleteAttachment(file.id)}
                        title="Удалить вложение"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {!isGuest && (
              <div className="file-upload-zone">
                <label className="btn btn-secondary file-upload-label">
                  <Paperclip size={14} />
                  <span>Прикрепить файл</span>
                  <input
                    type="file"
                    className="hidden-file-input"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Вкладки для комментариев и истории изменений */}
          <div className="task-activity-section">
            <div className="activity-tabs-header">
              <button
                className={`activity-tab-btn ${activeTab === "comments" ? "active" : ""}`}
                onClick={() => setActiveTab("comments")}
              >
                <MessageSquare size={14} />
                Комментарии ({task.comments?.length || 0})
              </button>
              <button
                className={`activity-tab-btn ${activeTab === "history" ? "active" : ""}`}
                onClick={() => setActiveTab("history")}
              >
                <History size={14} />
                История изменений
              </button>
            </div>

            <div className="activity-tab-body">
              {activeTab === "comments" ? (
                /* COMMENTS TAB */
                <div className="comments-tab-content">
                  <div className="comments-list">
                    {task.comments?.length === 0 ? (
                      <span className="no-activity-text">
                        Нет комментариев к задаче
                      </span>
                    ) : (
                      task.comments?.map((comment) => (
                        <div key={comment.id} className="comment-bubble">
                          <div className="comment-header">
                            <div className="comment-avatar">
                              {comment.userAvatar}
                            </div>
                            <div className="comment-meta">
                              <span className="comment-username">
                                {comment.userName}
                              </span>
                              <span className="comment-role">
                                {usersMap[comment.userId]?.role === "admin"
                                  ? "Админ"
                                  : usersMap[comment.userId]?.role === "manager"
                                    ? "Менеджер"
                                    : "Разработчик"}
                              </span>
                              <span className="comment-date">
                                {formatDateTime(comment.createdAt)}
                              </span>
                            </div>
                          </div>
                          <div className="comment-text">
                            {/* Simple text formatting to highlight @mentions */}
                            {comment.text.split(" ").map((word, i) => {
                              if (word.startsWith("@")) {
                                return (
                                  <strong key={i} className="mention-highlight">
                                    {word}{" "}
                                  </strong>
                                );
                              }
                              return word + " ";
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {!isGuest && (
                    <form onSubmit={handleAddComment} className="comment-form">
                      <div className="comment-input-wrapper">
                        <textarea
                          placeholder="Напишите комментарий... (Используйте @ для упоминания)"
                          className="form-input form-textarea comment-input"
                          value={newCommentText}
                          onChange={handleCommentChange}
                        />
                        {showMentionSuggestions &&
                          mentionSuggestions.length > 0 && (
                            <div className="mention-suggestions-box">
                              {mentionSuggestions.map((u) => (
                                <button
                                  key={u.id}
                                  type="button"
                                  className="mention-suggestion-item"
                                  onClick={() =>
                                    handleSelectMention(u.username)
                                  }
                                >
                                  <span className="mention-sug-avatar">
                                    {u.avatar}
                                  </span>
                                  <span className="mention-sug-name">
                                    {u.name} (@{u.username})
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                      </div>
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm comment-submit-btn"
                      >
                        Отправить
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                /* ВКЛАДКА ИСТОРИИ (ЖУРНАЛ АУДИТА) */
                <div className="history-tab-content">
                  <div className="history-timeline">
                    {(task.history || []).length === 0 ? (
                      <span className="no-activity-text">
                        История изменений отсутствует
                      </span>
                    ) : (
                      task.history.map((log) => (
                        <div key={log.id} className="timeline-item">
                          <div className="timeline-marker"></div>
                          <div className="timeline-content">
                            <span className="timeline-text">
                              <strong>{log.userName}</strong> {log.action}
                            </span>
                            <span className="timeline-time">
                              {formatDateTime(log.timestamp)}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ПРАВАЯ КОЛОНКА: Боковая панель метаданных */}
        <div className="task-card-right-column">
          <div className="metadata-card">
            <h3 className="metadata-card-title">Параметры задачи</h3>

            <div className="metadata-fields-list">
              {/* Проект */}
              <div className="metadata-field-row">
                <span className="metadata-field-label">
                  <Tag size={14} /> Проект
                </span>
                <div className="metadata-field-value">
                  <select
                    className="form-select select-xs"
                    value={task.project}
                    onChange={(e) =>
                      handleUpdateField("project", e.target.value)
                    }
                    disabled={!canEdit}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* статус */}
              <div className="metadata-field-row">
                <span className="metadata-field-label">
                  <CheckSquare size={14} /> Статус
                </span>
                <div className="metadata-field-value">
                  <select
                    className="form-select select-xs"
                    value={task.status}
                    onChange={(e) =>
                      handleUpdateField("status", e.target.value)
                    }
                    disabled={!canEdit}
                  >
                    <option value="todo">К выполнению</option>
                    <option value="progress">В работе</option>
                    <option value="review">На проверке</option>
                    <option value="done">Завершена</option>
                    <option value="deferred">Отложена</option>
                  </select>
                </div>
              </div>

              {/* Приоритет */}
              <div className="metadata-field-row">
                <span className="metadata-field-label">
                  <AlertCircle size={14} /> Приоритет
                </span>
                <div className="metadata-field-value">
                  <select
                    className="form-select select-xs"
                    value={task.priority}
                    onChange={(e) =>
                      handleUpdateField("priority", e.target.value)
                    }
                    disabled={!canEdit}
                  >
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                  </select>
                </div>
              </div>

              {/* Исполнитель */}
              <div className="metadata-field-row">
                <span className="metadata-field-label">
                  <User size={14} /> Исполнитель
                </span>
                <div className="metadata-field-value">
                  <select
                    className="form-select select-xs"
                    value={task.assigneeId || ""}
                    onChange={(e) =>
                      handleUpdateField("assigneeId", e.target.value || null)
                    }
                    disabled={!canEdit}
                  >
                    <option value="">Не назначен</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Дедлайн */}
              <div className="metadata-field-row">
                <span className="metadata-field-label">
                  <Calendar size={14} /> Дедлайн
                </span>
                <div className="metadata-field-value">
                  <input
                    type="date"
                    className="form-input select-xs"
                    value={task.dueDate || ""}
                    onChange={(e) =>
                      handleUpdateField("dueDate", e.target.value || null)
                    }
                    disabled={!canEdit}
                  />
                </div>
              </div>

              {/* Теги */}
              <div className="metadata-field-row vertical">
                <span className="metadata-field-label">Теги (запятая)</span>
                <div className="metadata-field-value">
                  <input
                    type="text"
                    className="form-input select-xs tags-input"
                    value={task.tags?.join(", ") || ""}
                    onChange={(e) => {
                      const tagsArray = e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter((t) => t.length > 0);
                      handleUpdateField("tags", tagsArray);
                    }}
                    placeholder="Напр. Bug, UI"
                    disabled={!canEdit}
                  />
                </div>
              </div>
            </div>

            {/* Соисполнители */}
            <div className="metadata-coassignees-box">
              <h4 className="coassignees-title">Соисполнители</h4>
              <div className="coassignees-checkbox-list">
                {users.map((user) => (
                  <label
                    key={user.id}
                    className={`coassignee-checkbox-row ${!canEdit ? "disabled" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={task.coAssignees?.includes(user.id) || false}
                      onChange={() => handleCoAssigneeChange(user.id)}
                      disabled={!canEdit}
                    />
                    <span>{user.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Детали дат */}
            <div className="metadata-dates">
              <div>
                Создана: <span>{formatDate(task.createdAt)}</span>
              </div>
              <div>
                Обновлена: <span>{formatDate(task.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TaskCard;
