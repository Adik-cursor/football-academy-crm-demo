/* global FootballAcademy */
(function (FA) {
  FA.mockData = {
    academies: [
      {
        id: 'acad-demo',
        name: 'Football Academy Demo',
        city: 'Demo City',
        address: 'Demo Street, 1',
        phone: '+7 700 000 00 00',
        description: 'Synthetic demo academy. Not a real organization.',
        status: 'active',
        createdAt: '2026-01-01',
        childrenCount: 3,
        groupsCount: 1,
        usersCount: 3,
      },
      {
        id: 'acad-demo-2',
        name: 'Football Academy Demo East',
        city: 'Demo East',
        address: 'Demo Ave, 2',
        phone: '+7 700 000 00 01',
        description: 'Second synthetic academy for Platform Admin list.',
        status: 'active',
        createdAt: '2026-02-01',
        childrenCount: 0,
        groupsCount: 0,
        usersCount: 1,
      },
    ],
    employees: [
      {
        id: 'emp-owner-1',
        name: 'Demo Owner',
        email: 'owner@demo.football-academy.example',
        phone: '+7 701 100 00 01',
        role: 'owner',
        academyIds: ['acad-demo', 'acad-demo', 'acad-demo-2'],
        status: 'active',
        permissions: null,
        isPrimaryOwner: true,
      },
      {
        id: 'emp-co-1',
        name: 'Азамат Сериков',
        email: 'coowner@demo.football-academy.example',
        phone: '+7 701 100 00 02',
        role: 'co_owner',
        academyIds: ['acad-demo', 'acad-demo'],
        status: 'active',
        permissions: null,
        isPrimaryOwner: false,
      },
      {
        id: 'emp-admin-1',
        name: 'Айдана Касымова',
        email: 'admin@demo.football-academy.example',
        phone: '+7 701 100 00 03',
        role: 'admin',
        academyIds: ['acad-demo'],
        status: 'active',
        permissions: {
          academies: false,
          employees: false,
          applications: true,
          children: true,
          parents: true,
          groups: true,
          coaches: true,
          schedule: true,
          schedule_manage: false,
          schedule_edit: true,
          attendance: true,
          progress: false,
          subscriptions: true,
          payments: true,
          expenses: false,
          financial_analytics: false,
          settings: false,
        },
        isPrimaryOwner: false,
      },
      {
        id: 'emp-admin-2',
        name: 'Сабина Омарова',
        email: 'admin2@demo.football-academy.example',
        phone: '+7 701 100 00 08',
        role: 'admin',
        academyIds: ['acad-demo'],
        status: 'invited',
        permissions: {
          academies: false,
          employees: false,
          applications: true,
          children: true,
          parents: true,
          groups: true,
          coaches: false,
          schedule: true,
          schedule_manage: false,
          schedule_edit: true,
          attendance: true,
          progress: true,
          subscriptions: false,
          payments: false,
          expenses: false,
          financial_analytics: false,
          settings: false,
        },
        isPrimaryOwner: false,
      },
      {
        id: 'emp-coach-1',
        name: 'Demo Coach',
        email: 'coach@demo.football-academy.example',
        phone: '+7 700 101 20 30',
        role: 'coach',
        academyIds: ['acad-demo'],
        status: 'active',
        permissions: null,
        isPrimaryOwner: false,
      },
      {
        id: 'emp-coach-3',
        name: 'Дмитрий Орлов',
        email: 'coach.east@demo.football-academy.example',
        phone: '+7 700 303 40 50',
        role: 'coach',
        academyIds: ['acad-demo'],
        status: 'blocked',
        permissions: null,
        isPrimaryOwner: false,
      },
    ],
    parents: [
      {
        id: 'par-1',
        userId: 'u-parent-1',
        name: 'Demo Parent',
        phone: '+7 701 111 22 33',
        email: 'parent@demo.football-academy.example',
        childIds: ['child-1', 'child-6'],
        academyIds: ['acad-demo'],
        status: 'active',
      },
      {
        id: 'par-2',
        userId: null,
        name: 'Асем Оспанова',
        phone: '+7 702 222 33 44',
        email: 'asem.parent@demo.football-academy.example',
        childIds: ['child-2'],
        academyIds: ['acad-demo'],
        status: 'invited',
        inviteSentAt: '2026-08-10',
      },
      {
        id: 'par-3',
        userId: null,
        name: 'Бахыт Касымов',
        phone: '+7 705 333 44 55',
        email: '',
        childIds: ['child-3'],
        academyIds: ['acad-demo'],
        status: 'blocked',
      },
      {
        id: 'par-4',
        userId: null,
        name: 'Сауле Ибраева',
        phone: '+7 707 444 55 66',
        email: 'saule.parent@demo.football-academy.example',
        childIds: ['child-4'],
        academyIds: ['acad-demo'],
        status: 'active',
      },
      {
        id: 'par-5',
        userId: null,
        name: 'Гүлнар Төлеу',
        phone: '+7 701 555 77 88',
        email: '',
        childIds: ['child-5'],
        academyIds: ['acad-demo'],
        status: 'invited',
        inviteSentAt: '2026-08-11',
      },
      {
        id: 'par-6',
        userId: null,
        name: 'Ермек Тулеуов',
        phone: '+7 777 222 33 44',
        email: '',
        childIds: ['child-7'],
        academyIds: ['acad-demo'],
        status: 'active',
      },
    ],
    children: [
      {
        id: 'child-1',
        name: 'Арман С.',
        age: 9,
        groupId: 'group-1',
        parentId: 'par-1',
        parentName: 'Ерлан Садыков',
        parentPhone: '+7 701 111 22 33',
        coachId: 'coach-1',
        startDate: '2026-02-03',
        photoUrl: null,
        goals: [
          'Работать слабой ногой на приёме',
          'Быстрее принимать решение после паса',
          'Держать позицию при потере мяча',
        ],
        coachComment:
          'Алихан прогрессирует в контроле мяча — продолжаем в том же темпе. На ближайших тренировках уделим внимание слабой ноге.',
        coachComments: [
          'Алихан прогрессирует в контроле мяча — продолжаем в том же темпе.',
          'На ближайших тренировках уделим внимание слабой ноге.',
          'В игре стал смелее, но нужно чаще смотреть вверх перед пасом.',
        ],
        recentResults: [
          {
            date: '2026-08-10',
            topic: 'Контроль мяча',
            result: 'Хорошо',
            coachComment: 'Стабильнее держит мяч под давлением.',
          },
          {
            date: '2026-08-08',
            topic: 'Передачи',
            result: 'Отлично',
            coachComment: 'Точные короткие передачи.',
          },
          {
            date: '2026-08-06',
            topic: 'Игровая практика',
            result: 'Хорошо',
            coachComment: 'Активнее открывался под пас.',
          },
        ],
        lastAssessmentDate: '2026-08-10',
      },
      {
        id: 'child-2',
        name: 'Алихан К.',
        age: 10,
        groupId: 'group-1',
        parentId: 'par-2',
        parentName: 'Асем Оспанова',
        parentPhone: '+7 702 222 33 44',
        coachId: 'coach-1',
        startDate: '2026-03-12',
        photoUrl: null,
        goals: [
          'Улучшить удар слабой ногой',
          'Чаще смотреть вверх перед пасом',
          'Не терять темп после ошибки',
        ],
        coachComment: 'Хорошая динамика. Нужен акцент на слабую ногу и уверенность в передачах.',
        lastAssessmentDate: '2026-08-09',
      },
      {
        id: 'child-3',
        name: 'Данияр М.',
        age: 8,
        groupId: 'group-2',
        parentId: 'par-3',
        parentName: 'Бахыт Касымов',
        parentPhone: '+7 705 333 44 55',
        coachId: 'coach-2',
        startDate: '2026-04-01',
        photoUrl: null,
        goals: [
          'Закрепить правильный приём мяча',
          'Слушать свисток и команды тренера',
          'Работать над координацией',
        ],
        coachComment: 'Мира старательная. Важно сохранять внимание на всей тренировке.',
        lastAssessmentDate: '2026-08-08',
      },
      {
        id: 'child-4',
        name: 'Тимур Ибраев',
        age: 11,
        groupId: 'group-3',
        parentId: 'par-4',
        parentName: 'Сауле Ибраева',
        parentPhone: '+7 707 444 55 66',
        coachId: 'coach-1',
        startDate: '2025-11-18',
        photoUrl: null,
        goals: [
          'Ускорить переход из обороны в атаку',
          'Точнее выбирать момент для паса',
          'Держать дисциплину позиции',
        ],
        coachComment: 'Сильный игрок группы. Готов к более сложным игровым заданиям.',
        lastAssessmentDate: '2026-08-11',
      },
      {
        id: 'child-5',
        name: 'Ерсин Төлеу',
        age: 9,
        groupId: 'group-4',
        academyId: 'acad-demo',
        parentId: 'par-5',
        parentName: 'Гүлнар Төлеу',
        parentPhone: '+7 701 555 77 88',
        coachId: 'coach-3',
        startDate: '2026-05-10',
        photoUrl: null,
        goals: ['Улучшить контроль мяча', 'Слушать тренера'],
        coachComment: 'Хороший старт в филиале Арыс.',
        lastAssessmentDate: '2026-08-07',
      },
      {
        id: 'child-6',
        name: 'Алихан К.',
        age: 7,
        groupId: 'group-2',
        academyId: 'acad-demo',
        parentId: 'par-1',
        parentName: 'Ерлан Садыков',
        parentPhone: '+7 701 111 22 33',
        coachId: 'coach-2',
        startDate: '2026-06-01',
        photoUrl: null,
        goals: ['Базовая координация', 'Слушать свисток', 'Не бояться мяча в движении'],
        coachComment: 'Младший брат Алихана. Хороший старт.',
        coachComments: [
          'Младший брат Алихана. Хороший старт в U8.',
          'Любит игровые упражнения — держим внимание через игру.',
          'Нужно чаще повторять базовые команды свистка.',
        ],
        recentResults: [
          {
            date: '2026-08-11',
            topic: 'Координация',
            result: 'Хорошо',
            coachComment: 'Увереннее меняет направление.',
          },
          {
            date: '2026-08-07',
            topic: 'Игровая практика',
            result: 'Нормально',
            coachComment: 'Пока осторожен в единоборствах.',
          },
        ],
        lastAssessmentDate: '2026-08-05',
      },
      {
        id: 'child-7',
        name: 'Данияр Тулеуов',
        age: 11,
        groupId: 'group-3',
        academyId: 'acad-demo',
        parentId: 'par-6',
        parentName: 'Ермек Тулеуов',
        parentPhone: '+7 777 222 33 44',
        coachId: 'coach-1',
        startDate: '2026-08-03',
        photoUrl: null,
        goals: ['Точность паса', 'Дисциплина позиции'],
        coachComment: 'Конвертирован из заявки app-5.',
        coachComments: ['Конвертирован из заявки. Хороший старт в U12.'],
        recentResults: [],
        lastAssessmentDate: '2026-08-03',
        applicationId: 'app-5',
      },
    ],
    groups: [
      {
        id: 'group-1',
        name: 'U10 Старт',
        ageRange: '8–10',
        coachId: 'coach-1',
        childrenCount: 12,
        schedule: 'Пн / Ср · 18:00 · Сб · 10:00',
        level: 'Начальный+',
        place: 'Поле A',
        sessionsPerWeek: 3,
        trainingCount: 2,
        gameCount: 1,
        weekPlan: [
          { day: 'mon', time: '18:00', place: 'Поле A', coachId: 'coach-1', type: 'training' },
          { day: 'wed', time: '18:00', place: 'Поле A', coachId: 'coach-1', type: 'training' },
          { day: 'sat', time: '10:00', place: 'Поле A', coachId: 'coach-1', type: 'game' },
        ],
      },
      {
        id: 'group-2',
        name: 'U8 Основы',
        ageRange: '6–8',
        coachId: 'coach-2',
        childrenCount: 10,
        schedule: 'Вт / Чт · 16:30',
        level: 'Основы',
        place: 'Поле B',
        sessionsPerWeek: 2,
        trainingCount: 1,
        gameCount: 1,
        weekPlan: [
          { day: 'tue', time: '16:30', place: 'Поле B', coachId: 'coach-2', type: 'training' },
          { day: 'thu', time: '16:30', place: 'Поле B', coachId: 'coach-2', type: 'game' },
        ],
      },
      {
        id: 'group-3',
        name: 'U12 Игра',
        ageRange: '11–12',
        coachId: 'coach-1',
        childrenCount: 14,
        schedule: 'Вт / Чт / Сб · 18:30 · Вс · 11:00',
        level: 'Игровая',
        place: 'Поле A',
        sessionsPerWeek: 4,
        trainingCount: 3,
        gameCount: 1,
        weekPlan: [
          { day: 'tue', time: '18:30', place: 'Поле A', coachId: 'coach-1', type: 'training' },
          { day: 'thu', time: '18:30', place: 'Поле A', coachId: 'coach-1', type: 'training' },
          { day: 'sat', time: '18:30', place: 'Поле A', coachId: 'coach-1', type: 'training' },
          { day: 'sun', time: '11:00', place: 'Поле A', coachId: 'coach-1', type: 'game' },
        ],
      },
      {
        id: 'group-4',
        name: 'U10 Арыс',
        ageRange: '8–10',
        coachId: 'coach-3',
        academyId: 'acad-demo',
        childrenCount: 8,
        schedule: 'Пн / Ср · 17:30',
        level: 'Начальный',
        place: 'Поле Арыс',
        sessionsPerWeek: 2,
        trainingCount: 2,
        gameCount: 0,
        weekPlan: [
          { day: 'mon', time: '17:30', place: 'Поле Арыс', coachId: 'coach-3', type: 'training' },
          { day: 'wed', time: '17:30', place: 'Поле Арыс', coachId: 'coach-3', type: 'training' },
        ],
      },
    ],
    coaches: [
      {
        id: 'coach-1',
        name: 'Demo Coach',
        focus: 'Техника и игра',
        groupsCount: 2,
        phone: '+7 700 101 20 30',
        experienceYears: 10,
        about: 'Главный тренер. Работает с детьми от 8 лет, акцент на технику и игровое мышление.',
      },
      {
        id: 'coach-2',
        name: 'Ирина Соколова',
        focus: 'Младшие группы',
        groupsCount: 1,
        phone: '+7 700 202 30 40',
        experienceYears: 7,
        about: 'Тренер младших групп. Специализация — техника и координация.',
      },
      {
        id: 'coach-3',
        name: 'Дмитрий Орлов',
        focus: 'Тактика',
        groupsCount: 1,
        phone: '+7 700 303 40 50',
        experienceYears: 9,
        about: 'Тренер игровой подготовки. Фокус на тактике и командном мышлении.',
      },
    ],
    applications: [
      {
        id: 'app-1',
        parentName: 'Серик Беков',
        parentPhone: '+7 701 000 11 22',
        childFirstName: 'Арман',
        childLastName: 'Беков',
        age: 8,
        desiredGroupId: 'group-2',
        source: 'instagram',
        status: 'new',
        createdAt: '2026-08-12',
        comment: 'Хочет пробную на этой неделе.',
        history: [{ date: '2026-08-12', status: 'new' }],
        comments: [],
        childId: null,
      },
      {
        id: 'app-2',
        parentName: 'Айгуль Жунусова',
        parentPhone: '+7 707 000 33 44',
        childFirstName: 'Сания',
        childLastName: 'Жунусова',
        age: 9,
        desiredGroupId: 'group-1',
        source: 'website',
        status: 'contacted',
        createdAt: '2026-08-09',
        comment: 'Уже занималась в другой школе 1 год.',
        history: [
          { date: '2026-08-09', status: 'new' },
          { date: '2026-08-10', status: 'contacted' },
        ],
        comments: [
          { id: 'cmt-1', date: '2026-08-10', text: 'Позвонили маме, ждём подтверждение времени.' },
        ],
        childId: null,
      },
      {
        id: 'app-3',
        parentName: 'Марат Алиев',
        parentPhone: '+7 705 000 55 66',
        childFirstName: 'Нурлан',
        childLastName: 'Алиев',
        age: 10,
        desiredGroupId: 'group-1',
        source: 'whatsapp',
        status: 'booked',
        createdAt: '2026-08-08',
        comment: 'Пробная назначена на 16 августа, 17:00.',
        history: [
          { date: '2026-08-08', status: 'new' },
          { date: '2026-08-09', status: 'contacted' },
          { date: '2026-08-11', status: 'booked' },
        ],
        comments: [{ id: 'cmt-2', date: '2026-08-11', text: 'Записали на U10 Старт.' }],
        childId: null,
      },
      {
        id: 'app-4',
        parentName: 'Дана Есенова',
        parentPhone: '+7 747 111 22 33',
        childFirstName: 'Али',
        childLastName: 'Есенов',
        age: 7,
        desiredGroupId: 'group-2',
        source: 'flyer',
        status: 'visited',
        createdAt: '2026-08-05',
        comment: 'Увидели флаер у школы.',
        history: [
          { date: '2026-08-05', status: 'new' },
          { date: '2026-08-06', status: 'contacted' },
          { date: '2026-08-07', status: 'booked' },
          { date: '2026-08-09', status: 'visited' },
        ],
        comments: [{ id: 'cmt-3', date: '2026-08-09', text: 'Пришли на пробную, ребёнку понравилось.' }],
        childId: null,
      },
      {
        id: 'app-5',
        parentName: 'Ермек Тулеуов',
        parentPhone: '+7 777 222 33 44',
        childFirstName: 'Данияр',
        childLastName: 'Тулеуов',
        age: 11,
        desiredGroupId: 'group-3',
        source: 'referral',
        status: 'client',
        createdAt: '2026-07-28',
        comment: 'Рекомендация от родителей Тимура.',
        history: [
          { date: '2026-07-28', status: 'new' },
          { date: '2026-07-29', status: 'contacted' },
          { date: '2026-07-30', status: 'booked' },
          { date: '2026-08-01', status: 'visited' },
          { date: '2026-08-03', status: 'client' },
        ],
        comments: [{ id: 'cmt-4', date: '2026-08-03', text: 'Оформили абонемент.' }],
        childId: 'child-7',
      },
      {
        id: 'app-6',
        parentName: 'Гульнара Сатпаева',
        parentPhone: '+7 701 555 66 77',
        childFirstName: 'Амина',
        childLastName: 'Сатпаева',
        age: 8,
        desiredGroupId: 'group-2',
        source: 'tiktok',
        status: 'rejected',
        createdAt: '2026-08-02',
        comment: 'Интересовались расписанием.',
        history: [
          { date: '2026-08-02', status: 'new' },
          { date: '2026-08-03', status: 'contacted' },
          { date: '2026-08-04', status: 'rejected' },
        ],
        comments: [{ id: 'cmt-5', date: '2026-08-04', text: 'Выбрали школу ближе к дому.' }],
        childId: null,
      },
      {
        id: 'app-7',
        parentName: 'Нурлан Кайырбеков',
        parentPhone: '+7 702 888 99 00',
        childFirstName: 'Рамазан',
        childLastName: 'Кайырбеков',
        age: 9,
        desiredGroupId: 'group-1',
        source: 'phone',
        status: 'booked',
        createdAt: '2026-08-11',
        comment: 'Позвонили сами.',
        history: [
          { date: '2026-08-11', status: 'new' },
          { date: '2026-08-11', status: 'contacted' },
          { date: '2026-08-12', status: 'booked' },
        ],
        comments: [],
        childId: null,
      },
      {
        id: 'app-8',
        parentName: 'Асель Муратова',
        parentPhone: '+7 705 888 44 55',
        childFirstName: 'Диас',
        childLastName: 'Муратов',
        age: 6,
        desiredGroupId: 'group-2',
        source: 'walkin',
        status: 'new',
        createdAt: '2026-08-12',
        comment: 'Пришли лично после тренировки другой группы.',
        history: [{ date: '2026-08-12', status: 'new' }],
        comments: [],
        childId: null,
      },
    ],
    sessions: [
      {
        id: 'ses-1',
        date: '2026-08-12',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Контроль мяча',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'ses-2',
        date: '2026-08-12',
        time: '18:30',
        groupId: 'group-3',
        coachId: 'coach-1',
        topic: 'Передачи в движении',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'ses-3',
        date: '2026-08-13',
        time: '16:30',
        groupId: 'group-2',
        coachId: 'coach-2',
        topic: 'Координация',
        type: 'training',
        place: 'Поле B',
      },
      {
        id: 'ses-4',
        date: '2026-08-14',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Игровая практика',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'ses-5',
        date: '2026-08-16',
        time: '10:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Товарищеская игра',
        type: 'game',
        place: 'Поле A',
      },
      {
        id: 'ses-6',
        date: '2026-08-14',
        time: '18:30',
        groupId: 'group-3',
        coachId: 'coach-1',
        topic: 'Тактика',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'ses-7',
        date: '2026-08-16',
        time: '18:30',
        groupId: 'group-3',
        coachId: 'coach-1',
        topic: 'Контроль темпа',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'ses-8',
        date: '2026-08-17',
        time: '11:00',
        groupId: 'group-3',
        coachId: 'coach-1',
        topic: 'Матч выходного дня',
        type: 'game',
        place: 'Поле A',
      },
      {
        id: 'ses-9',
        date: '2026-08-14',
        time: '16:30',
        groupId: 'group-2',
        coachId: 'coach-2',
        topic: 'Мини-игра',
        type: 'game',
        place: 'Поле B',
      },
      {
        id: 'hist-1',
        date: '2026-08-10',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Контроль мяча',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-2',
        date: '2026-08-08',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Передачи',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-3',
        date: '2026-08-06',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Игровая практика',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-4',
        date: '2026-08-10',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Контроль мяча',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-5',
        date: '2026-08-08',
        time: '18:00',
        groupId: 'group-1',
        coachId: 'coach-1',
        topic: 'Передачи',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-6',
        date: '2026-08-11',
        time: '16:30',
        groupId: 'group-2',
        coachId: 'coach-2',
        topic: 'Координация',
        type: 'training',
        place: 'Поле B',
      },
      {
        id: 'hist-7',
        date: '2026-08-09',
        time: '18:30',
        groupId: 'group-3',
        coachId: 'coach-1',
        topic: 'Тактика',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-8',
        date: '2026-08-07',
        time: '18:30',
        groupId: 'group-3',
        coachId: 'coach-1',
        topic: 'Удар',
        type: 'training',
        place: 'Поле A',
      },
      {
        id: 'hist-9',
        date: '2026-08-11',
        time: '16:30',
        groupId: 'group-2',
        coachId: 'coach-2',
        topic: 'Координация',
        type: 'training',
        place: 'Поле B',
      },
      {
        id: 'hist-10',
        date: '2026-08-07',
        time: '16:30',
        groupId: 'group-2',
        coachId: 'coach-2',
        topic: 'База',
        type: 'training',
        place: 'Поле B',
      },
    ],
    attendance: [
      { childId: 'child-1', childName: 'Алихан Садыков', sessionId: 'ses-1', date: '2026-08-12', status: 'present' },
      { childId: 'child-1', childName: 'Алихан Садыков', sessionId: 'hist-1', date: '2026-08-10', status: 'present' },
      { childId: 'child-1', childName: 'Алихан Садыков', sessionId: 'hist-2', date: '2026-08-08', status: 'present' },
      { childId: 'child-1', childName: 'Алихан Садыков', sessionId: 'hist-3', date: '2026-08-06', status: 'absent' },
      { childId: 'child-2', childName: 'Дамир Оспанов', sessionId: 'ses-1', date: '2026-08-12', status: 'late' },
      { childId: 'child-2', childName: 'Дамир Оспанов', sessionId: 'hist-4', date: '2026-08-10', status: 'present' },
      { childId: 'child-2', childName: 'Дамир Оспанов', sessionId: 'hist-5', date: '2026-08-08', status: 'absent' },
      { childId: 'child-3', childName: 'Мира Касымова', sessionId: 'ses-3', date: '2026-08-13', status: 'absent' },
      { childId: 'child-3', childName: 'Мира Касымова', sessionId: 'hist-6', date: '2026-08-11', status: 'present' },
      { childId: 'child-4', childName: 'Тимур Ибраев', sessionId: 'ses-2', date: '2026-08-12', status: 'present' },
      { childId: 'child-4', childName: 'Тимур Ибраев', sessionId: 'hist-7', date: '2026-08-09', status: 'present' },
      { childId: 'child-4', childName: 'Тимур Ибраев', sessionId: 'hist-8', date: '2026-08-07', status: 'late' },
      { childId: 'child-6', childName: 'Данияр Садыков', sessionId: 'ses-3', date: '2026-08-13', status: 'present' },
      { childId: 'child-6', childName: 'Данияр Садыков', sessionId: 'hist-9', date: '2026-08-11', status: 'present' },
      { childId: 'child-6', childName: 'Данияр Садыков', sessionId: 'hist-10', date: '2026-08-07', status: 'late' },
    ],
    subscriptions: [
      {
        id: 'sub-1',
        childId: 'child-1',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'active',
        startDate: '2026-08-01',
        validUntil: '2026-08-31',
        totalTrainings: 12,
        attended: 3,
        remainingTrainings: 9,
        priceHistory: [
          {
            id: 'sph-1-0',
            date: '2026-08-01',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-owner-1',
            comment: '',
          },
        ],
      },
      {
        id: 'sub-2',
        childId: 'child-2',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'active',
        startDate: '2026-08-01',
        validUntil: '2026-08-31',
        totalTrainings: 12,
        attended: 2,
        remainingTrainings: 10,
        priceHistory: [
          {
            id: 'sph-2-0',
            date: '2026-08-01',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-owner-1',
            comment: '',
          },
        ],
      },
      {
        id: 'sub-3',
        childId: 'child-3',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'expiring',
        startDate: '2026-07-16',
        validUntil: '2026-08-15',
        totalTrainings: 12,
        attended: 1,
        remainingTrainings: 11,
        priceHistory: [
          {
            id: 'sph-3-0',
            date: '2026-07-16',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-admin-1',
            comment: '',
          },
        ],
      },
      {
        id: 'sub-4',
        childId: 'child-4',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'active',
        startDate: '2026-08-01',
        validUntil: '2026-08-31',
        totalTrainings: 12,
        attended: 3,
        remainingTrainings: 9,
        priceHistory: [
          {
            id: 'sph-4-0',
            date: '2026-08-01',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-owner-1',
            comment: '',
          },
        ],
      },
      {
        id: 'sub-5',
        childId: 'child-5',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'active',
        startDate: '2026-08-01',
        validUntil: '2026-08-31',
        totalTrainings: 12,
        attended: 0,
        remainingTrainings: 12,
        priceHistory: [
          {
            id: 'sph-5-0',
            date: '2026-08-01',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-owner-1',
            comment: '',
          },
        ],
      },
      {
        id: 'sub-6',
        childId: 'child-6',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'active',
        startDate: '2026-08-01',
        validUntil: '2026-08-31',
        totalTrainings: 12,
        attended: 3,
        remainingTrainings: 9,
        priceHistory: [
          {
            id: 'sph-6-0',
            date: '2026-08-01',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-owner-1',
            comment: '',
          },
        ],
      },
      {
        id: 'sub-7',
        childId: 'child-7',
        academyId: 'acad-demo',
        plan: '12 тренировок / месяц',
        price: 30000,
        status: 'active',
        startDate: '2026-08-03',
        validUntil: '2026-09-02',
        totalTrainings: 12,
        attended: 0,
        remainingTrainings: 12,
        priceHistory: [
          {
            id: 'sph-7-0',
            date: '2026-08-03',
            type: 'created',
            oldPrice: null,
            newPrice: 30000,
            changedBy: 'u-admin-1',
            comment: 'После конвертации заявки',
          },
        ],
      },
    ],
    payments: [
      {
        id: 'pay-1',
        childId: 'child-1',
        childName: 'Алихан Садыков',
        parentName: 'Ерлан Садыков',
        subscriptionId: 'sub-1',
        academyId: 'acad-demo',
        amount: 30000,
        date: '2026-08-01',
        method: 'kaspi',
        receivedBy: 'u-admin-1',
        status: 'confirmed',
        comment: 'Полная оплата',
      },
      {
        id: 'pay-2',
        childId: 'child-2',
        childName: 'Дамир Оспанов',
        parentName: 'Асем Оспанова',
        subscriptionId: 'sub-2',
        academyId: 'acad-demo',
        amount: 15000,
        date: '2026-08-02',
        method: 'kaspi',
        receivedBy: 'u-admin-1',
        status: 'confirmed',
        comment: 'Частичная оплата',
      },
      {
        id: 'pay-4a',
        childId: 'child-4',
        childName: 'Тимур Ибраев',
        parentName: 'Сауле Ибраева',
        subscriptionId: 'sub-4',
        academyId: 'acad-demo',
        amount: 10000,
        date: '2026-08-03',
        method: 'card',
        receivedBy: 'u-co-1',
        status: 'confirmed',
        comment: '',
      },
      {
        id: 'pay-4b',
        childId: 'child-4',
        childName: 'Тимур Ибраев',
        parentName: 'Сауле Ибраева',
        subscriptionId: 'sub-4',
        academyId: 'acad-demo',
        amount: 10000,
        date: '2026-08-08',
        method: 'cash',
        receivedBy: 'u-admin-1',
        status: 'confirmed',
        comment: '',
      },
      {
        id: 'pay-4c',
        childId: 'child-4',
        childName: 'Тимур Ибраев',
        parentName: 'Сауле Ибраева',
        subscriptionId: 'sub-4',
        academyId: 'acad-demo',
        amount: 10000,
        date: '2026-08-12',
        method: 'kaspi',
        receivedBy: 'u-admin-1',
        status: 'confirmed',
        comment: 'Закрытие долга',
      },
      {
        id: 'pay-5',
        childId: 'child-5',
        childName: 'Ерсин Төлеу',
        parentName: 'Гүлнар Төлеу',
        subscriptionId: 'sub-5',
        academyId: 'acad-demo',
        amount: 10000,
        date: '2026-08-04',
        method: 'other',
        receivedBy: 'u-owner-1',
        status: 'confirmed',
        comment: 'Частично, филиал Арыс',
      },
      {
        id: 'pay-6',
        childId: 'child-6',
        childName: 'Данияр Садыков',
        parentName: 'Ерлан Садыков',
        subscriptionId: 'sub-6',
        academyId: 'acad-demo',
        amount: 10000,
        date: '2026-08-05',
        method: 'kaspi',
        receivedBy: 'u-admin-1',
        status: 'confirmed',
        comment: 'Частичная оплата за Данияра',
      },
    ],
    expenses: [
      {
        id: 'exp-1',
        title: 'Аренда поля',
        category: 'field',
        amount: 180000,
        date: '2026-08-01',
        comment: 'Август, поле A',
      },
      {
        id: 'exp-2',
        title: 'Футбольные мячи',
        category: 'equipment',
        amount: 45000,
        date: '2026-08-03',
        comment: '10 мячей для групп',
      },
      {
        id: 'exp-3',
        title: 'Форма',
        category: 'equipment',
        amount: 92000,
        date: '2026-08-05',
        comment: 'Комплекты для U10',
      },
      {
        id: 'exp-4',
        title: 'Флаеры',
        category: 'ads',
        amount: 15000,
        date: '2026-08-07',
        comment: 'Раздатка у школ',
      },
      {
        id: 'exp-5',
        title: 'Реклама',
        category: 'ads',
        amount: 35000,
        date: '2026-08-08',
        comment: 'Instagram продвижение',
      },
      {
        id: 'exp-6',
        title: 'Вода',
        category: 'other',
        amount: 8000,
        date: '2026-08-10',
        comment: 'Для тренировок',
      },
    ],
    progress: [
      { childId: 'child-1', skill: 'technique', score: 7, comment: 'Увереннее принимает мяч', date: '2026-08-10' },
      { childId: 'child-1', skill: 'game', score: 6, comment: 'Лучше видит партнёра', date: '2026-08-10' },
      { childId: 'child-1', skill: 'phys', score: 7, comment: 'Выросла скорость', date: '2026-08-10' },
      { childId: 'child-1', skill: 'discipline', score: 8, comment: 'Стабильно выполняет задания', date: '2026-08-10' },
      { childId: 'child-2', skill: 'technique', score: 6, comment: 'Нужен акцент на слабую ногу', date: '2026-08-09' },
      { childId: 'child-2', skill: 'game', score: 6, comment: 'Чаще ищет пас', date: '2026-08-09' },
      { childId: 'child-2', skill: 'phys', score: 7, comment: 'Хорошая выносливость', date: '2026-08-09' },
      { childId: 'child-2', skill: 'discipline', score: 7, comment: 'Слушает тренера', date: '2026-08-09' },
      { childId: 'child-3', skill: 'technique', score: 5, comment: 'Учится приёму', date: '2026-08-08' },
      { childId: 'child-3', skill: 'game', score: 5, comment: 'Пока осторожна в единоборствах', date: '2026-08-08' },
      { childId: 'child-3', skill: 'phys', score: 6, comment: 'Координация растёт', date: '2026-08-08' },
      { childId: 'child-3', skill: 'discipline', score: 8, comment: 'Очень старательная', date: '2026-08-08' },
      { childId: 'child-4', skill: 'technique', score: 8, comment: 'Сильный удар', date: '2026-08-11' },
      { childId: 'child-4', skill: 'game', score: 8, comment: 'Хорошо читает эпизод', date: '2026-08-11' },
      { childId: 'child-4', skill: 'phys', score: 7, comment: 'Стабильная скорость', date: '2026-08-11' },
      { childId: 'child-4', skill: 'discipline', score: 7, comment: 'Лидер в группе', date: '2026-08-11' },
      { childId: 'child-6', skill: 'technique', score: 4, comment: 'Учится принимать мяч', date: '2026-08-05' },
      { childId: 'child-6', skill: 'game', score: 4, comment: 'Пока осторожен в игре', date: '2026-08-05' },
      { childId: 'child-6', skill: 'phys', score: 5, comment: 'Координация растёт', date: '2026-08-05' },
      { childId: 'child-6', skill: 'discipline', score: 7, comment: 'Старается слушать свисток', date: '2026-08-05' },
    ],
    progressHistory: [
      { childId: 'child-1', date: '2026-07-10', technique: 6, game: 5, phys: 6, discipline: 7 },
      { childId: 'child-1', date: '2026-08-10', technique: 7, game: 6, phys: 7, discipline: 8 },
      { childId: 'child-2', date: '2026-07-09', technique: 5, game: 5, phys: 6, discipline: 6 },
      { childId: 'child-2', date: '2026-08-09', technique: 6, game: 6, phys: 7, discipline: 7 },
      { childId: 'child-3', date: '2026-07-08', technique: 4, game: 4, phys: 5, discipline: 7 },
      { childId: 'child-3', date: '2026-08-08', technique: 5, game: 5, phys: 6, discipline: 8 },
      { childId: 'child-4', date: '2026-07-11', technique: 7, game: 7, phys: 7, discipline: 7 },
      { childId: 'child-4', date: '2026-08-11', technique: 8, game: 8, phys: 7, discipline: 7 },
      { childId: 'child-6', date: '2026-07-05', technique: 3, game: 3, phys: 4, discipline: 6 },
      { childId: 'child-6', date: '2026-08-05', technique: 4, game: 4, phys: 5, discipline: 7 },
    ],
    recentResults: [
      {
        childId: 'child-1',
        date: '2026-08-10',
        topic: 'Контроль мяча',
        result: 'Хорошо',
        coachComment: 'Стабильнее держит мяч под давлением.',
      },
      {
        childId: 'child-1',
        date: '2026-08-08',
        topic: 'Передачи',
        result: 'Отлично',
        coachComment: 'Точные короткие передачи.',
      },
      {
        childId: 'child-1',
        date: '2026-08-06',
        topic: 'Игровая практика',
        result: 'Хорошо',
        coachComment: 'Активнее открывался под пас.',
      },
      {
        childId: 'child-6',
        date: '2026-08-11',
        topic: 'Координация',
        result: 'Хорошо',
        coachComment: 'Увереннее меняет направление.',
      },
      {
        childId: 'child-6',
        date: '2026-08-07',
        topic: 'Игровая практика',
        result: 'Нормально',
        coachComment: 'Пока осторожен в единоборствах.',
      },
    ],
    nextGoals: [
      'Работать слабой ногой на приёме',
      'Быстрее принимать решение после паса',
      'Держать позицию при потере мяча',
    ],
    coachComments: [
      'Алихан прогрессирует в контроле мяча — продолжаем в том же темпе.',
      'На ближайших тренировках уделим внимание слабой ноге.',
      'В игре стал смелее, но нужно чаще смотреть вверх перед пасом.',
    ],
  };

  // Demo: attach academyId to legacy records (Shymkent by default).
  (function attachAcademyIds() {
    const SHY = 'acad-demo';
    FA.mockData.children.forEach(function (c) {
      if (!c.academyId) c.academyId = SHY;
    });
    FA.mockData.groups.forEach(function (g) {
      if (!g.academyId) g.academyId = SHY;
    });
    FA.mockData.coaches.forEach(function (c) {
      if (!c.academyId) {
        c.academyId = c.id === 'coach-3' ? 'acad-demo' : SHY;
      }
    });
    FA.mockData.applications.forEach(function (a) {
      if (!a.academyId) {
        const group = FA.mockData.groups.find(function (g) {
          return g.id === a.desiredGroupId;
        });
        a.academyId = (group && group.academyId) || SHY;
      }
    });
    FA.mockData.sessions.forEach(function (s) {
      if (!s.academyId) {
        const group = FA.mockData.groups.find(function (g) {
          return g.id === s.groupId;
        });
        s.academyId = (group && group.academyId) || SHY;
      }
      if (!s.type) s.type = 'training';
    });
    FA.mockData.groups.forEach(function (g) {
      if (g.sessionsPerWeek == null) {
        g.sessionsPerWeek = (g.weekPlan && g.weekPlan.length) || 3;
      }
      if (g.trainingCount == null) g.trainingCount = g.sessionsPerWeek;
      if (g.gameCount == null) g.gameCount = 0;
      if (!Array.isArray(g.weekPlan)) g.weekPlan = [];
    });
    FA.mockData.expenses.forEach(function (e) {
      if (!e.academyId) e.academyId = SHY;
    });
    FA.mockData.subscriptions.forEach(function (s) {
      if (!s.academyId) {
        const child = FA.getChildById
          ? FA.getChildById(s.childId)
          : FA.mockData.children.find(function (c) {
              return c.id === s.childId;
            });
        s.academyId = (child && child.academyId) || SHY;
      }
      if (s.price == null) s.price = 30000;
      if (FA.ensureSubscriptionPriceHistory) FA.ensureSubscriptionPriceHistory(s);
      else if (!Array.isArray(s.priceHistory)) {
        s.priceHistory = [
          {
            id: 'sph-' + s.id + '-0',
            date: s.startDate || '2026-08-01',
            type: 'created',
            oldPrice: null,
            newPrice: Number(s.price) || 0,
            changedBy: 'u-owner-1',
            comment: '',
          },
        ];
      }
    });
    FA.mockData.payments.forEach(function (p) {
      if (!p.academyId) {
        const child = FA.getChildById
          ? FA.getChildById(p.childId)
          : FA.mockData.children.find(function (c) {
              return c.name === p.childName || c.id === p.childId;
            });
        p.academyId = (child && child.academyId) || SHY;
      }
      if (!p.childId && p.childName) {
        const child = FA.mockData.children.find(function (c) {
          return c.name === p.childName;
        });
        if (child) p.childId = child.id;
      }
      if (!p.status || p.status === 'paid' || p.status === 'pending') {
        p.status = 'confirmed';
      }
      if (!p.method) p.method = 'kaspi';
      if (!p.receivedBy) p.receivedBy = 'u-admin-1';
    });
    FA.mockData.attendance.forEach(function (row) {
      if (!row.academyId) {
        const child = FA.mockData.children.find(function (c) {
          return c.id === row.childId;
        });
        row.academyId = (child && child.academyId) || SHY;
      }
    });
    FA.mockData.progress.forEach(function (row) {
      if (!row.academyId) {
        const child = FA.mockData.children.find(function (c) {
          return c.id === row.childId;
        });
        row.academyId = (child && child.academyId) || SHY;
      }
    });
  })();

  FA.getChildById = function (id) {
    if (!id) return null;
    if (FA.getLiveChildById) {
      const live = FA.getLiveChildById(id);
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return FA.mockData.children.find((c) => c.id === id) || null;
  };

  FA.getGroupName = function (groupId) {
    if (!groupId) return '—';
    if (FA.getLiveGroupById) {
      const live = FA.getLiveGroupById(groupId);
      if (live && live.name) return live.name;
    }
    if (FA.liveStore && FA.liveStore.sessionsById) {
      const sids = Object.keys(FA.liveStore.sessionsById);
      for (let i = 0; i < sids.length; i++) {
        const s = FA.liveStore.sessionsById[sids[i]];
        if (s && s.groupId === groupId && s.groupName) return s.groupName;
      }
    }
    if (FA.liveStore && FA.liveStore.childrenById) {
      const ids = Object.keys(FA.liveStore.childrenById);
      for (let i = 0; i < ids.length; i++) {
        const c = FA.liveStore.childrenById[ids[i]];
        if (c && c.groupId === groupId && c.groupName) return c.groupName;
      }
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return String(groupId);
    const group = FA.mockData.groups.find((g) => g.id === groupId);
    return group ? group.name : String(groupId);
  };

  FA.getCoachName = function (coachId) {
    if (!coachId) return '—';
    if (FA.liveStore && FA.liveStore.employeesById && FA.liveStore.employeesById[coachId]) {
      return FA.liveStore.employeesById[coachId].name || String(coachId);
    }
    if (FA.liveStore && FA.liveStore.sessionsById) {
      const sids = Object.keys(FA.liveStore.sessionsById);
      for (let i = 0; i < sids.length; i++) {
        const s = FA.liveStore.sessionsById[sids[i]];
        if (s && s.coachId === coachId && s.coachName) return s.coachName;
      }
    }
    if (FA.liveStore && FA.liveStore.groupsById) {
      const gids = Object.keys(FA.liveStore.groupsById);
      for (let i = 0; i < gids.length; i++) {
        const g = FA.liveStore.groupsById[gids[i]];
        if (g && (g.coachId === coachId || g.coachUserId === coachId) && g.coachName) {
          return g.coachName;
        }
        if (g && Array.isArray(g.coaches)) {
          for (let j = 0; j < g.coaches.length; j++) {
            const link = g.coaches[j];
            const id = link.coachUserId || (link.coach && link.coach.id);
            if (id === coachId && link.coach && link.coach.name) return link.coach.name;
          }
        }
      }
    }
    if (FA.liveStore && FA.liveStore.childrenById) {
      const ids = Object.keys(FA.liveStore.childrenById);
      for (let i = 0; i < ids.length; i++) {
        const c = FA.liveStore.childrenById[ids[i]];
        if (c && c.coachId === coachId && c.coachName) return c.coachName;
      }
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return String(coachId);
    const coach = FA.mockData.coaches.find((c) => c.id === coachId);
    return coach ? coach.name : String(coachId);
  };

  FA.getGroupById = function (id) {
    if (!id) return null;
    if (FA.getLiveGroupById) {
      const live = FA.getLiveGroupById(id);
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      // Parent cannot list groups; synthesize from live child/session names.
      if (FA.liveStore && FA.liveStore.childrenById) {
        const ids = Object.keys(FA.liveStore.childrenById);
        for (let i = 0; i < ids.length; i++) {
          const c = FA.liveStore.childrenById[ids[i]];
          if (c && c.groupId === id) {
            return {
              id: id,
              name: c.groupName || id,
              coachId: c.coachId || null,
              coachName: c.coachName || null,
              _source: 'api',
            };
          }
        }
      }
      return null;
    }
    return FA.mockData.groups.find((g) => g.id === id) || null;
  };

  FA.getCoachById = function (id) {
    if (!id) return null;
    var liveList = FA.getLiveCoaches ? FA.getLiveCoaches(null) : null;
    if (liveList) {
      for (var i = 0; i < liveList.length; i++) {
        if (liveList[i].id === id) return liveList[i];
      }
    }
    if (FA.liveStore && FA.liveStore.employeesById && FA.liveStore.employeesById[id]) {
      var emp = FA.liveStore.employeesById[id];
      var enriched = FA.getLiveCoaches ? FA.getLiveCoaches(null) : [];
      for (var j = 0; j < (enriched || []).length; j++) {
        if (enriched[j].id === id) return enriched[j];
      }
      return {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        phone: emp.phone,
        status: emp.status,
        groupsCount: 0,
        groupNames: [],
        groups: [],
        focus: '—',
        _source: 'api',
      };
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return FA.mockData.coaches.find((c) => c.id === id) || null;
  };

  FA.getApplicationById = function (id) {
    if (!id) return null;
    if (FA.getLiveApplicationById) {
      const live = FA.getLiveApplicationById(id);
      if (live) return live;
    }
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return FA.mockData.applications.find((a) => a.id === id) || null;
  };

  FA.getChildAttendanceStats = function (childId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const liveRows =
      FA.liveStore && FA.liveStore.lastAttendanceQuery != null && Array.isArray(FA.liveStore.attendanceList)
        ? FA.liveStore.attendanceList.filter(function (a) {
            return a.childId === childId;
          })
        : null;
    const raw = liveRows
      ? liveRows
      : apiSession
        ? []
        : FA.mockData.attendance.filter((a) => a.childId === childId);
    const rows = raw
      .map(function (a) {
        const session =
          (FA.liveStore && FA.liveStore.sessionsById && FA.liveStore.sessionsById[a.sessionId]) ||
          (FA.getSessionById ? FA.getSessionById(a.sessionId) : null);
        if (session && (session.status || 'planned') === 'cancelled') return null;
        return {
          id: a.id,
          childId: a.childId,
          sessionId: a.sessionId,
          status: a.status,
          date: a.date || (session && session.date) || '—',
          time: session && session.time ? session.time : '—',
          groupId: session && session.groupId ? session.groupId : null,
          groupName:
            (session && session.groupName) ||
            (session && session.groupId && FA.getGroupName
              ? FA.getGroupName(session.groupId)
              : '') ||
            '—',
          coachName:
            (session && session.coachName) ||
            (session && session.coachId && FA.getCoachName
              ? FA.getCoachName(session.coachId)
              : '') ||
            '—',
        };
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return String(b.date).localeCompare(String(a.date));
      });
    const present = rows.filter((a) => a.status === 'present' || a.status === 'late').length;
    const late = rows.filter((a) => a.status === 'late').length;
    const absent = rows.filter((a) => a.status === 'absent').length;
    const total = rows.length;
    const percent = total ? Math.round((present / total) * 100) : 0;
    return { present: present, late: late, absent: absent, total: total, percent: percent, rows: rows };
  };

  /** Sessions for child's current group (non-cancelled), from liveStore. */
  FA.getSessionsForChild = function (childId) {
    const child = FA.getChildById ? FA.getChildById(childId) : null;
    if (!child || !child.groupId) return [];
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const list =
      FA.liveStore && FA.liveStore.lastSessionsQuery != null && Array.isArray(FA.liveStore.sessionsList)
        ? FA.liveStore.sessionsList
        : apiSession
          ? []
          : FA.mockData.sessions || [];
    return list
      .filter(function (s) {
        if (!s || s.groupId !== child.groupId) return false;
        return (s.status || 'planned') !== 'cancelled';
      })
      .slice()
      .sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      });
  };

  FA.getApplicationForChild = function (childId) {
    if (!childId) return null;
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const list =
      FA.liveStore &&
      FA.liveStore.lastApplicationsQuery != null &&
      Array.isArray(FA.liveStore.applicationsList)
        ? FA.liveStore.applicationsList
        : apiSession
          ? []
          : FA.mockData.applications || [];
    return (
      list.find(function (a) {
        return a && (a.childId === childId || (a.child && a.child.id === childId));
      }) || null
    );
  };

  FA.getChildProgressMap = function (childId) {
    const liveRows = FA.getLiveProgressForChild ? FA.getLiveProgressForChild(childId) : [];
    if (liveRows && liveRows.length) {
      const map = {
        technique: null,
        game: null,
        phys: null,
        discipline: null,
        date: null,
        comment: null,
        coachName: null,
      };
      liveRows.forEach(function (r) {
        if (map.technique == null && r.technique != null) map.technique = r.technique;
        if (map.game == null && r.game != null) map.game = r.game;
        var physVal = r.phys != null ? r.phys : r.physical;
        if (map.phys == null && physVal != null) map.phys = physVal;
        if (map.discipline == null && r.discipline != null) map.discipline = r.discipline;
        if (!map.comment && r.comment) {
          map.comment = r.comment;
          map.date = r.date || map.date;
          map.coachName = r.coachName || map.coachName;
        }
        if (!map.date && r.date) map.date = r.date;
        if (!map.coachName && r.coachName) map.coachName = r.coachName;
      });
      return {
        technique: map.technique != null ? map.technique : 0,
        game: map.game != null ? map.game : 0,
        phys: map.phys != null ? map.phys : 0,
        discipline: map.discipline != null ? map.discipline : 0,
        date: map.date,
        comment: map.comment,
        coachName: map.coachName,
      };
    }
    if (FA.hasLiveProgress && FA.hasLiveProgress()) {
      return { technique: 0, game: 0, phys: 0, discipline: 0 };
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      return { technique: 0, game: 0, phys: 0, discipline: 0 };
    }
    const rows = FA.mockData.progress.filter((p) => p.childId === childId);
    const map = { technique: 0, game: 0, phys: 0, discipline: 0 };
    rows.forEach((row) => {
      map[row.skill] = row.score;
      if (row.comment && !map.comment) {
        map.comment = row.comment;
        map.date = row.date;
      }
    });
    return map;
  };

  FA.PROGRESS_SKILLS = ['technique', 'game', 'phys', 'discipline'];

  FA.progressSkillToField = function (skill) {
    if (skill === 'phys' || skill === 'physical') return 'physical';
    if (skill === 'technique' || skill === 'game' || skill === 'discipline') return skill;
    return null;
  };

  FA.canManageChildProgress = function (user, academyId) {
    if (!user || user.role === 'parent') return false;
    if (user.role === 'owner' || user.role === 'co_owner' || user.role === 'coach') return true;
    if (user.role === 'admin') {
      var orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
      return (user.apiPermissions || []).some(function (p) {
        if (!p || p.code !== 'progress_manage') return false;
        if (!orgId || p.organizationId == null) return true;
        return p.organizationId === orgId;
      });
    }
    return FA.can(user, 'progress', academyId);
  };

  FA.formatProgressDate = function (value) {
    if (!value) return '—';
    var s = String(value).slice(0, 10);
    var parts = s.split('-');
    if (parts.length === 3) return parts[2] + '.' + parts[1] + '.' + parts[0];
    return s;
  };

  FA.formatProgressValidationError = function (err) {
    if (!err) return FA.t('api.validation');
    if (err.clientMessage) return err.clientMessage;
    var details = err.details;
    if (details && details.fieldErrors) {
      var keys = Object.keys(details.fieldErrors);
      for (var i = 0; i < keys.length; i++) {
        var msgs = details.fieldErrors[keys[i]];
        if (msgs && msgs.length) return String(msgs[0]);
      }
    }
    if (details && details.formErrors && details.formErrors.length) {
      return String(details.formErrors[0]);
    }
    if (err.status === 422) return FA.t('api.validation');
    return FA.t((err && err.errorKey) || 'api.error');
  };

  FA.getMonthExpenses = function (yearMonth) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const live =
      FA.liveStore &&
      FA.liveStore.lastExpensesQuery != null &&
      Array.isArray(FA.liveStore.expensesList)
        ? FA.liveStore.expensesList
        : null;
    const list = live ? live : apiSession ? [] : FA.mockData.expenses || [];
    return list.filter(function (e) {
      if ((e.status || 'active') === 'cancelled') return false;
      return String(e.date || e.expenseDate || '').slice(0, 7) === yearMonth;
    });
  };

  FA.getMonthExpenseTotal = function (yearMonth) {
    return FA.getMonthExpenses(yearMonth).reduce(function (sum, e) {
      return sum + Number(e.amount || 0);
    }, 0);
  };

  FA.getExpenseById = function (id) {
    if (!id) return null;
    if (FA.getLiveExpenseById) {
      const live = FA.getLiveExpenseById(id);
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (
      (FA.mockData.expenses || []).find(function (e) {
        return e.id === id;
      }) || null
    );
  };

  FA.addExpense = function (payload) {
    const auth =
      (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
      (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
    const user = auth && auth.user;
    const academyId =
      (payload && payload.academyId) ||
      (user ? FA.getSelectedAcademyId(user) : null) ||
      'acad-demo';
    if (FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
      return { ok: false, errorKey: 'owner.academies.suspendedToast' };
    }
    if (FA.expensesApi && FA.expensesApi.create && user && user.organizations) {
      return { ok: false, errorKey: 'api.error', useApi: true };
    }
    const item = {
      id: 'exp-' + Date.now(),
      title: payload.title,
      category: payload.category,
      amount: Number(payload.amount),
      date: payload.date,
      academyId: academyId,
      comment: payload.comment || '',
    };
    FA.mockData.expenses.unshift(item);
    return item;
  };

  FA.WEEK_DAYS = Object.freeze(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);

  FA.validateGroupSessionCounts = function (sessionsPerWeek, trainingCount, gameCount) {
    const total = Number(sessionsPerWeek);
    const train = Number(trainingCount);
    const game = Number(gameCount);
    if (!Number.isFinite(total) || total < 1) return { ok: false, errorKey: 'owner.groups.invalidTotal' };
    if (!Number.isFinite(train) || train < 0 || !Number.isFinite(game) || game < 0) {
      return { ok: false, errorKey: 'owner.groups.invalidCounts' };
    }
    if (train + game !== total) return { ok: false, errorKey: 'owner.groups.countMismatch' };
    return { ok: true };
  };

  FA.updateGroupSettings = function (groupId, payload) {
    const group = FA.getGroupById(groupId);
    if (!group) return { ok: false, errorKey: 'modal.group.missing' };
    const sessionsPerWeek = Number(payload.sessionsPerWeek);
    const trainingCount = Number(payload.trainingCount);
    const gameCount = Number(payload.gameCount);
    const check = FA.validateGroupSessionCounts(sessionsPerWeek, trainingCount, gameCount);
    if (!check.ok) return check;

    const weekPlan = Array.isArray(payload.weekPlan) ? payload.weekPlan.slice() : [];
    if (weekPlan.length !== sessionsPerWeek) {
      return { ok: false, errorKey: 'owner.groups.planLengthMismatch' };
    }
    const planTrain = weekPlan.filter(function (s) {
      return s.type === 'training';
    }).length;
    const planGame = weekPlan.filter(function (s) {
      return s.type === 'game';
    }).length;
    if (planTrain !== trainingCount || planGame !== gameCount) {
      return { ok: false, errorKey: 'owner.groups.planTypeMismatch' };
    }

    group.sessionsPerWeek = sessionsPerWeek;
    group.trainingCount = trainingCount;
    group.gameCount = gameCount;
    group.weekPlan = weekPlan.map(function (slot) {
      return {
        day: slot.day,
        time: slot.time,
        place: slot.place || group.place || '',
        coachId: slot.coachId || group.coachId,
        type: slot.type === 'game' ? 'game' : 'training',
      };
    });
    group.schedule = weekPlan
      .map(function (slot) {
        return FA.t('day.' + slot.day) + ' ' + slot.time;
      })
      .join(' · ');
    if (weekPlan[0] && weekPlan[0].place) group.place = weekPlan[0].place;
    if (weekPlan[0] && weekPlan[0].coachId) {
      group.coachId = weekPlan[0].coachId;
      group.coachUserId = weekPlan[0].coachId;
    }
    return { ok: true, group: group, persistApi: group._source === 'api' };
  };

  FA.addSession = function (payload) {
    const group = FA.getGroupById(payload.groupId);
    const item = {
      id: 'ses-' + Date.now(),
      date: payload.date,
      time: payload.time,
      groupId: payload.groupId,
      coachId: payload.coachId || (group && group.coachId) || '',
      topic: payload.topic || '',
      type: payload.type === 'game' ? 'game' : 'training',
      place: payload.place || (group && group.place) || '',
      academyId: (group && group.academyId) || payload.academyId || 'acad-demo',
    };
    FA.mockData.sessions.unshift(item);
    return item;
  };

  FA.updateSessionType = function (sessionId, type) {
    const session = FA.mockData.sessions.find(function (s) {
      return s.id === sessionId;
    });
    if (!session) return null;
    session.type = type === 'game' ? 'game' : 'training';
    return session;
  };
})(window.FootballAcademy);
