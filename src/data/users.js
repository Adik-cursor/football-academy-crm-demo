/* global FootballAcademy */
/**
 * Demo users management: staff (employees) + parents (clients).
 * Staff: role → permissions → academyIds
 * Parent: role → linked childIds → academy (no free permissions)
 */
(function (FA) {
  FA._usersTab = FA._usersTab || 'staff';

  FA.ACCESS_STATUSES = Object.freeze(['active', 'invited', 'blocked']);

  FA.accessStatusLabel = function (status) {
    const code = status || 'active';
    const icon = code === 'blocked' ? '🔴' : code === 'invited' ? '🟡' : '🟢';
    return icon + ' ' + FA.t('accessStatus.' + code);
  };

  FA.canAccessAcademy = function (user, academyId) {
    return FA.userHasAcademyAccess(user, academyId);
  };

  FA.getParentRecordByUserId = function (userId) {
    if (!userId) return null;
    if (FA.liveStore && Array.isArray(FA.liveStore.parentsList)) {
      const live = FA.liveStore.parentsList.find(function (p) {
        return p.userId === userId;
      });
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (FA.mockData.parents || []).find(function (p) {
      return p.userId === userId;
    }) || null;
  };

  FA.getParentById = function (id) {
    if (!id) return null;
    if (FA.getLiveParentById) {
      const live = FA.getLiveParentById(id);
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (FA.mockData.parents || []).find(function (p) {
      return p.id === id;
    }) || null;
  };

  FA.getParentChildIds = function (user) {
    if (!user || user.role !== 'parent') return [];
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    // API-login: only live /api/children ids — never mockData.parents childIds.
    if (apiSession) {
      if (Array.isArray(user.childIds) && user.childIds.length) return user.childIds.slice();
      if (user.childId) return [user.childId];
      return [];
    }
    const rec = FA.getParentRecordByUserId(user.id);
    if (rec && Array.isArray(rec.childIds) && rec.childIds.length) return rec.childIds.slice();
    if (Array.isArray(user.childIds) && user.childIds.length) return user.childIds.slice();
    if (user.childId) return [user.childId];
    return [];
  };

  FA.getParentChildren = function (user) {
    return FA.getParentChildIds(user)
      .map(function (id) {
        return FA.getChildById(id);
      })
      .filter(Boolean);
  };

  /** Parent may only access children linked to their parent record / userId. */
  FA.isChildBelongsToParent = function (userOrParentId, childId) {
    if (!childId) return false;
    if (userOrParentId && typeof userOrParentId === 'object') {
      const user = userOrParentId;
      if (user.role !== 'parent') return false;
      return FA.getParentChildIds(user).indexOf(childId) !== -1;
    }
    const parentId = userOrParentId;
    const parent = FA.getParentById(parentId);
    if (!parent) return false;
    return (parent.childIds || []).indexOf(childId) !== -1;
  };

  FA.ACTIVE_CHILD_STORAGE_KEY = 'fa-active-child';

  FA.getActiveChildId = function (user) {
    const ids = FA.getParentChildIds(user);
    if (!ids.length) return null;
    if (ids.length === 1) return ids[0];
    let saved = null;
    try {
      const raw = localStorage.getItem(FA.ACTIVE_CHILD_STORAGE_KEY);
      const map = raw ? JSON.parse(raw) : {};
      saved = map && user && map[user.id] ? map[user.id] : null;
    } catch (e) {
      saved = null;
    }
    if (saved && ids.indexOf(saved) !== -1) return saved;
    return ids[0];
  };

  /**
   * @returns {{ ok:boolean, activeChildId?:string, errorKey?:string }}
   */
  FA.setActiveChildId = function (user, childId) {
    if (!user || user.role !== 'parent') {
      return { ok: false, errorKey: 'denied.title' };
    }
    if (!FA.isChildBelongsToParent(user, childId)) {
      return { ok: false, errorKey: 'denied.title' };
    }
    try {
      const raw = localStorage.getItem(FA.ACTIVE_CHILD_STORAGE_KEY);
      const map = raw ? JSON.parse(raw) : {};
      map[user.id] = childId;
      localStorage.setItem(FA.ACTIVE_CHILD_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      /* ignore storage errors in demo */
    }
    return { ok: true, activeChildId: childId };
  };

  FA.clearActiveChildId = function (userId) {
    try {
      if (!userId) {
        localStorage.removeItem(FA.ACTIVE_CHILD_STORAGE_KEY);
        return;
      }
      const raw = localStorage.getItem(FA.ACTIVE_CHILD_STORAGE_KEY);
      const map = raw ? JSON.parse(raw) : {};
      delete map[userId];
      localStorage.setItem(FA.ACTIVE_CHILD_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      /* ignore */
    }
  };

  FA.canViewChild = function (user, childId) {
    if (!user || !childId) return false;
    if (user.role === 'owner' || user.role === 'co_owner' || user.role === 'admin') {
      const child = FA.getChildById(childId);
      if (!child) return false;
      if (user.role === 'owner') return true;
      return FA.canAccessAcademy(user, child.academyId);
    }
    if (user.role === 'coach') {
      const child = FA.getChildById(childId);
      if (!child) return false;
      // API coach identity is User.id (matches children.coachUserId / group_coaches)
      const coachKey = user.id || user.coachId;
      if (child.coachId && (child.coachId === coachKey || child.coachId === user.coachId)) {
        return true;
      }
      if (child.groupId && FA.getGroupById) {
        const group = FA.getGroupById(child.groupId);
        if (group) {
          if (group.coachId === coachKey || group.coachUserId === coachKey) return true;
          const coaches = group.coaches || [];
          for (let i = 0; i < coaches.length; i++) {
            const link = coaches[i];
            const id =
              (link && (link.coachUserId || link.coachId)) ||
              (link && link.coach && link.coach.id) ||
              null;
            if (id && id === coachKey) return true;
          }
        }
      }
      // Coach children list from API is already group-scoped
      if (
        child._source === 'api' &&
        FA.liveStore &&
        FA.liveStore.childrenById &&
        FA.liveStore.childrenById[childId]
      ) {
        return true;
      }
      return false;
    }
    if (user.role === 'parent') {
      return FA.isChildBelongsToParent(user, childId);
    }
    return false;
  };

  FA.syncEmployeeToAuthAccount = function (emp) {
    if (!emp || !emp.email) return;
    const acc = FA.DEMO_ACCOUNTS.find(function (a) {
      return a.email && a.email.toLowerCase() === String(emp.email).toLowerCase();
    });
    if (!acc) return;
    acc.name = emp.name;
    acc.role = emp.role;
    acc.academyIds = (emp.academyIds || []).slice();
    acc.status = emp.status || 'active';
    acc.isPrimaryOwner = !!emp.isPrimaryOwner;
    if (emp.role === 'admin') {
      acc.permissions = emp.permissions ? Object.assign({}, emp.permissions) : {};
    }
  };

  FA.syncParentToAuthAccount = function (parent) {
    if (!parent) return;
    if (!parent.userId && !parent.email) return;
    const acc = FA.DEMO_ACCOUNTS.find(function (a) {
      if (parent.userId && a.id === parent.userId) return true;
      return parent.email && a.email && a.email.toLowerCase() === String(parent.email).toLowerCase();
    });
    if (!acc) return;
    acc.name = parent.name;
    acc.status = parent.status || 'active';
    acc.childIds = (parent.childIds || []).slice();
    acc.childId = acc.childIds[0] || acc.childId;
    acc.academyIds = (parent.academyIds || []).slice();
    parent.userId = acc.id;
  };

  FA.updateEmployeePermissions = function (empId, permissions, academyIds) {
    const emp = FA.getEmployeeById(empId);
    if (!emp || emp.role !== 'admin') return { ok: false, errorKey: 'owner.users.notAdmin' };
    emp.permissions = Object.assign({}, permissions || {});
    if (Array.isArray(academyIds)) emp.academyIds = academyIds.slice();
    FA.syncEmployeeToAuthAccount(emp);
    return { ok: true, employee: emp };
  };

  FA.setEmployeeStatus = function (actor, empId, status) {
    const emp = FA.getEmployeeById(empId);
    if (!emp) return { ok: false, errorKey: 'owner.users.missingStaff' };
    if (emp.isPrimaryOwner || emp.role === 'owner' || emp.role === 'co_owner') {
      return { ok: false, errorKey: 'owner.users.cannotBlockOwner' };
    }
    if (!FA.canModifyEmployee(actor, emp) && actor.role !== 'owner' && actor.role !== 'co_owner') {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    if (FA.ACCESS_STATUSES.indexOf(status) === -1) return { ok: false, errorKey: 'owner.users.badStatus' };
    emp.status = status;
    FA.syncEmployeeToAuthAccount(emp);
    return { ok: true, employee: emp };
  };

  FA.setParentStatus = function (parentId, status) {
    const parent = FA.getParentById(parentId);
    if (!parent) return { ok: false, errorKey: 'owner.users.missingParent' };
    if (FA.ACCESS_STATUSES.indexOf(status) === -1) return { ok: false, errorKey: 'owner.users.badStatus' };
    parent.status = status;
    FA.syncParentToAuthAccount(parent);
    return { ok: true, parent: parent };
  };

  FA.inviteParent = function (parentId) {
    const parent = FA.getParentById(parentId);
    if (!parent) return { ok: false, errorKey: 'owner.users.missingParent' };
    if (parent.status === 'blocked') return { ok: false, errorKey: 'owner.users.parentBlocked' };
    parent.status = 'invited';
    parent.inviteSentAt = FA.DEMO_TODAY || '2026-08-12';
    FA.syncParentToAuthAccount(parent);
    return { ok: true, parent: parent };
  };

  FA.linkChildToParent = function (parentId, childId) {
    const parent = FA.getParentById(parentId);
    const child = FA.getChildById(childId);
    if (!parent || !child) return { ok: false, errorKey: 'owner.users.linkFailed' };
    parent.childIds = parent.childIds || [];
    if (parent.childIds.indexOf(childId) === -1) parent.childIds.push(childId);
    child.parentId = parent.id;
    child.parentName = parent.name;
    child.parentPhone = parent.phone;
    if (child.academyId && (!parent.academyIds || parent.academyIds.indexOf(child.academyId) === -1)) {
      parent.academyIds = parent.academyIds || [];
      parent.academyIds.push(child.academyId);
    }
    FA.syncParentToAuthAccount(parent);
    return { ok: true, parent: parent };
  };

  FA.findOrCreateParentFromApplication = function (app, child) {
    // Deprecated auto-merge path — keep for rare callers; prefer resolveParentForClient.
    const phone = String((app && app.parentPhone) || '').trim();
    const name = String((app && app.parentName) || '').trim();
    const matches = FA.findParentsByPhone ? FA.findParentsByPhone(phone) : [];
    let parent = matches[0] || null;
    if (!parent) {
      parent = FA.createParentRecord
        ? FA.createParentRecord({
            name: name || '—',
            phone: phone || '—',
            academyId: child && child.academyId,
            status: 'invited',
          })
        : null;
    }
    if (!parent) return null;
    if (child) FA.linkChildToParent(parent.id, child.id);
    if (parent.status !== 'active' && parent.status !== 'blocked') parent.status = 'invited';
    FA.syncParentToAuthAccount(parent);
    return parent;
  };

  FA.countStaffUsers = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      const live =
        FA.liveStore &&
        FA.liveStore.lastEmployeesQuery != null &&
        Array.isArray(FA.liveStore.employeesList)
          ? FA.liveStore.employeesList
          : [];
      if (!academyId) return live.length;
      const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
      return live.filter(function (e) {
        if ((e.academyIds || []).indexOf(academyId) !== -1) return true;
        if (orgId && (e.organizationIds || []).indexOf(orgId) !== -1) return true;
        return false;
      }).length;
    }
    const list = FA.mockData.employees || [];
    if (!academyId) return list.length;
    return list.filter(function (e) {
      return (e.academyIds || []).indexOf(academyId) !== -1;
    }).length;
  };

  /**
   * Same source of truth as Users → Parents:
   * live GET /api/parents when API session is active; mock only for prototype mode.
   */
  FA.countParentUsers = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      const live =
        FA.liveStore &&
        FA.liveStore.lastParentsQuery != null &&
        Array.isArray(FA.liveStore.parentsList)
          ? FA.liveStore.parentsList
          : [];
      if (!academyId) return live.length;
      const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
      return live.filter(function (p) {
        if ((p.academyIds || []).indexOf(academyId) !== -1) return true;
        if (orgId && (p.academyOrganizationIds || []).indexOf(orgId) !== -1) return true;
        return false;
      }).length;
    }
    const list = FA.mockData.parents || [];
    if (!academyId) return list.length;
    return list.filter(function (p) {
      return (p.academyIds || []).indexOf(academyId) !== -1;
    }).length;
  };

  /** Backend permission codes assignable to Coach from Staff form. */
  FA.COACH_ASSIGNABLE_PERMS = Object.freeze([
    'children_view',
    'groups_view',
    'schedule_view',
    'schedule_edit',
    'attendance_view',
    'attendance_manage',
    'progress_view',
    'progress_manage',
  ]);

  /** UI permission groups for admin editor (children+parents as one row). */
  FA.ADMIN_UI_PERM_ROWS = Object.freeze([
    { id: 'applications', keys: ['applications'] },
    { id: 'childrenParents', keys: ['children', 'parents'] },
    { id: 'groups', keys: ['groups'] },
    { id: 'coaches', keys: ['coaches'] },
    { id: 'schedule', keys: ['schedule'] },
    { id: 'schedule_manage', keys: ['schedule_manage'] },
    { id: 'schedule_edit', keys: ['schedule_edit'] },
    { id: 'attendance', keys: ['attendance'] },
    { id: 'progress', keys: ['progress'] },
    { id: 'subscriptions', keys: ['subscriptions'] },
    { id: 'payments', keys: ['payments'] },
    { id: 'expenses', keys: ['expenses'] },
    { id: 'financial_analytics', keys: ['financial_analytics'] },
    { id: 'employees', keys: ['employees'] },
    { id: 'settings', keys: ['settings'] },
    { id: 'academies', keys: ['academies'] },
  ]);
})(window.FootballAcademy);
