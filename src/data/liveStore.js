/* global FootballAcademy */
/**
 * In-memory store for PostgreSQL-backed children, parents & groups.
 * Other modules may still use mockData.
 */
(function (FA) {
  FA.liveStore = {
    childrenById: {},
    childrenList: [],
    parentsById: {},
    parentsList: [],
    groupsById: {},
    groupsList: [],
    employeesById: {},
    employeesList: [],
    applicationsById: {},
    applicationsList: [],
    sessionsById: {},
    sessionsList: [],
    schedulesById: {},
    schedulesList: [],
    attendanceById: {},
    attendanceBySessionId: {},
    attendanceList: [],
    subscriptionsById: {},
    subscriptionsList: [],
    paymentsById: {},
    paymentsList: [],
    expensesById: {},
    expensesList: [],
    progressById: {},
    progressList: [],
    progressGoalsById: {},
    organizationsById: {},
    organizationsList: [],
    dashboardAnalytics: null,
    financialAnalytics: null,
    attendanceAnalytics: null,
    lastDashboardAnalyticsQuery: null,
    lastFinancialAnalyticsQuery: null,
    lastAttendanceAnalyticsQuery: null,
    dashboardAnalyticsError: null,
    financialAnalyticsError: null,
    attendanceAnalyticsError: null,
    notificationsById: {},
    notificationsList: [],
    notificationsUnreadCount: 0,
    notificationsMeta: null,
    notificationsError: null,
    lastNotificationsQuery: null,
    tasksById: {},
    tasksList: [],
    tasksMeta: null,
    tasksError: null,
    lastTasksQuery: null,
    attentionItems: [],
    attentionSummary: null,
    attentionError: null,
    lastAttentionQuery: null,
    auditLogsList: [],
    auditLogsMeta: null,
    auditLogsError: null,
    lastAuditLogsQuery: null,
    loadingChildren: false,
    loadingParents: false,
    loadingGroups: false,
    loadingApplications: false,
    loadingSessions: false,
    loadingSchedules: false,
    loadingAttendance: false,
    loadingSubscriptions: false,
    childrenError: null,
    parentsError: null,
    groupsError: null,
    applicationsError: null,
    sessionsError: null,
    schedulesError: null,
    attendanceError: null,
    subscriptionsError: null,
    paymentsError: null,
    expensesError: null,
    progressError: null,
    childrenMeta: null,
    parentsMeta: null,
    groupsMeta: null,
    applicationsMeta: null,
    sessionsMeta: null,
    schedulesMeta: null,
    attendanceMeta: null,
    subscriptionsMeta: null,
    paymentsMeta: null,
    expensesMeta: null,
    progressMeta: null,
    lastChildrenQuery: null,
    lastParentsQuery: null,
    lastGroupsQuery: null,
    lastApplicationsQuery: null,
    lastSessionsQuery: null,
    lastSchedulesQuery: null,
    lastAttendanceQuery: null,
    lastSubscriptionsQuery: null,
    lastPaymentsQuery: null,
    lastExpensesQuery: null,
    lastProgressQuery: null,
  };

  FA.normalizeApiChild = function (raw) {
    if (!raw || !raw.id) return null;
    var firstName = raw.firstName || '';
    var lastName = raw.lastName || '';
    var name = raw.name || [firstName, lastName].filter(Boolean).join(' ').trim();
    var birthDate = raw.birthDate;
    if (birthDate && String(birthDate).indexOf('T') !== -1) {
      birthDate = String(birthDate).slice(0, 10);
    }
    var organizationId = raw.organizationId || null;
    return {
      id: raw.id,
      firstName: firstName,
      lastName: lastName,
      name: name,
      birthDate: birthDate || null,
      gender: raw.gender || null,
      photoUrl: raw.photoUrl || null,
      status: raw.status || 'active',
      age: FA.ageFromBirthDate ? FA.ageFromBirthDate(birthDate) : 0,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      groupId: raw.groupId || null,
      groupName: raw.groupName || null,
      parentName: raw.parentName || null,
      parentPhone: raw.parentPhone || null,
      parentId: raw.parentId || (Array.isArray(raw.parents) && raw.parents[0] && raw.parents[0].id) || null,
      parents: Array.isArray(raw.parents) ? raw.parents : [],
      coachId: raw.coachUserId || raw.coachId || null,
      coachName: raw.coachName || null,
      canArchive: raw.canArchive === true,
      canRestore: raw.canRestore === true,
      canDelete: raw.canDelete === true,
      history: raw.history || null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.normalizeApiParent = function (raw) {
    if (!raw || !raw.id) return null;
    var children = Array.isArray(raw.children)
      ? raw.children.map(function (c) {
          return FA.normalizeApiChild(c) || c;
        })
      : [];
    var childIds = Array.isArray(raw.childIds)
      ? raw.childIds.slice()
      : children.map(function (c) {
          return c.id;
        });
    var orgIds = Array.isArray(raw.academyOrganizationIds) ? raw.academyOrganizationIds : [];
    return {
      id: raw.id,
      userId: raw.userId || null,
      name: raw.name || '',
      phone: raw.phone || '',
      email: raw.email || '',
      status: raw.status || 'active',
      children: children,
      childIds: childIds,
      academyOrganizationIds: orgIds,
      academyIds: orgIds.map(function (id) {
        return FA.toAcademyId ? FA.toAcademyId(id) : id;
      }),
      createdAt: raw.createdAt,
      _source: 'api',
    };
  };

  FA.normalizeApiGroup = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var coaches = Array.isArray(raw.coaches) ? raw.coaches : [];
    var primaryCoach = coaches[0] || null;
    var coachUserId =
      raw.coachUserId ||
      (primaryCoach && (primaryCoach.coachUserId || (primaryCoach.coach && primaryCoach.coach.id))) ||
      null;
    var coachName =
      raw.coachName ||
      (primaryCoach && primaryCoach.coach && primaryCoach.coach.name) ||
      null;
    var members = Array.isArray(raw.members)
      ? raw.members.map(function (m) {
          var child = m && m.child ? FA.normalizeApiChild(m.child) : null;
          if (child && !child.groupId) child.groupId = raw.id;
          return {
            id: m.id,
            childId: m.childId,
            status: m.status,
            child: child,
          };
        })
      : undefined;
    var memberCount =
      raw.memberCount != null
        ? Number(raw.memberCount)
        : raw.childrenCount != null
          ? Number(raw.childrenCount)
          : members
            ? members.length
            : 0;
    var prev =
      FA.liveStore && FA.liveStore.groupsById && FA.liveStore.groupsById[raw.id]
        ? FA.liveStore.groupsById[raw.id]
        : null;
    return {
      id: raw.id,
      name: raw.name || '',
      ageRange: raw.ageCategory || raw.ageRange || '',
      ageCategory: raw.ageCategory || raw.ageRange || null,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      status: raw.status || 'active',
      sessionsPerWeek: raw.sessionsPerWeek,
      trainingCount: raw.trainingCount,
      gameCount: raw.gameCount,
      coachId: coachUserId,
      coachUserId: coachUserId,
      coachName: coachName,
      coaches: coaches,
      members: members,
      childrenCount: memberCount,
      memberCount: memberCount,
      schedule: (prev && prev.schedule) || raw.schedule || '',
      level: (prev && prev.level) || raw.level || '',
      place: (prev && prev.place) || raw.place || '',
      weekPlan: Array.isArray(raw.weekPlan)
        ? raw.weekPlan
        : prev && Array.isArray(prev.weekPlan)
          ? prev.weekPlan
          : [],
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertChild = function (raw) {
    var child = FA.normalizeApiChild(raw);
    if (!child) return null;
    FA.liveStore.childrenById[child.id] = child;
    var list = FA.liveStore.childrenList;
    var idx = list.findIndex(function (c) {
      return c.id === child.id;
    });
    if (idx >= 0) list[idx] = child;
    else list.push(child);
    return child;
  };

  FA.liveStore.setChildren = function (rows, meta) {
    FA.liveStore.childrenList = [];
    FA.liveStore.childrenById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertChild(row);
    });
    FA.liveStore.childrenMeta = meta || null;
    FA.liveStore.childrenError = null;
  };

  FA.liveStore.removeChild = function (id) {
    if (!id) return;
    delete FA.liveStore.childrenById[id];
    FA.liveStore.childrenList = (FA.liveStore.childrenList || []).filter(function (c) {
      return c && c.id !== id;
    });
  };

  FA.liveStore.upsertParent = function (raw) {
    var parent = FA.normalizeApiParent(raw);
    if (!parent) return null;
    FA.liveStore.parentsById[parent.id] = parent;
    var list = FA.liveStore.parentsList;
    var idx = list.findIndex(function (p) {
      return p.id === parent.id;
    });
    if (idx >= 0) list[idx] = parent;
    else list.push(parent);
    // Parent payloads nest sparse child rows (no groupId/coach). Never clobber a
    // richer childrenById record — that broke Edit → group select prefill.
    (parent.children || []).forEach(function (c) {
      if (!c || !c.id) return;
      var incoming = FA.normalizeApiChild(c) || c;
      var prev = FA.liveStore.childrenById[c.id];
      if (!prev) {
        FA.liveStore.childrenById[c.id] = incoming;
        return;
      }
      FA.liveStore.childrenById[c.id] = Object.assign({}, prev, incoming, {
        groupId: incoming.groupId || prev.groupId || null,
        groupName: incoming.groupName || prev.groupName || null,
        coachId: incoming.coachId || prev.coachId || null,
        coachName: incoming.coachName || prev.coachName || null,
        parentId: incoming.parentId || prev.parentId || null,
        parentName: incoming.parentName || prev.parentName || null,
        parentPhone: incoming.parentPhone || prev.parentPhone || null,
        organizationId: incoming.organizationId || prev.organizationId || null,
        academyId: incoming.academyId || prev.academyId || null,
      });
    });
    return parent;
  };

  FA.liveStore.setParents = function (rows, meta) {
    FA.liveStore.parentsList = [];
    FA.liveStore.parentsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertParent(row);
    });
    FA.liveStore.parentsMeta = meta || null;
    FA.liveStore.parentsError = null;
  };

  FA.liveStore.upsertGroup = function (raw) {
    var group = FA.normalizeApiGroup(raw);
    if (!group) return null;
    FA.liveStore.groupsById[group.id] = group;
    var list = FA.liveStore.groupsList;
    var idx = list.findIndex(function (g) {
      return g.id === group.id;
    });
    if (idx >= 0) list[idx] = group;
    else list.push(group);
    return group;
  };

  FA.liveStore.setGroups = function (rows, meta) {
    FA.liveStore.groupsList = [];
    FA.liveStore.groupsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertGroup(row);
    });
    FA.liveStore.groupsMeta = meta || null;
    FA.liveStore.groupsError = null;
  };

  FA.primaryStaffRole = function (roles) {
    var list = Array.isArray(roles) ? roles : [];
    var order = ['owner', 'co_owner', 'admin', 'coach'];
    for (var i = 0; i < order.length; i++) {
      if (list.indexOf(order[i]) !== -1) return order[i];
    }
    return list[0] || null;
  };

  /** Map API permission codes → demo UI permission map for admin editor display. */
  FA.uiPermissionMapFromApi = function (permissions) {
    var map = {};
    if (FA.PERMISSION_KEYS) {
      FA.PERMISSION_KEYS.forEach(function (key) {
        map[key] = false;
      });
    }
    (permissions || []).forEach(function (p) {
      var code = typeof p === 'string' ? p : p && p.code;
      if (!code) return;
      if (code === 'academies_manage') map.academies = true;
      else if (code === 'settings_manage') map.settings = true;
      else if (code === 'financial_analytics_view') map.financial_analytics = true;
      else if (code === 'schedule_edit') map.schedule_edit = true;
      else if (code === 'schedule_view') map.schedule = true;
      else if (code === 'subscription_price_edit') map.subscriptions = true;
      else {
        var base = String(code).replace(/_(view|manage|create|edit)$/, '');
        if (Object.prototype.hasOwnProperty.call(map, base)) map[base] = true;
        if (base === 'parents' && Object.prototype.hasOwnProperty.call(map, 'parents')) {
          map.parents = true;
        }
      }
    });
    return map;
  };

  /** Map demo UI permission map → API permission codes for create/replace. */
  FA.apiPermissionCodesFromUiMap = function (uiMap) {
    var codes = [];
    var map = uiMap || {};
    function add(code) {
      if (codes.indexOf(code) === -1) codes.push(code);
    }
    Object.keys(map).forEach(function (key) {
      if (!map[key]) return;
      if (key === 'academies') add('academies_manage');
      else if (key === 'settings') add('settings_manage');
      else if (key === 'financial_analytics') add('financial_analytics_view');
      else if (key === 'schedule_edit') add('schedule_edit');
      else if (key === 'schedule_manage') {
        add('schedule_view');
        add('schedule_edit');
      } else if (key === 'schedule') add('schedule_view');
      else if (key === 'coaches') {
        add('employees_view');
      } else if (key === 'children') {
        add('children_view');
        add('children_create');
        add('children_edit');
      } else if (key === 'parents') {
        add('parents_view');
        add('parents_manage');
      } else {
        add(key + '_view');
        add(key + '_manage');
      }
    });
    return codes;
  };

  FA.normalizeApiEmployee = function (raw) {
    if (!raw || !raw.id) return null;
    var orgIds = Array.isArray(raw.organizationIds) ? raw.organizationIds.slice() : [];
    var roles = Array.isArray(raw.roles) ? raw.roles.slice() : [];
    var role = FA.primaryStaffRole(roles);
    var groups = Array.isArray(raw.groups)
      ? raw.groups.map(function (g) {
          return {
            id: g.id,
            name: g.name || '',
            organizationId: g.organizationId || null,
            academyId: g.organizationId
              ? FA.toAcademyId
                ? FA.toAcademyId(g.organizationId)
                : g.organizationId
              : null,
            status: g.status || 'active',
            ageCategory: g.ageCategory || null,
            ageRange: g.ageCategory || g.ageRange || null,
          };
        })
      : [];
    var permissions = Array.isArray(raw.permissions) ? raw.permissions : [];
    return {
      id: raw.id,
      name: raw.name || '',
      email: raw.email || '',
      phone: raw.phone || '',
      status: raw.status || 'active',
      roles: roles,
      role: role,
      isPrimaryOwner: roles.indexOf('owner') !== -1,
      organizationIds: orgIds,
      academyIds: orgIds.map(function (id) {
        return FA.toAcademyId ? FA.toAcademyId(id) : id;
      }),
      permissions: permissions,
      permissionsUi: FA.uiPermissionMapFromApi(permissions),
      groups: groups,
      groupsCount: raw.groupsCount != null ? Number(raw.groupsCount) : groups.length,
      groupNames: groups.map(function (g) {
        return g.name;
      }),
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertEmployee = function (raw) {
    var emp = FA.normalizeApiEmployee(raw);
    if (!emp) return null;
    FA.liveStore.employeesById[emp.id] = emp;
    var list = FA.liveStore.employeesList;
    var idx = list.findIndex(function (e) {
      return e.id === emp.id;
    });
    if (idx >= 0) list[idx] = emp;
    else list.push(emp);
    return emp;
  };

  FA.liveStore.setEmployees = function (rows, meta, query) {
    FA.liveStore.employeesList = [];
    FA.liveStore.employeesById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertEmployee(row);
    });
    FA.liveStore.employeesMeta = meta || null;
    FA.liveStore.employeesError = null;
    FA.liveStore.lastEmployeesQuery = query || FA.liveStore.lastEmployeesQuery || {};
  };

  /** Coaches for UI: employees role=coach + GroupCoach from API groups or live groups. */
  FA.getLiveCoaches = function (academyId) {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession) return null;
    if (!FA.liveStore || FA.liveStore.lastEmployeesQuery == null) return [];
    var orgId = academyId && FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    var groups = Array.isArray(FA.liveStore.groupsList) ? FA.liveStore.groupsList : [];
    return (FA.liveStore.employeesList || [])
      .filter(function (e) {
        var roles = e.roles || [];
        if (roles.indexOf('coach') === -1) return false;
        if (!academyId) return true;
        if ((e.academyIds || []).indexOf(academyId) !== -1) return true;
        if (orgId && (e.organizationIds || []).indexOf(orgId) !== -1) return true;
        return false;
      })
      .map(function (e) {
        var coached = [];
        if (Array.isArray(e.groups) && e.groups.length) {
          coached = e.groups.map(function (g) {
            var live = FA.liveStore.groupsById && FA.liveStore.groupsById[g.id];
            return live || g;
          });
        } else {
          coached = groups.filter(function (g) {
            if (g.coachId === e.id || g.coachUserId === e.id) return true;
            var links = g.coaches || [];
            for (var i = 0; i < links.length; i++) {
              var link = links[i];
              var cid =
                (link && (link.coachUserId || (link.coach && link.coach.id))) || null;
              if (cid === e.id) return true;
            }
            return false;
          });
        }
        if (academyId) {
          coached = coached.filter(function (g) {
            return (
              g.academyId === academyId ||
              (orgId && g.organizationId === orgId)
            );
          });
        }
        return {
          id: e.id,
          name: e.name,
          email: e.email,
          phone: e.phone,
          status: e.status,
          role: e.role || 'coach',
          academyId: academyId || (e.academyIds && e.academyIds[0]) || null,
          academyIds: e.academyIds || [],
          organizationIds: e.organizationIds || [],
          groups: coached,
          groupsCount: coached.length,
          groupNames: coached.map(function (g) {
            return g.name;
          }),
          focus: '—',
          experienceYears: null,
          about: '',
          _source: 'api',
        };
      });
  };

  FA.getLiveChildById = function (id) {
    return (FA.liveStore.childrenById && FA.liveStore.childrenById[id]) || null;
  };

  FA.getLiveParentById = function (id) {
    return (FA.liveStore.parentsById && FA.liveStore.parentsById[id]) || null;
  };

  FA.getLiveGroupById = function (id) {
    return (FA.liveStore.groupsById && FA.liveStore.groupsById[id]) || null;
  };

  FA.toUiAppStatus = function (status) {
    if (status === 'attended') return 'visited';
    if (status === 'converted') return 'client';
    return status || 'new';
  };

  FA.toApiAppStatus = function (status) {
    if (status === 'visited') return 'attended';
    if (status === 'client') return 'converted';
    return status;
  };

  FA.toUiAppSource = function (source) {
    if (source === 'walk_in') return 'walkin';
    return source || 'other';
  };

  FA.toApiAppSource = function (source) {
    if (source === 'walkin') return 'walk_in';
    return source || 'other';
  };

  FA.normalizeApiApplication = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var childName = raw.childName || '';
    var parts = String(childName)
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    var childFirstName = raw.childFirstName || (parts.length ? parts[0] : '');
    var childLastName =
      raw.childLastName || (parts.length > 1 ? parts.slice(1).join(' ') : parts.length === 1 ? '' : '');
    var birthDate = raw.childBirthDate;
    if (birthDate && String(birthDate).indexOf('T') !== -1) {
      birthDate = String(birthDate).slice(0, 10);
    }
    var age =
      raw.age != null
        ? Number(raw.age)
        : birthDate && FA.ageFromBirthDate
          ? FA.ageFromBirthDate(birthDate)
          : 0;
    var history = Array.isArray(raw.history)
      ? raw.history.map(function (h) {
          return {
            id: h.id,
            date: h.createdAt || h.date,
            status: FA.toUiAppStatus(h.newStatus || h.status),
            comment: h.comment || null,
            oldStatus: h.oldStatus ? FA.toUiAppStatus(h.oldStatus) : null,
          };
        })
      : [];
    var comments = history
      .filter(function (h) {
        return h.comment;
      })
      .map(function (h) {
        return { id: h.id || 'cmt-' + h.date, date: h.date, text: h.comment };
      });
    var prev =
      FA.liveStore && FA.liveStore.applicationsById && FA.liveStore.applicationsById[raw.id]
        ? FA.liveStore.applicationsById[raw.id]
        : null;
    if (!history.length && prev && Array.isArray(prev.history)) history = prev.history;
    if (!comments.length && prev && Array.isArray(prev.comments) && !Array.isArray(raw.history)) {
      comments = prev.comments;
    }
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      parentId: raw.parentId || null,
      childId: raw.childId || null,
      parentName: raw.parentName || '',
      parentPhone: raw.parentPhone || '',
      childName: childName || [childFirstName, childLastName].filter(Boolean).join(' '),
      childFirstName: childFirstName,
      childLastName: childLastName,
      childBirthDate: birthDate || null,
      age: age,
      desiredGroupId: raw.desiredGroupId || null,
      desiredGroupName: raw.desiredGroupName || null,
      source: FA.toUiAppSource(raw.source),
      status: FA.toUiAppStatus(raw.status),
      comment: raw.comment || '',
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      history: history,
      comments: comments,
      _source: 'api',
    };
  };

  FA.liveStore.upsertApplication = function (raw) {
    var app = FA.normalizeApiApplication(raw);
    if (!app) return null;
    FA.liveStore.applicationsById[app.id] = app;
    var list = FA.liveStore.applicationsList;
    var idx = list.findIndex(function (a) {
      return a.id === app.id;
    });
    if (idx >= 0) list[idx] = app;
    else list.push(app);
    return app;
  };

  FA.liveStore.setApplications = function (rows, meta) {
    FA.liveStore.applicationsList = [];
    FA.liveStore.applicationsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertApplication(row);
    });
    FA.liveStore.applicationsMeta = meta || null;
    FA.liveStore.applicationsError = null;
  };

  FA.getLiveApplicationById = function (id) {
    return (FA.liveStore.applicationsById && FA.liveStore.applicationsById[id]) || null;
  };

  FA.toUiSessionStatus = function (status) {
    if (status === 'scheduled' || status === 'completed') return 'planned';
    if (status === 'cancelled') return 'cancelled';
    if (status === 'rescheduled') return 'rescheduled';
    return status || 'planned';
  };

  FA.toApiSessionStatus = function (status) {
    if (status === 'planned' || status === 'rescheduled') return 'scheduled';
    if (status === 'cancelled') return 'cancelled';
    if (status === 'completed') return 'completed';
    return status || 'scheduled';
  };

  FA.addHourToTime = function (timeStr) {
    var parts = String(timeStr || '00:00').split(':');
    var h = Number(parts[0]) || 0;
    var m = Number(parts[1]) || 0;
    h = (h + 1) % 24;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  };

  FA.normalizeApiSession = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var startTime = raw.startTime || raw.time || null;
    if (startTime && String(startTime).length > 5) startTime = String(startTime).slice(0, 5);
    var endTime = raw.endTime || null;
    if (endTime && String(endTime).length > 5) endTime = String(endTime).slice(0, 5);
    var prev =
      FA.liveStore && FA.liveStore.sessionsById && FA.liveStore.sessionsById[raw.id]
        ? FA.liveStore.sessionsById[raw.id]
        : null;
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      groupId: raw.groupId || null,
      groupName: raw.groupName || (prev && prev.groupName) || null,
      scheduleId: raw.scheduleId || null,
      coachId: raw.coachId || null,
      coachName: raw.coachName || (prev && prev.coachName) || null,
      date: raw.date || null,
      time: startTime,
      startTime: startTime,
      endTime: endTime,
      place: raw.field || raw.place || null,
      field: raw.field || raw.place || null,
      type: raw.type || 'training',
      status: FA.toUiSessionStatus(raw.status),
      apiStatus: raw.status || 'scheduled',
      topic: raw.topic || (prev && prev.topic) || '',
      changeHistory: Array.isArray(raw.changeHistory)
        ? raw.changeHistory
        : prev && Array.isArray(prev.changeHistory)
          ? prev.changeHistory
          : [],
      previousDate: raw.previousDate || (prev && prev.previousDate) || null,
      previousTime: raw.previousTime || (prev && prev.previousTime) || null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertSession = function (raw) {
    var session = FA.normalizeApiSession(raw);
    if (!session) return null;
    FA.liveStore.sessionsById[session.id] = session;
    var list = FA.liveStore.sessionsList;
    var idx = list.findIndex(function (s) {
      return s.id === session.id;
    });
    if (idx >= 0) list[idx] = session;
    else list.push(session);
    return session;
  };

  FA.liveStore.setSessions = function (rows, meta) {
    FA.liveStore.sessionsList = [];
    FA.liveStore.sessionsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertSession(row);
    });
    FA.liveStore.sessionsMeta = meta || null;
    FA.liveStore.sessionsError = null;
  };

  FA.getLiveSessionById = function (id) {
    return (FA.liveStore.sessionsById && FA.liveStore.sessionsById[id]) || null;
  };

  FA.normalizeApiSchedule = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var startTime = raw.startTime || null;
    if (startTime && String(startTime).length > 5) startTime = String(startTime).slice(0, 5);
    var endTime = raw.endTime || null;
    if (endTime && String(endTime).length > 5) endTime = String(endTime).slice(0, 5);
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      groupId: raw.groupId || null,
      groupName: raw.groupName || null,
      coachId: raw.coachId || null,
      coachName: raw.coachName || null,
      dayOfWeek: raw.dayOfWeek,
      startTime: startTime,
      endTime: endTime,
      place: raw.field || raw.place || null,
      field: raw.field || raw.place || null,
      type: raw.type || 'training',
      status: raw.status || 'active',
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertSchedule = function (raw) {
    var schedule = FA.normalizeApiSchedule(raw);
    if (!schedule) return null;
    FA.liveStore.schedulesById[schedule.id] = schedule;
    var list = FA.liveStore.schedulesList;
    var idx = list.findIndex(function (s) {
      return s.id === schedule.id;
    });
    if (idx >= 0) list[idx] = schedule;
    else list.push(schedule);
    return schedule;
  };

  FA.liveStore.setSchedules = function (rows, meta) {
    FA.liveStore.schedulesList = [];
    FA.liveStore.schedulesById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertSchedule(row);
    });
    FA.liveStore.schedulesMeta = meta || null;
    FA.liveStore.schedulesError = null;
  };

  FA.getLiveScheduleById = function (id) {
    return (FA.liveStore.schedulesById && FA.liveStore.schedulesById[id]) || null;
  };

  FA.normalizeApiAttendance = function (raw, sessionIdHint) {
    if (!raw) return null;
    var sessionId = raw.sessionId || sessionIdHint || null;
    var child = raw.child || null;
    var childId = raw.childId || (child && child.id) || null;
    if (!sessionId || !childId) return null;
    var childName =
      raw.childName ||
      (child
        ? [child.firstName, child.lastName].filter(Boolean).join(' ').trim()
        : '') ||
      '';
    var session =
      (FA.liveStore.sessionsById && FA.liveStore.sessionsById[sessionId]) || null;
    var organizationId =
      raw.organizationId || (session && session.organizationId) || null;
    return {
      id: raw.id || sessionId + ':' + childId,
      sessionId: sessionId,
      childId: childId,
      childName: childName,
      status: raw.status || 'absent',
      markedBy: raw.markedBy || null,
      date: raw.date || (session && session.date) || null,
      organizationId: organizationId,
      academyId: FA.toAcademyId
        ? FA.toAcademyId(organizationId)
        : session && session.academyId
          ? session.academyId
          : organizationId,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertAttendance = function (raw, sessionIdHint) {
    var row = FA.normalizeApiAttendance(raw, sessionIdHint);
    if (!row) return null;
    FA.liveStore.attendanceById[row.id] = row;
    var bySession = FA.liveStore.attendanceBySessionId[row.sessionId] || [];
    var idx = bySession.findIndex(function (a) {
      return a.childId === row.childId;
    });
    if (idx >= 0) bySession[idx] = row;
    else bySession.push(row);
    FA.liveStore.attendanceBySessionId[row.sessionId] = bySession;
    FA.liveStore.rebuildAttendanceList();
    return row;
  };

  FA.liveStore.setSessionAttendance = function (sessionId, rows) {
    if (!sessionId) return;
    var prev = FA.liveStore.attendanceBySessionId[sessionId] || [];
    prev.forEach(function (r) {
      if (r && r.id) delete FA.liveStore.attendanceById[r.id];
    });
    FA.liveStore.attendanceBySessionId[sessionId] = [];
    (rows || []).forEach(function (raw) {
      var row = FA.normalizeApiAttendance(raw, sessionId);
      if (!row) return;
      FA.liveStore.attendanceById[row.id] = row;
      FA.liveStore.attendanceBySessionId[sessionId].push(row);
    });
    FA.liveStore.rebuildAttendanceList();
  };

  FA.liveStore.getSessionAttendance = function (sessionId) {
    return (FA.liveStore.attendanceBySessionId[sessionId] || []).slice();
  };

  FA.liveStore.rebuildAttendanceList = function () {
    var list = [];
    var map = FA.liveStore.attendanceBySessionId || {};
    Object.keys(map).forEach(function (sid) {
      (map[sid] || []).forEach(function (row) {
        list.push(row);
      });
    });
    list.sort(function (a, b) {
      var da = String(a.date || '');
      var db = String(b.date || '');
      if (da !== db) return db.localeCompare(da);
      return String(a.childName || '').localeCompare(String(b.childName || ''));
    });
    FA.liveStore.attendanceList = list;
    FA.liveStore.attendanceError = null;
  };

  FA.getLiveAttendanceByChild = function (childId) {
    return (FA.liveStore.attendanceList || []).filter(function (a) {
      return a.childId === childId;
    });
  };

  FA.normalizeApiSubscription = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var price = Number(raw.price) || 0;
    var paid =
      raw.paid != null
        ? Number(raw.paid)
        : raw.paidAmount != null
          ? Number(raw.paidAmount)
          : 0;
    var debt =
      raw.debt != null ? Number(raw.debt) : Math.max(0, price - paid);
    var used =
      raw.usedTrainings != null
        ? Number(raw.usedTrainings)
        : raw.attended != null
          ? Number(raw.attended)
          : 0;
    var remaining =
      raw.remainingTrainings != null
        ? Number(raw.remainingTrainings)
        : Math.max(0, (Number(raw.totalTrainings) || 0) - used);
    var startDate = raw.startDate;
    if (startDate && String(startDate).indexOf('T') !== -1) {
      startDate = String(startDate).slice(0, 10);
    }
    var endDate = raw.endDate || raw.validUntil;
    if (endDate && String(endDate).indexOf('T') !== -1) {
      endDate = String(endDate).slice(0, 10);
    }
    var prev =
      FA.liveStore && FA.liveStore.subscriptionsById && FA.liveStore.subscriptionsById[raw.id]
        ? FA.liveStore.subscriptionsById[raw.id]
        : null;
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      childId: raw.childId,
      childName: raw.childName || (prev && prev.childName) || null,
      name: raw.name || raw.plan || '',
      plan: raw.plan || raw.name || '',
      totalTrainings: Number(raw.totalTrainings) || 0,
      price: price,
      paid: paid,
      paidAmount: paid,
      debt: debt,
      usedTrainings: used,
      attended: used,
      remainingTrainings: remaining,
      startDate: startDate || null,
      endDate: endDate || null,
      validUntil: endDate || null,
      status: raw.status || 'active',
      priceHistory: Array.isArray(raw.priceHistory)
        ? raw.priceHistory
        : prev && Array.isArray(prev.priceHistory)
          ? prev.priceHistory
          : [],
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertSubscription = function (raw) {
    var sub = FA.normalizeApiSubscription(raw);
    if (!sub) return null;
    FA.liveStore.subscriptionsById[sub.id] = sub;
    var list = FA.liveStore.subscriptionsList;
    var idx = list.findIndex(function (s) {
      return s.id === sub.id;
    });
    if (idx >= 0) list[idx] = sub;
    else list.push(sub);
    return sub;
  };

  FA.liveStore.setSubscriptions = function (rows, meta) {
    FA.liveStore.subscriptionsList = [];
    FA.liveStore.subscriptionsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertSubscription(row);
    });
    FA.liveStore.subscriptionsMeta = meta || null;
    FA.liveStore.subscriptionsError = null;
  };

  FA.getLiveSubscriptionById = function (id) {
    return (FA.liveStore.subscriptionsById && FA.liveStore.subscriptionsById[id]) || null;
  };

  FA.normalizeApiPayment = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var paidAt = raw.paidAt || raw.date || null;
    var date = raw.date || null;
    if (!date && paidAt && String(paidAt).indexOf('T') !== -1) {
      date = String(paidAt).slice(0, 10);
    } else if (!date && paidAt) {
      date = String(paidAt).slice(0, 10);
    }
    var status = raw.status || 'confirmed';
    if (status === 'refunded') status = 'refund';
    var method = raw.method || 'other';
    if (method === 'bank_transfer') method = 'transfer';
    var prev =
      FA.liveStore && FA.liveStore.paymentsById && FA.liveStore.paymentsById[raw.id]
        ? FA.liveStore.paymentsById[raw.id]
        : null;
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      subscriptionId: raw.subscriptionId,
      childId: raw.childId,
      parentId: raw.parentId || null,
      amount: Number(raw.amount) || 0,
      method: method,
      status: status,
      receivedBy: raw.receivedBy || null,
      receivedByName: raw.receivedByName || (prev && prev.receivedByName) || null,
      comment: raw.comment || '',
      paidAt: paidAt,
      date: date,
      childName: raw.childName || (prev && prev.childName) || null,
      parentName: raw.parentName || (prev && prev.parentName) || null,
      subscriptionName: raw.subscriptionName || (prev && prev.subscriptionName) || null,
      createdAt: raw.createdAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertPayment = function (raw) {
    var payment = FA.normalizeApiPayment(raw);
    if (!payment) return null;
    FA.liveStore.paymentsById[payment.id] = payment;
    var list = FA.liveStore.paymentsList;
    var idx = list.findIndex(function (p) {
      return p.id === payment.id;
    });
    if (idx >= 0) list[idx] = payment;
    else list.unshift(payment);
    return payment;
  };

  FA.liveStore.setPayments = function (rows, meta) {
    FA.liveStore.paymentsList = [];
    FA.liveStore.paymentsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertPayment(row);
    });
    FA.liveStore.paymentsMeta = meta || null;
    FA.liveStore.paymentsError = null;
  };

  FA.getLivePaymentById = function (id) {
    return (FA.liveStore.paymentsById && FA.liveStore.paymentsById[id]) || null;
  };

  FA.normalizeApiExpense = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var date = raw.date || raw.expenseDate || null;
    if (date && String(date).indexOf('T') !== -1) {
      date = String(date).slice(0, 10);
    }
    var description = raw.description || raw.title || raw.comment || '';
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      category: raw.category || 'other',
      amount: Number(raw.amount) || 0,
      description: description,
      title: raw.title || description,
      comment: raw.comment || description,
      expenseDate: date,
      date: date,
      status: raw.status || 'active',
      createdBy: raw.createdBy || null,
      createdByName: raw.createdByName || null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      _source: 'api',
    };
  };

  FA.liveStore.upsertExpense = function (raw) {
    var expense = FA.normalizeApiExpense(raw);
    if (!expense) return null;
    FA.liveStore.expensesById[expense.id] = expense;
    var list = FA.liveStore.expensesList;
    var idx = list.findIndex(function (e) {
      return e.id === expense.id;
    });
    if (idx >= 0) list[idx] = expense;
    else list.unshift(expense);
    return expense;
  };

  FA.liveStore.setExpenses = function (rows, meta) {
    FA.liveStore.expensesList = [];
    FA.liveStore.expensesById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertExpense(row);
    });
    FA.liveStore.expensesMeta = meta || null;
    FA.liveStore.expensesError = null;
  };

  FA.getLiveExpenseById = function (id) {
    return (FA.liveStore.expensesById && FA.liveStore.expensesById[id]) || null;
  };

  FA.normalizeApiProgressGoal = function (raw) {
    if (!raw || !raw.id) return null;
    var createdAt = raw.createdAt || null;
    var date = raw.date || null;
    if (!date && createdAt && String(createdAt).indexOf('T') !== -1) {
      date = String(createdAt).slice(0, 10);
    }
    return {
      id: raw.id,
      progressRecordId: raw.progressRecordId || null,
      title: raw.title || '',
      description: raw.description || null,
      status: raw.status || 'active',
      createdAt: createdAt,
      completedAt: raw.completedAt || null,
      date: date,
      _source: 'api',
    };
  };

  FA.normalizeApiProgress = function (raw) {
    if (!raw || !raw.id) return null;
    var organizationId = raw.organizationId || null;
    var createdAt = raw.createdAt || null;
    var date = raw.date || null;
    if (!date && createdAt && String(createdAt).indexOf('T') !== -1) {
      date = String(createdAt).slice(0, 10);
    }
    var goals = Array.isArray(raw.goals)
      ? raw.goals.map(FA.normalizeApiProgressGoal).filter(Boolean)
      : [];
    return {
      id: raw.id,
      organizationId: organizationId,
      academyId: FA.toAcademyId ? FA.toAcademyId(organizationId) : organizationId,
      childId: raw.childId,
      childName: raw.childName || null,
      coachId: raw.coachId || null,
      coachName: raw.coachName || null,
      sessionFrom: raw.sessionFrom != null ? raw.sessionFrom : null,
      sessionTo: raw.sessionTo != null ? raw.sessionTo : null,
      technique: raw.technique != null ? Number(raw.technique) : null,
      game: raw.game != null ? Number(raw.game) : null,
      physical: raw.physical != null ? Number(raw.physical) : raw.phys != null ? Number(raw.phys) : null,
      phys: raw.phys != null ? Number(raw.phys) : raw.physical != null ? Number(raw.physical) : null,
      discipline: raw.discipline != null ? Number(raw.discipline) : null,
      comment: raw.comment || null,
      createdAt: createdAt,
      date: date,
      goals: goals,
      _source: 'api',
    };
  };

  FA.liveStore.upsertProgressGoal = function (raw) {
    var goal = FA.normalizeApiProgressGoal(raw);
    if (!goal) return null;
    FA.liveStore.progressGoalsById[goal.id] = goal;
    if (goal.progressRecordId && FA.liveStore.progressById[goal.progressRecordId]) {
      var record = FA.liveStore.progressById[goal.progressRecordId];
      var goals = Array.isArray(record.goals) ? record.goals.slice() : [];
      var gIdx = goals.findIndex(function (g) {
        return g.id === goal.id;
      });
      if (gIdx >= 0) goals[gIdx] = goal;
      else goals.push(goal);
      record.goals = goals;
      FA.liveStore.progressById[goal.progressRecordId] = record;
      var pIdx = FA.liveStore.progressList.findIndex(function (p) {
        return p.id === record.id;
      });
      if (pIdx >= 0) FA.liveStore.progressList[pIdx] = record;
    }
    return goal;
  };

  FA.liveStore.upsertProgress = function (raw) {
    var progress = FA.normalizeApiProgress(raw);
    if (!progress) return null;
    FA.liveStore.progressById[progress.id] = progress;
    var list = FA.liveStore.progressList;
    var idx = list.findIndex(function (p) {
      return p.id === progress.id;
    });
    if (idx >= 0) list[idx] = progress;
    else list.unshift(progress);
    (progress.goals || []).forEach(function (g) {
      FA.liveStore.progressGoalsById[g.id] = g;
    });
    return progress;
  };

  FA.liveStore.setProgress = function (rows, meta) {
    FA.liveStore.progressList = [];
    FA.liveStore.progressById = {};
    FA.liveStore.progressGoalsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertProgress(row);
    });
    FA.liveStore.progressMeta = meta || null;
    FA.liveStore.progressError = null;
  };

  FA.getLiveProgressById = function (id) {
    return (FA.liveStore.progressById && FA.liveStore.progressById[id]) || null;
  };

  FA.getLiveProgressForChild = function (childId) {
    if (!childId || !FA.liveStore || !Array.isArray(FA.liveStore.progressList)) return [];
    return FA.liveStore.progressList
      .filter(function (p) {
        return p.childId === childId;
      })
      .slice()
      .sort(function (a, b) {
        return String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || ''));
      });
  };

  FA.hasLiveProgress = function () {
    // True only after a full Progress page list() (not child-card upsert).
    var q = FA.liveStore && FA.liveStore.lastProgressQuery;
    return !!(q && !q.childId);
  };

  FA.getChildProgressGoals = function (childId) {
    var records = FA.getLiveProgressForChild ? FA.getLiveProgressForChild(childId) : [];
    var out = [];
    records.forEach(function (r) {
      (r.goals || []).forEach(function (g) {
        out.push({
          id: g.id,
          title: g.title,
          description: g.description,
          status: g.status,
          date: g.date || r.date,
          completedAt: g.completedAt,
          progressRecordId: g.progressRecordId || r.id,
          childId: childId,
        });
      });
    });
    return out;
  };

  FA.getChildProgressComments = function (childId) {
    return (FA.getLiveProgressForChild ? FA.getLiveProgressForChild(childId) : [])
      .filter(function (r) {
        return !!(r.comment && String(r.comment).trim());
      })
      .map(function (r) {
        return {
          id: r.id,
          date: r.date,
          author: r.coachName || null,
          comment: r.comment,
          childId: childId,
        };
      });
  };

  FA.liveStore.setOrganizations = function (list) {
    FA.liveStore.organizationsById = {};
    FA.liveStore.organizationsList = [];
    (list || []).forEach(function (raw) {
      if (!raw || !raw.id) return;
      FA.liveStore.organizationsById[raw.id] = raw;
      FA.liveStore.organizationsList.push(raw);
    });
  };

  FA.liveStore.upsertOrganization = function (raw) {
    if (!raw || !raw.id) return null;
    var prev = FA.liveStore.organizationsById[raw.id] || {};
    var next = Object.assign({}, prev, raw);
    FA.liveStore.organizationsById[raw.id] = next;
    var idx = FA.liveStore.organizationsList.findIndex(function (o) {
      return o.id === raw.id;
    });
    if (idx >= 0) FA.liveStore.organizationsList[idx] = next;
    else FA.liveStore.organizationsList.push(next);
    return next;
  };

  FA.liveStore.upsertNotification = function (raw) {
    if (!raw || !raw.id) return null;
    var row = Object.assign({}, raw, { unread: !raw.readAt });
    FA.liveStore.notificationsById[row.id] = row;
    var list = FA.liveStore.notificationsList;
    var idx = list.findIndex(function (n) {
      return n.id === row.id;
    });
    if (idx >= 0) list[idx] = row;
    else list.unshift(row);
    FA.liveStore.notificationsUnreadCount = list.filter(function (n) {
      return !n.readAt;
    }).length;
    return row;
  };

  FA.liveStore.setNotifications = function (rows, meta) {
    FA.liveStore.notificationsList = [];
    FA.liveStore.notificationsById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertNotification(row);
    });
    FA.liveStore.notificationsMeta = meta || null;
    FA.liveStore.notificationsError = null;
  };

  FA.liveStore.upsertTask = function (raw) {
    if (!raw || !raw.id) return null;
    FA.liveStore.tasksById[raw.id] = raw;
    var list = FA.liveStore.tasksList;
    var idx = list.findIndex(function (t) {
      return t.id === raw.id;
    });
    if (idx >= 0) list[idx] = raw;
    else list.unshift(raw);
    return raw;
  };

  FA.liveStore.setTasks = function (rows, meta) {
    FA.liveStore.tasksList = [];
    FA.liveStore.tasksById = {};
    (rows || []).forEach(function (row) {
      FA.liveStore.upsertTask(row);
    });
    FA.liveStore.tasksMeta = meta || null;
    FA.liveStore.tasksError = null;
  };

  FA.getLiveTasks = function () {
    return (FA.liveStore && FA.liveStore.tasksList) || [];
  };

  FA.getLiveNotifications = function () {
    return (FA.liveStore && FA.liveStore.notificationsList) || [];
  };

  FA.getLiveAttention = function () {
    return (FA.liveStore && FA.liveStore.attentionItems) || [];
  };
})(window.FootballAcademy);
