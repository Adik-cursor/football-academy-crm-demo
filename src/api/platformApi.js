/* global FootballAcademy */
/**
 * PUBLIC DEMO — synthetic platform responses (no network).
 */
(function (FA) {
  function demoOrgs() {
    return (FA.mockData && FA.mockData.academies) || [];
  }

  function demoUsers() {
    return ((FA.mockData && FA.mockData.employees) || []).map(function (e) {
      return {
        id: e.id,
        name: e.name,
        email: e.email,
        phone: e.phone,
        status: e.status,
        roles: [e.role],
      };
    });
  }

  function demoAudit() {
    return [
      {
        id: 'audit-demo-1',
        action: 'platform.organization.created',
        userEmail: 'platform@demo.football-academy.example',
        userName: 'Demo Platform Admin',
        organizationId: 'acad-demo',
        createdAt: '2026-08-01T10:00:00Z',
      },
      {
        id: 'audit-demo-2',
        action: 'platform.organization.updated',
        userEmail: 'platform@demo.football-academy.example',
        userName: 'Demo Platform Admin',
        organizationId: 'acad-demo',
        createdAt: '2026-08-10T12:30:00Z',
      },
    ];
  }

  FA.platformApi = {
    me: function () {
      return Promise.resolve({ data: { platform: true, roles: ['platform_admin'] } });
    },
    listOrganizations: function () {
      return Promise.resolve({ data: demoOrgs() });
    },
    getOrganization: function (id) {
      var o = demoOrgs().find(function (a) {
        return a.id === id;
      });
      return Promise.resolve({
        data: Object.assign({}, o || {}, {
          childrenCount: 3,
          groupsCount: 1,
          usersCount: 3,
        }),
      });
    },
    createOrganization: function () {
      if (FA.modals && FA.modals.toast) FA.modals.toast('DEMO: создание отключено');
      return Promise.reject(new Error('Demo mode'));
    },
    updateOrganization: function () {
      if (FA.modals && FA.modals.toast) FA.modals.toast('DEMO: изменение отключено');
      return Promise.reject(new Error('Demo mode'));
    },
    listAcademyUsers: function () {
      return Promise.resolve({ data: demoUsers() });
    },
    listAudit: function () {
      return Promise.resolve({ data: demoAudit() });
    },
  };
})(window.FootballAcademy);
