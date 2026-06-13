import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  CheckSquare, 
  MessageSquare, 
  Paperclip,
  AlertCircle
} from 'lucide-react';
import { formatDate, isOverdue } from '../../utils/dateUtils';
import './TaskItem.css';

export const TaskItem = ({ task, usersMap, onViewDetails }) => {
  const navigate = useNavigate();
  const assignee = usersMap[task.assigneeId];
  
  const totalChecklist = task.checklists?.length || 0;
  const completedChecklist = task.checklists?.filter(i => i.completed).length || 0;
  
  const isTaskOverdue = isOverdue(task.dueDate, task.status);

  const getPriorityLabel = (priority) => {
    const priorities = {
      low: 'Низкий',
      medium: 'Средний',
      high: 'Высокий'
    };
    return priorities[priority] || priority;
  };

  const getStatusLabel = (status) => {
    const statuses = {
      todo: 'К выполнению',
      progress: 'В работе',
      review: 'На проверке',
      done: 'Завершена',
      deferred: 'Отложена'
    };
    return statuses[status] || status;
  };

  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails(task.id);
    } else {
      navigate(`/tasks/${task.id}`);
    }
  };

  return (
    <div className={`task-item-card ${isTaskOverdue ? 'overdue' : ''}`} onClick={handleCardClick}>
      <div className="task-item-header">
        <span className="task-item-project">{task.project}</span>
        <span className="task-item-id">{task.id}</span>
      </div>

      <h4 className="task-item-title">{task.title}</h4>

      {task.tags && task.tags.length > 0 && (
        <div className="task-item-tags">
          {task.tags.map((tag, idx) => (
            <span key={idx} className="task-item-tag">{tag}</span>
          ))}
        </div>
      )}

      <div className="task-item-middle">
        {totalChecklist > 0 && (
          <div className="task-item-meta-item" title="Чек-лист">
            <CheckSquare size={13} />
            <span>{completedChecklist}/{totalChecklist}</span>
          </div>
        )}

        {task.comments && task.comments.length > 0 && (
          <div className="task-item-meta-item" title="Комментарии">
            <MessageSquare size={13} />
            <span>{task.comments.length}</span>
          </div>
        )}

        {task.attachments && task.attachments.length > 0 && (
          <div className="task-item-meta-item" title="Вложения">
            <Paperclip size={13} />
            <span>{task.attachments.length}</span>
          </div>
        )}
      </div>

      <div className="task-item-footer">
        <div className="task-item-left-footer">
          <span className={`badge priority-${task.priority}`}>
            {getPriorityLabel(task.priority)}
          </span>

          {task.dueDate && (
            <span className={`task-item-due ${isTaskOverdue ? 'overdue-text' : ''}`}>
              <Calendar size={12} />
              <span>{formatDate(task.dueDate)}</span>
              {isTaskOverdue && <AlertCircle size={12} className="overdue-icon" title="Просрочено" />}
            </span>
          )}
        </div>

        {assignee ? (
          <div className="task-item-assignee" title={`Исполнитель: ${assignee.name}`}>
            {assignee.avatar}
          </div>
        ) : (
          <div className="task-item-assignee unassigned" title="Исполнитель не назначен">
            ?
          </div>
        )}
      </div>
    </div>
  );
};
export default TaskItem;
