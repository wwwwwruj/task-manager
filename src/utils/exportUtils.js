export const exportTasksToCSV = (tasks, usersMap) => {
  if (!tasks || tasks.length === 0) return;

  const headers = [
    'ID',
    'Название',
    'Проект',
    'Статус',
    'Приоритет',
    'Исполнитель',
    'Дата создания',
    'Дедлайн',
    'Прогресс чек-листа'
  ];

  const statusLabels = {
    todo: 'К выполнению',
    progress: 'В работе',
    review: 'На проверке',
    done: 'Завершена',
    deferred: 'Отложена'
  };

  const priorityLabels = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий'
  };

  const rows = tasks.map(task => {
    const assigneeName = usersMap[task.assigneeId]?.name || 'Не назначен';
    const totalItems = task.checklists?.length || 0;
    const completedItems = task.checklists?.filter(item => item.completed).length || 0;
    const progress = totalItems > 0 ? `${Math.round((completedItems / totalItems) * 100)}%` : '0%';

    return [
      task.id,
      `"${task.title.replace(/"/g, '""')}"`,
      `"${task.project.replace(/"/g, '""')}"`,
      statusLabels[task.status] || task.status,
      priorityLabels[task.priority] || task.priority,
      `"${assigneeName.replace(/"/g, '""')}"`,
      task.createdAt,
      task.dueDate || '',
      progress
    ];
  });

  const csvContent = '\uFEFF' + [ // Добавить спецификацию для Excel с поддержкой UTF-8
    headers.join(';'),
    ...rows.map(row => row.join(';'))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `tasks_export_${dateStr}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
