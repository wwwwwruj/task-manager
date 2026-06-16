// Вспомогательная функция для получения даты с отступом
const getDateOffset = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export const MOCK_USERS = [
  { id: '1', username: 'maryam', name: 'Марьям Аблахатова', role: 'admin', email: 'maryam@devteam.com', avatar: 'МА', password: '123' },
  { id: '2', username: 'bob', name: 'Боб Джонс', role: 'manager', email: 'bob@devteam.com', avatar: 'БД', password: '123' },
  { id: '3', username: 'charlie', name: 'Чарли Дэвис', role: 'developer', email: 'charlie@devteam.com', avatar: 'ЧД', password: '123' },
  { id: '4', username: 'dana', name: 'Дана Уайт', role: 'qa', email: 'dana@devteam.com', avatar: 'ДУ', password: '123' },
  { id: '5', username: 'guest_user', name: 'Гостевой пользователь', role: 'guest', email: 'guest@devteam.com', avatar: 'ГП', password: '123' }
];

export const MOCK_PROJECTS = [
  { id: 'p1', name: 'Apollo Portal', key: 'APOLLO' },
  { id: 'p2', name: 'Mobile App v2', key: 'MOBILE' },
  { id: 'p3', name: 'Analytics Engine', key: 'ANALYTICS' },
  { id: 'p4', name: 'Security Audit', key: 'SECURITY' }
];

export const INITIAL_TASKS = [
  {
    id: 'TSK-101',
    title: 'Реализовать OAuth2 авторизацию для API',
    description: 'Необходимо настроить JWT-токены, генерацию refresh-токенов и защиту маршрутов API. Интегрировать с Auth0 или локальным сервисом Keycloak.',
    project: 'Apollo Portal',
    status: 'progress', // 'К выполнению' | 'В работе' | 'На проверке' | 'Завершена' | 'Отложена'
    priority: 'high', // 'Низкий' | 'Средний' | 'Высокий'
    creatorId: '2', // Боб (Manager)
    assigneeId: '3', // Чарли (Developer)
    coAssignees: ['1'], // Марьям (Admin)
    tags: ['Auth', 'Security', 'Backend'],
    dueDate: getDateOffset(2),
    createdAt: getDateOffset(-4),
    updatedAt: getDateOffset(-1),
    checklists: [
      { id: 'c1', text: 'Создать миграцию для таблицы токенов', completed: true },
      { id: 'c2', text: 'Реализовать эндпоинты /login и /refresh', completed: true },
      { id: 'c3', text: 'Покрыть unit-тестами генерацию JWT', completed: false },
      { id: 'c4', text: 'Проверить безопасность маршрутов', completed: false }
    ],
    comments: [
      {
        id: 'cm1',
        userId: '2',
        userName: 'Боб Джонс',
        userAvatar: 'БД',
        text: 'Чарли, обрати внимание на время жизни access токена. Давай сделаем 15 минут, а refresh — 7 дней.',
        createdAt: getDateOffset(-2) + 'T14:30:00Z'
      },
      {
        id: 'cm2',
        userId: '3',
        userName: 'Чарли Дэвис',
        userAvatar: 'ЧД',
        text: '@bob принято. Добавил логику перевыпуска, сейчас пишу тесты.',
        createdAt: getDateOffset(-1) + 'T10:15:00Z'
      }
    ],
    history: [
      {
        id: 'h1',
        userId: '2',
        userName: 'Боб Джонс',
        action: 'Создал задачу',
        timestamp: getDateOffset(-4) + 'T09:00:00Z'
      },
      {
        id: 'h2',
        userId: '2',
        userName: 'Боб Джонс',
        action: 'Назначил исполнителя: Чарли Дэвис',
        timestamp: getDateOffset(-4) + 'T09:05:00Z'
      },
      {
        id: 'h3',
        userId: '3',
        userName: 'Чарли Дэвис',
        action: 'Перевел статус в "В работе"',
        timestamp: getDateOffset(-3) + 'T11:20:00Z'
      }
    ],
    attachments: [
      { id: 'a1', name: 'auth_flow_diagram.png', size: '240 KB', type: 'image/png' }
    ]
  },
  {
    id: 'TSK-102',
    title: 'Верстка темной темы дашборда',
    description: 'Интегрировать CSS-переменные для переключения между светлым и темным режимами во всем приложении. Особое внимание уделить контрастности графиков и таблиц.',
    project: 'Apollo Portal',
    status: 'review',
    priority: 'medium',
    creatorId: '1', // Марьям
    assigneeId: '3', // Чарли
    coAssignees: [],
    tags: ['UI/UX', 'Frontend'],
    dueDate: getDateOffset(0), // сегодня
    createdAt: getDateOffset(-3),
    updatedAt: getDateOffset(0),
    checklists: [
      { id: 'c2_1', text: 'Создать файл variables.css с палитрой', completed: true },
      { id: 'c2_2', text: 'Настроить переключатель темы в шапке', completed: true },
      { id: 'c2_3', text: 'Проверить доступность элементов для чтения', completed: true }
    ],
    comments: [
      {
        id: 'cm3',
        userId: '3',
        userName: 'Чарли Дэвис',
        userAvatar: 'ЧД',
        text: 'Все элементы сверстаны. Отправил на проверку @dana.',
        createdAt: getDateOffset(0) + 'T09:00:00Z'
      }
    ],
    history: [
      {
        id: 'h2_1',
        userId: '1',
        userName: 'Марьям Аблахатова',
        action: 'Создала задачу',
        timestamp: getDateOffset(-3) + 'T15:00:00Z'
      },
      {
        id: 'h2_2',
        userId: '3',
        userName: 'Чарли Дэвис',
        action: 'Перевел статус в "На проверке"',
        timestamp: getDateOffset(0) + 'T09:01:00Z'
      }
    ],
    attachments: []
  },
  {
    id: 'TSK-103',
    title: 'Написать автотесты для корзины покупок',
    description: 'Покрыть критический путь покупки товара UI автотестами на Playwright. Протестировать добавление, изменение количества, применение промокода и оплату картой.',
    project: 'Mobile App v2',
    status: 'todo',
    priority: 'high',
    creatorId: '2',
    assigneeId: '4', // Дана (QA)
    coAssignees: ['3'],
    tags: ['QA', 'Automation'],
    dueDate: getDateOffset(4),
    createdAt: getDateOffset(-1),
    updatedAt: getDateOffset(-1),
    checklists: [
      { id: 'c3_1', text: 'Написать тест-кейсы в Miro', completed: true },
      { id: 'c3_2', text: 'Настроить Playwright окружение на CI', completed: false },
      { id: 'c3_3', text: 'Написать автотесты авторизации и добавления', completed: false },
      { id: 'c3_4', text: 'Интегрировать отчеты в Slack', completed: false }
    ],
    comments: [],
    history: [
      {
        id: 'h3_1',
        userId: '2',
        userName: 'Боб Джонс',
        action: 'Создал задачу',
        timestamp: getDateOffset(-1) + 'T17:30:00Z'
      }
    ],
    attachments: []
  },
  {
    id: 'TSK-104',
    title: 'Оптимизация производительности рендеринга списков',
    description: 'Использовать виртуализацию (React Window) для списков задач, если их количество превышает 1000 элементов. Сократить количество ререндеров с помощью useMemo.',
    project: 'Apollo Portal',
    status: 'done',
    priority: 'low',
    creatorId: '1',
    assigneeId: '3',
    coAssignees: [],
    tags: ['Performance', 'Frontend'],
    dueDate: getDateOffset(-2),
    createdAt: getDateOffset(-10),
    updatedAt: getDateOffset(-2),
    checklists: [
      { id: 'c4_1', text: 'Провести профилирование в Chrome DevTools', completed: true },
      { id: 'c4_2', text: 'Реализовать мемоизацию элементов', completed: true },
      { id: 'c4_3', text: 'Добавить React Virtualized для больших списков', completed: true }
    ],
    comments: [
      {
        id: 'cm4',
        userId: '1',
        userName: 'Марьям Аблахатова',
        userAvatar: 'МА',
        text: 'Отличная работа! Рендеринг ускорился на 45%. Задача закрыта.',
        createdAt: getDateOffset(-2) + 'T16:00:00Z'
      }
    ],
    history: [
      {
        id: 'h4_1',
        userId: '1',
        userName: 'Марьям Аблахатова',
        action: 'Создала задачу',
        timestamp: getDateOffset(-10) + 'T10:00:00Z'
      },
      {
        id: 'h4_2',
        userId: '3',
        userName: 'Чарли Дэвис',
        action: 'Перевел статус в "Завершена"',
        timestamp: getDateOffset(-2) + 'T15:45:00Z'
      }
    ],
    attachments: []
  },
  {
    id: 'TSK-105',
    title: 'Провести сканирование на уязвимости (OWASP)',
    description: 'Запустить сканеры безопасности Snyk и OWASP ZAP для обнаружения уязвимостей в зависимостях и HTTP заголовках. Составить отчет.',
    project: 'Security Audit',
    status: 'deferred',
    priority: 'high',
    creatorId: '1',
    assigneeId: '1', // Марьям
    coAssignees: ['3'],
    tags: ['Security', 'DevOps'],
    dueDate: getDateOffset(7),
    createdAt: getDateOffset(-5),
    updatedAt: getDateOffset(-5),
    checklists: [
      { id: 'c5_1', text: 'Настроить Snyk в CI/CD пайплайне', completed: true },
      { id: 'c5_2', text: 'Запустить динамический сканер OWASP ZAP', completed: false }
    ],
    comments: [
      {
        id: 'cm5',
        userId: '1',
        userName: 'Марьям Аблахатова',
        userAvatar: 'МА',
        text: 'Временно откладываю задачу, так как сначала нужно доделать релиз Apollo Portal.',
        createdAt: getDateOffset(-5) + 'T12:00:00Z'
      }
    ],
    history: [
      {
        id: 'h5_1',
        userId: '1',
        userName: 'Марьям Аблахатова',
        action: 'Создала задачу',
        timestamp: getDateOffset(-5) + 'T11:00:00Z'
      },
      {
        id: 'h5_2',
        userId: '1',
        userName: 'Марьям Аблахатова',
        action: 'Перевела статус в "Отложена"',
        timestamp: getDateOffset(-5) + 'T12:00:00Z'
      }
    ],
    attachments: []
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    taskId: 'TSK-101',
    taskTitle: 'Реализовать OAuth2 авторизацию для API',
    userId: '3',
    userName: 'Чарли Дэвис',
    action: 'ответил вам в комментариях: "@bob принято. Добавил логику..."',
    createdAt: getDateOffset(-1) + 'T10:15:00Z',
    read: false
  },
  {
    id: 'n2',
    taskId: 'TSK-102',
    taskTitle: 'Верстка темной темы дашборда',
    userId: '3',
    userName: 'Чарли Дэвис',
    action: 'изменил статус на "На проверке"',
    createdAt: getDateOffset(0) + 'T09:01:00Z',
    read: false
  },
  {
    id: 'n3',
    taskId: 'TSK-104',
    taskTitle: 'Оптимизация производительности рендеринга списков',
    userId: '1',
    userName: 'Марьям Аблахатова',
    action: 'прокомментировал(а): "Отличная работа! Рендеринг ускорился..."',
    createdAt: getDateOffset(-2) + 'T16:00:00Z',
    read: true
  }
];
