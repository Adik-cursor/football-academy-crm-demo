/* global FootballAcademy */
(function (FA) {
  const ROLES = FA.ROLES;

  /** Shared management nav (owner / co_owner / admin). Paths filled by prefix. */
  FA.MANAGEMENT_NAV = [
    { id: 'dashboard', labelKey: 'nav.dashboard', suffix: '', permission: null },
    { id: 'academies', labelKey: 'nav.academies', suffix: '/academies', permission: 'academies' },
    { id: 'users', labelKey: 'nav.users', suffix: '/users', permission: 'employees' },
    { id: 'children', labelKey: 'nav.children', suffix: '/children', permission: 'children' },
    { id: 'groups', labelKey: 'nav.groups', suffix: '/groups', permission: 'groups' },
    { id: 'coaches', labelKey: 'nav.coaches', suffix: '/coaches', permission: 'coaches' },
    { id: 'applications', labelKey: 'nav.applications', suffix: '/applications', permission: 'applications' },
    { id: 'schedule', labelKey: 'nav.schedule', suffix: '/schedule', permission: 'schedule' },
    { id: 'attendance', labelKey: 'nav.attendance', suffix: '/attendance', permission: 'attendance' },
    { id: 'subscriptions', labelKey: 'nav.subscriptions', suffix: '/subscriptions', permission: 'subscriptions' },
    { id: 'payments', labelKey: 'nav.payments', suffix: '/payments', permission: 'payments' },
    { id: 'expenses', labelKey: 'nav.expenses', suffix: '/expenses', permission: 'expenses' },
    { id: 'analytics', labelKey: 'nav.analytics', suffix: '/analytics', permission: 'financial_analytics' },
    { id: 'progress', labelKey: 'nav.progress', suffix: '/progress', permission: 'progress' },
    { id: 'tasks', labelKey: 'nav.tasks', suffix: '/tasks', permission: null },
    { id: 'settings', labelKey: 'nav.settings', suffix: '/settings', permission: 'settings' },
  ];

  function buildManagementNav(prefix) {
    return FA.MANAGEMENT_NAV.map(function (item) {
      return {
        id: item.id,
        labelKey: item.labelKey,
        path: prefix + item.suffix,
        permission: item.permission,
      };
    });
  }

  FA.NAV_BY_ROLE = {
    platform_admin: [
      { id: 'academies', labelKey: 'nav.platformAcademies', path: '/platform', permission: null },
      { id: 'users', labelKey: 'nav.platformUsers', path: '/platform/users', permission: null },
      { id: 'audit', labelKey: 'nav.platformAudit', path: '/platform/audit', permission: null },
      { id: 'settings', labelKey: 'nav.platformSettings', path: '/platform/settings', permission: null },
    ],
    [ROLES.OWNER]: buildManagementNav('/owner'),
    [ROLES.CO_OWNER]: buildManagementNav('/co_owner'),
    [ROLES.ADMIN]: buildManagementNav('/admin'),
    [ROLES.COACH]: [
      { id: 'dashboard', labelKey: 'nav.dashboard', path: '/coach', permission: null },
      { id: 'groups', labelKey: 'nav.myGroups', path: '/coach/groups', permission: 'groups' },
      { id: 'children', labelKey: 'nav.myChildren', path: '/coach/children', permission: 'children' },
      { id: 'today', labelKey: 'nav.today', path: '/coach/trainings', permission: 'schedule' },
      { id: 'attendance', labelKey: 'nav.attendance', path: '/coach/attendance', permission: 'attendance' },
      { id: 'progress', labelKey: 'nav.coachProgress', path: '/coach/progress', permission: 'progress' },
      { id: 'tasks', labelKey: 'nav.tasks', path: '/coach/tasks', permission: null },
    ],
    [ROLES.PARENT]: [
      { id: 'dashboard', labelKey: 'nav.dashboard', path: '/parent' },
      { id: 'profile', labelKey: 'nav.childProfile', path: '/parent/child' },
      { id: 'progress', labelKey: 'nav.progress', path: '/parent/progress' },
      { id: 'attendance', labelKey: 'nav.parentAttendance', path: '/parent/attendance' },
      { id: 'subscription', labelKey: 'nav.subscription', path: '/parent/subscription' },
      { id: 'schedule', labelKey: 'nav.schedule', path: '/parent/schedule' },
      { id: 'results', labelKey: 'nav.results', path: '/parent/results' },
      { id: 'goals', labelKey: 'nav.goals', path: '/parent/goals' },
      { id: 'comments', labelKey: 'nav.comments', path: '/parent/comments' },
    ],
  };

  FA.PAGE_ALIASES = {
    trainings: 'today',
    child: 'profile',
    dashboard: 'dashboard',
  };

  FA.defaultPathForRole = function (role) {
    return FA.demoAuth.homePathForRole(role);
  };

  FA.normalizePath = function (path) {
    if (!path || path === '/') return path;
    if (path === '/owner/dashboard') return '/owner';
    if (path === '/co_owner/dashboard') return '/co_owner';
    if (path === '/admin/dashboard') return '/admin';
    if (path === '/coach/dashboard') return '/coach';
    if (path === '/parent/dashboard') return '/parent';
    if (path === '/owner/employees') return '/owner/users';
    if (path === '/co_owner/employees') return '/co_owner/users';
    if (path === '/admin/employees') return '/admin/users';
    if (path === '/coach/today') return '/coach/trainings';
    if (path === '/parent/profile') return '/parent/child';
    return path;
  };

  FA.parseAppPath = function (path) {
    const normalized = FA.normalizePath(path);
    const parts = normalized.split('/').filter(Boolean);
    let role = parts[0] || '';
    // Hash paths use co_owner with underscore — keep as single segment.
    if (parts[0] === 'co_owner') role = 'co_owner';
    if (parts[0] === 'platform') role = 'platform_admin';
    let rawPage = parts[1] || 'dashboard';
    if (
      !parts[1] &&
      (role === 'owner' ||
        role === 'co_owner' ||
        role === 'admin' ||
        role === 'coach' ||
        role === 'parent' ||
        role === 'platform_admin')
    ) {
      rawPage = role === 'platform_admin' ? 'academies' : 'dashboard';
    }
    const pageId = FA.PAGE_ALIASES[rawPage] || rawPage;
    return { role: role, pageId: pageId, path: normalized };
  };

  FA.getNavForUser = function (user) {
    const base = FA.NAV_BY_ROLE[user.role] || [];
    if (user.role === 'parent') return base.slice();
    const academyId = FA.getSelectedAcademyId(user);
    if (user.role === 'coach') {
      return base.filter(function (item) {
        if (!item.permission) return true;
        return FA.can(user, item.permission, academyId);
      });
    }
    if (!FA.isManagementRole(user.role)) return base.slice();
    return base.filter(function (item) {
      if (!item.permission) return true;
      return FA.can(user, item.permission, academyId);
    });
  };

  /** @deprecated use FA.canAccess(user, path, academyId) */
  FA.canAccessPath = function (role, path) {
    const user = { role: role, academyIds: [], permissions: null };
    if (role === 'owner' || role === 'co_owner') {
      return FA.canAccess(
        Object.assign(user, { academyIds: FA.getUserAcademyIds({ role: role }) }),
        path,
        FA.getSelectedAcademyId({ role: role, academyIds: FA.getUserAcademyIds({ role: role }) }),
      );
    }
    return (FA.NAV_BY_ROLE[role] || []).some(function (item) {
      return FA.normalizePath(item.path) === FA.normalizePath(path);
    });
  };

  FA.isForeignRolePath = function (userRole, path) {
    const parsed = FA.parseAppPath(path);
    if (!parsed.role) return false;
    if (
      parsed.role === 'login' ||
      parsed.role === 'denied' ||
      parsed.role === 'no-access' ||
      parsed.role === 'onboarding'
    ) {
      return false;
    }
    // Hash uses /platform/... while role code is platform_admin
    if (userRole === 'platform_admin' && parsed.role === 'platform_admin') return false;
    return parsed.role !== userRole;
  };

  FA.hrefFor = function (user, pageId) {
    const prefix = FA.rolePathPrefix(user.role);
    if (!pageId || pageId === 'dashboard') return '#' + prefix;
    return '#' + prefix + '/' + pageId;
  };
})(window.FootballAcademy);
