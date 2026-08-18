/* global FootballAcademy */
/**
 * PUBLIC DEMO auth — localStorage + synthetic DEMO_ACCOUNTS only.
 * No cookies, JWT, or /api/auth calls.
 *
 * isAuthenticated() returns false so data helpers use mockData (not live API).
 * getSession().isAuthenticated is true so shell routing works.
 */
(function (FA) {
  var SESSION_KEY = 'fa-demo-session';

  function readSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.user || !parsed.user.role) return null;
      var account = (FA.DEMO_ACCOUNTS || []).find(function (a) {
        return a.id === parsed.user.id || a.email === parsed.user.email;
      });
      if (account && FA.demoAuth && FA.demoAuth.toPublicUser) {
        parsed.user = FA.demoAuth.toPublicUser(account);
      } else if (account) {
        parsed.user = Object.assign({}, parsed.user, {
          role: account.role,
          name: account.name,
          email: account.email,
          academyIds: account.academyIds || [],
          childIds: account.childIds || (account.childId ? [account.childId] : []),
          childId: account.childId || null,
          coachId: account.coachId,
          permissions: account.permissions || null,
          isPrimaryOwner: !!account.isPrimaryOwner,
          platform: account.role === 'platform_admin',
          roles: [account.role],
          status: 'active',
        });
      }
      parsed.mode = 'demo';
      parsed.isAuthenticated = true;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function writeSession(user) {
    var session = { user: user, isAuthenticated: true, mode: 'demo' };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  FA.authService = {
    getSession: function () {
      var saved = readSession();
      if (!saved) return { user: null, isAuthenticated: false, mode: 'demo' };
      return {
        user: saved.user,
        isAuthenticated: true,
        mode: 'demo',
      };
    },

    /** Intentionally false → mockData paths in data layer (no live API). */
    isAuthenticated: function () {
      return false;
    },

    getCurrentUser: function () {
      var s = FA.authService.getSession();
      return s.user;
    },

    patchOrganization: function () {},

    bootstrap: async function () {
      var session = FA.authService.getSession();
      return { ok: !!session.isAuthenticated, session: session };
    },

    login: async function (email) {
      var account = (FA.DEMO_ACCOUNTS || []).find(function (a) {
        return String(a.email).toLowerCase() === String(email || '').trim().toLowerCase();
      });
      if (!account) return { ok: false, errorKey: 'login.error' };
      var user = {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        roles: [account.role],
        coachId: account.coachId,
        childId: account.childId || null,
        childIds: account.childIds || (account.childId ? [account.childId] : []),
        academyIds: account.academyIds || [],
        permissions: account.permissions || null,
        isPrimaryOwner: !!account.isPrimaryOwner,
        status: 'active',
        platform: account.role === 'platform_admin',
        mustChangePassword: false,
        organizations: (account.academyIds || []).map(function (id) {
          var a = (FA.mockData && FA.mockData.academies || []).find(function (x) {
            return x.id === id;
          });
          return {
            id: id,
            name: (a && a.name) || id,
            status: (a && a.status) || 'active',
            city: (a && a.city) || null,
          };
        }),
      };
      var session = writeSession(user);
      return { ok: true, session: session };
    },

    switchRole: async function (role) {
      var account = (FA.DEMO_ACCOUNTS || []).find(function (a) {
        return a.role === role;
      });
      if (!account) return { ok: false };
      return FA.authService.login(account.email);
    },

    logout: async function () {
      try {
        var raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.user && parsed.user.id && FA.clearActiveChildId) {
            FA.clearActiveChildId(parsed.user.id);
          }
        }
      } catch (e) {
        /* ignore */
      }
      localStorage.removeItem(SESSION_KEY);
      return { ok: true };
    },

    applyUserFromPasswordChange: function () {},
  };
})(window.FootballAcademy);
