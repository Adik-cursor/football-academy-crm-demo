/* global FootballAcademy */
/**
 * PUBLIC DEMO accounts — synthetic only. No real passwords used for login
 * (role switcher selects an account by email without password).
 */
(function (FA) {
  const ROLES = FA.ROLES;
  const SESSION_KEY = 'fa-demo-session';
  const LEGACY_ROLE_KEY = 'fa-demo-role';

  FA.DEMO_ACCOUNTS = [
    {
      id: 'u-platform-1',
      name: 'Demo Platform Admin',
      email: 'platform@demo.football-academy.example',
      role: 'platform_admin',
      academyIds: [],
      status: 'active',
    },
    {
      id: 'u-owner-1',
      name: 'Demo Owner',
      email: 'owner@demo.football-academy.example',
      role: ROLES.OWNER,
      academyIds: ['acad-demo'],
      isPrimaryOwner: true,
      status: 'active',
    },
    {
      id: 'u-coach-1',
      name: 'Demo Coach',
      email: 'coach@demo.football-academy.example',
      role: ROLES.COACH,
      coachId: 'coach-1',
      academyIds: ['acad-demo'],
      status: 'active',
    },
    {
      id: 'u-parent-1',
      name: 'Demo Parent',
      email: 'parent@demo.football-academy.example',
      role: ROLES.PARENT,
      childId: 'child-1',
      childIds: ['child-1', 'child-2'],
      academyIds: ['acad-demo'],
      status: 'active',
    },
  ];

  function toPublicUser(account) {
    return {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      roles: [account.role],
      coachId: account.coachId,
      childId: account.childId || null,
      childIds: Array.isArray(account.childIds)
        ? account.childIds.slice()
        : account.childId
          ? [account.childId]
          : [],
      academyIds: Array.isArray(account.academyIds) ? account.academyIds.slice() : [],
      permissions: account.permissions ? Object.assign({}, account.permissions) : null,
      isPrimaryOwner: !!account.isPrimaryOwner,
      status: account.status || 'active',
      platform: account.role === 'platform_admin',
    };
  }

  FA.demoAuth = {
    toPublicUser: toPublicUser,
    getSession: function () {
      return FA.authService.getSession();
    },
    login: function (email) {
      return FA.authService.login(email);
    },
    logout: function () {
      return FA.authService.logout();
    },
    homePathForRole: function (role) {
      return FA.rolePathPrefix(role);
    },
  };

  try {
    localStorage.removeItem(LEGACY_ROLE_KEY);
  } catch (e) {
    /* ignore */
  }
})(window.FootballAcademy);
