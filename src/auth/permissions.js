/* global FootballAcademy */
/**
 * Demo access control: user → role → permissions → academy access.
 * Replace with server-side checks later; keep the same can() / canAccess() API.
 */
(function (FA) {
  FA.ROLES = Object.assign({}, FA.ROLES || {}, {
    CO_OWNER: 'co_owner',
    ADMIN: 'admin',
  });

  FA.PERMISSION_KEYS = Object.freeze([
    'academies',
    'employees',
    'applications',
    'children',
    'parents',
    'groups',
    'coaches',
    'schedule',
    'schedule_manage',
    'schedule_edit',
    'attendance',
    'progress',
    'subscriptions',
    'payments',
    'expenses',
    'financial_analytics',
    'settings',
  ]);

  function allPermissions(value) {
    const map = {};
    FA.PERMISSION_KEYS.forEach(function (key) {
      map[key] = value;
    });
    return map;
  }

  FA.FULL_PERMISSIONS = Object.freeze(allPermissions(true));

  FA.COACH_PERMISSIONS = Object.freeze(
    Object.assign(allPermissions(false), {
      children: true,
      groups: true,
      schedule: true,
      schedule_edit: true,
      attendance: true,
      progress: true,
    }),
  );

  FA.PARENT_PERMISSIONS = Object.freeze(
    Object.assign(allPermissions(false), {
      children: true,
      schedule: true,
      attendance: true,
      progress: true,
      subscriptions: true,
    }),
  );

  FA.ACADEMY_STORAGE_KEY = 'fa-selected-academy';

  FA.isManagementRole = function (role) {
    return role === 'owner' || role === 'co_owner' || role === 'admin';
  };

  FA.rolePathPrefix = function (role) {
    if (role === 'platform_admin') return '/platform';
    if (role === 'co_owner') return '/co_owner';
    if (role === 'admin') return '/admin';
    if (role === 'coach') return '/coach';
    if (role === 'parent') return '/parent';
    return '/owner';
  };

  FA.getEffectivePermissions = function (user) {
    if (!user) return allPermissions(false);
    if (user.role === 'owner' || user.role === 'co_owner') {
      return Object.assign({}, FA.FULL_PERMISSIONS);
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (user.role === 'admin') {
      return Object.assign(allPermissions(false), user.permissions || {});
    }
    if (user.role === 'coach') {
      // API-login: UserPermission from PostgreSQL (via mapped user.permissions).
      // Demo mode: hardcoded coach defaults.
      if (apiSession) {
        return Object.assign(allPermissions(false), user.permissions || {});
      }
      return Object.assign({}, FA.COACH_PERMISSIONS);
    }
    if (user.role === 'parent') return Object.assign({}, FA.PARENT_PERMISSIONS);
    return allPermissions(false);
  };

  FA.getUserAcademyIds = function (user) {
    if (!user) return [];
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    // API-login: only organizations from /api/me — never expand Owner to all mock academies.
    if (apiSession) {
      if (user.role === 'parent') {
        const ids = FA.getParentChildIds
          ? FA.getParentChildIds(user)
          : user.childIds || (user.childId ? [user.childId] : []);
        const academySet = {};
        ids.forEach(function (cid) {
          const child = FA.getChildById(cid);
          if (child && child.academyId) academySet[child.academyId] = true;
        });
        const fromChildren = Object.keys(academySet);
        if (fromChildren.length) return fromChildren;
      }
      return Array.isArray(user.academyIds) ? user.academyIds.slice() : [];
    }
    if (user.role === 'owner') {
      return (FA.mockData.academies || []).map(function (a) {
        return a.id;
      });
    }
    if (user.role === 'parent') {
      const ids = FA.getParentChildIds ? FA.getParentChildIds(user) : user.childIds || (user.childId ? [user.childId] : []);
      const academySet = {};
      ids.forEach(function (cid) {
        const child = FA.getChildById(cid);
        if (child && child.academyId) academySet[child.academyId] = true;
      });
      const fromChildren = Object.keys(academySet);
      if (fromChildren.length) return fromChildren;
      return Array.isArray(user.academyIds) ? user.academyIds.slice() : [];
    }
    return Array.isArray(user.academyIds) ? user.academyIds.slice() : [];
  };

  FA.userHasAcademyAccess = function (user, academyId) {
    if (!user) return false;
    if (user.role === 'owner') return true;
    if (!academyId) return false;
    return FA.getUserAcademyIds(user).indexOf(academyId) !== -1;
  };

  FA.getSelectedAcademyId = function (user) {
    const allowed = FA.getUserAcademyIds(user);
    if (!allowed.length) return null;
    let saved = null;
    try {
      saved = localStorage.getItem(FA.ACADEMY_STORAGE_KEY);
    } catch (e) {
      saved = null;
    }
    if (saved && allowed.indexOf(saved) !== -1) return saved;
    return allowed[0];
  };

  FA.setSelectedAcademyId = function (user, academyId) {
    if (!user || !academyId) return FA.getSelectedAcademyId(user);
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      var allowed = FA.getUserAcademyIds(user) || [];
      if (allowed.indexOf(academyId) === -1 && user.role !== 'owner') {
        return FA.getSelectedAcademyId(user);
      }
      // Owner may select any org they belong to (UUID), not mock acad-*.
      if (user.role === 'owner' && allowed.length && allowed.indexOf(academyId) === -1) {
        return FA.getSelectedAcademyId(user);
      }
    } else {
      if (!FA.userHasAcademyAccess(user, academyId) && user.role !== 'owner') {
        return FA.getSelectedAcademyId(user);
      }
      if (user.role === 'owner') {
        const exists = (FA.mockData.academies || []).some(function (a) {
          return a.id === academyId;
        });
        if (!exists) return FA.getSelectedAcademyId(user);
      }
    }
    try {
      localStorage.setItem(FA.ACADEMY_STORAGE_KEY, academyId);
    } catch (e) {
      /* ignore */
    }
    return academyId;
  };

  /**
   * Central permission check.
   * @param {object} user
   * @param {string} permission
   * @param {string} [academyId]
   */
  FA.can = function (user, permission, academyId) {
    if (!user || !permission) return false;
    if (academyId && !FA.userHasAcademyAccess(user, academyId) && user.role !== 'owner') {
      return false;
    }
    if (user.role === 'owner') return true;
    const perms = FA.getEffectivePermissions(user);
    return !!perms[permission];
  };

  /**
   * Who may create a child in demo CRM.
   * Owner / Co-owner: yes. Admin: needs children + parents. Coach / Parent: no.
   */
  FA.canAddChild = function (user, academyId) {
    if (!user) return false;
    if (user.role === 'coach' || user.role === 'parent') return false;
    if (academyId && FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
      return false;
    }
    if (user.role === 'owner' || user.role === 'co_owner') {
      return !academyId || FA.userHasAcademyAccess(user, academyId) || user.role === 'owner';
    }
    if (user.role === 'admin') {
      return FA.can(user, 'children', academyId) && FA.can(user, 'parents', academyId);
    }
    return false;
  };

  FA.canManageGroups = function (user, academyId) {
    if (!user) return false;
    if (user.role === 'coach' || user.role === 'parent') return false;
    if (academyId && FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
      return false;
    }
    if (user.role === 'owner' || user.role === 'co_owner') {
      return !academyId || FA.userHasAcademyAccess(user, academyId) || user.role === 'owner';
    }
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    return (user.apiPermissions || []).some(function (p) {
      if (!p || p.code !== 'groups_manage') return false;
      if (!orgId || p.organizationId == null) return true;
      return p.organizationId === orgId;
    });
  };

  /** Map management pageId → permission key (null = always allowed for role home). */
  FA.PAGE_PERMISSION = Object.freeze({
    dashboard: null,
    academies: 'academies',
    employees: 'employees',
    users: 'employees',
    children: 'children',
    groups: 'groups',
    coaches: 'coaches',
    applications: 'applications',
    schedule: 'schedule',
    attendance: 'attendance',
    subscriptions: 'subscriptions',
    payments: 'payments',
    expenses: 'expenses',
    analytics: 'financial_analytics',
    progress: 'progress',
    tasks: null,
    settings: 'settings',
  });

  FA.permissionForPath = function (path) {
    const parsed = FA.parseAppPath(path);
    if (!FA.isManagementRole(parsed.role) && parsed.role !== 'coach' && parsed.role !== 'parent') {
      return null;
    }
    if (parsed.role === 'coach' || parsed.role === 'parent') return null;
    return Object.prototype.hasOwnProperty.call(FA.PAGE_PERMISSION, parsed.pageId)
      ? FA.PAGE_PERMISSION[parsed.pageId]
      : 'settings';
  };

  /**
   * Path-level access (demo stand-in for server guard).
   */
  FA.canAccess = function (user, path, academyId) {
    if (!user) return false;
    const normalized = FA.normalizePath(path);
    if (normalized === '/login' || normalized === '/denied' || normalized === '/no-access' || normalized === '/onboarding') return true;

    const parsed = FA.parseAppPath(normalized);
    if (user.role === 'platform_admin') {
      return parsed.role === 'platform_admin';
    }
    if (parsed.role !== user.role) return false;

    if (user.role === 'parent') {
      return (FA.NAV_BY_ROLE[user.role] || []).some(function (item) {
        return FA.normalizePath(item.path) === normalized;
      });
    }

    if (user.role === 'coach') {
      const academy = academyId || FA.getSelectedAcademyId(user);
      const navItem = (FA.NAV_BY_ROLE.coach || []).find(function (item) {
        return FA.normalizePath(item.path) === normalized;
      });
      if (!navItem) return false;
      if (!navItem.permission) return true;
      return FA.can(user, navItem.permission, academy);
    }

    if (!FA.isManagementRole(user.role)) return false;

    const academy = academyId || FA.getSelectedAcademyId(user);
    const permission = FA.permissionForPath(normalized);
    if (permission == null) return true;
    return FA.can(user, permission, academy);
  };

  /** Co-owner / admin cannot strip primary owner. */
  FA.canModifyEmployee = function (actor, target) {
    if (!actor || !target) return false;
    if (target.isPrimaryOwner) return actor.role === 'owner';
    if (actor.role === 'owner') return true;
    if (actor.role === 'co_owner') {
      if (target.role === 'owner') return false;
      return FA.can(actor, 'employees', FA.getSelectedAcademyId(actor));
    }
    return false;
  };

  FA.canAssignRole = function (actor, role) {
    if (!actor) return false;
    if (role === 'owner') return actor.role === 'owner';
    if (actor.role === 'owner' || actor.role === 'co_owner') return true;
    return false;
  };

  FA.filterByAcademy = function (rows, academyId, field) {
    const key = field || 'academyId';
    if (!academyId) return rows.slice();
    return (rows || []).filter(function (row) {
      return row[key] === academyId;
    });
  };

  FA.getAcademyName = function (academyId) {
    if (!academyId) return '—';
    var orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
    if (FA.liveStore && FA.liveStore.organizationsById) {
      var live =
        FA.liveStore.organizationsById[academyId] ||
        FA.liveStore.organizationsById[orgId];
      if (live && live.name) return live.name;
    }
    var sessionUser =
      FA.authService && FA.authService.getCurrentUser ? FA.authService.getCurrentUser() : null;
    if (sessionUser && Array.isArray(sessionUser.organizations)) {
      for (var i = 0; i < sessionUser.organizations.length; i++) {
        var o = sessionUser.organizations[i];
        if (!o) continue;
        if (o.id === academyId || o.id === orgId) return o.name || academyId;
      }
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return academyId;
    const academy = (FA.mockData.academies || []).find(function (a) {
      return a.id === academyId;
    });
    if (academy) return academy.name;
    return academyId || '—';
  };

  FA.getAcademyById = function (id) {
    if (!id) return null;
    var orgId = FA.toOrganizationId ? FA.toOrganizationId(id) : id;
    if (FA.liveStore && FA.liveStore.organizationsById) {
      var liveOrg =
        FA.liveStore.organizationsById[id] || FA.liveStore.organizationsById[orgId];
      if (liveOrg) {
        return {
          id: FA.toAcademyId ? FA.toAcademyId(liveOrg.id) : liveOrg.id,
          name: liveOrg.name,
          status: liveOrg.status || 'active',
          city: liveOrg.city || '',
          address: liveOrg.address || '',
          phone: liveOrg.phone || '',
          description: liveOrg.description || '',
          organizationId: liveOrg.id,
          createdAt: liveOrg.createdAt || '',
          _source: 'api',
        };
      }
    }
    var sessionUser =
      FA.authService && FA.authService.getCurrentUser ? FA.authService.getCurrentUser() : null;
    if (sessionUser && Array.isArray(sessionUser.organizations)) {
      for (var i = 0; i < sessionUser.organizations.length; i++) {
        var o = sessionUser.organizations[i];
        if (o && (o.id === id || o.id === orgId)) {
          return {
            id: FA.toAcademyId ? FA.toAcademyId(o.id) : o.id,
            name: o.name,
            status: o.status || 'active',
            city: o.city || '',
            address: o.address || '',
            phone: o.phone || '',
            description: o.description || '',
            organizationId: o.id,
            createdAt: o.createdAt || '',
            _source: 'api',
          };
        }
      }
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (FA.mockData.academies || []).find(function (a) {
      return a.id === id;
    }) || null;
  };

  FA.getEmployeeById = function (id) {
    if (!id) return null;
    if (FA.liveStore && FA.liveStore.employeesById && FA.liveStore.employeesById[id]) {
      return FA.liveStore.employeesById[id];
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (FA.mockData.employees || []).find(function (e) {
      return e.id === id;
    }) || null;
  };

  FA.addEmployee = function (payload) {
    const role = payload.role || 'admin';
    const item = {
      id: 'emp-' + Date.now(),
      name: String(payload.name || '').trim(),
      email: String(payload.email || '').trim().toLowerCase(),
      phone: String(payload.phone || '').trim(),
      role: role,
      academyIds: Array.isArray(payload.academyIds) ? payload.academyIds.slice() : [],
      status: payload.status || 'active',
      permissions: role === 'admin' ? Object.assign(allPermissions(false), payload.permissions || {}) : null,
      isPrimaryOwner: false,
    };
    FA.mockData.employees.unshift(item);
    if (typeof FA.syncEmployeeToAuthAccount === 'function') FA.syncEmployeeToAuthAccount(item);
    return item;
  };

  FA.permissionLabel = function (key) {
    return FA.t('perm.' + key);
  };

  FA.employeeStatusLabel = function (status) {
    return FA.t('empStatus.' + status);
  };

  FA.academyStatusLabel = function (status) {
    const code = status === 'paused' ? 'suspended' : status;
    return FA.t('acadStatus.' + code);
  };
})(window.FootballAcademy);
