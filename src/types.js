/* global FootballAcademy */
window.FootballAcademy = window.FootballAcademy || {};

(function (FA) {
  /**
   * @typedef {'owner' | 'co_owner' | 'admin' | 'coach' | 'parent'} Role
   *
   * @typedef {Object} DemoUser
   * @property {string} id
   * @property {string} name
   * @property {string} email
   * @property {Role} role
   * @property {string} [childId]
   * @property {string} [coachId]
   * @property {string[]} [academyIds]
   * @property {Object<string, boolean>} [permissions]
   * @property {boolean} [isPrimaryOwner]
   *
   * @typedef {Object} AuthSession
   * @property {DemoUser} user
   * @property {boolean} isAuthenticated
   * @property {'demo'} mode
   */

  FA.ROLES = Object.freeze({
    OWNER: 'owner',
    CO_OWNER: 'co_owner',
    ADMIN: 'admin',
    COACH: 'coach',
    PARENT: 'parent',
  });

  /**
   * Future production auth (not implemented yet):
   * AuthProvider + JWT/cookie session + role guards + PostgreSQL users.role
   * Server must re-check can(user, permission, academyId) on every request.
   */
  FA.FUTURE_AUTH = {
    provider: 'AuthContext / AuthService',
    storage: 'httpOnly cookie or JWT',
    rolesTable: 'users.role IN (owner, co_owner, admin, coach, parent)',
    permissionsTable: 'user_permissions / role_permissions',
    academyAccess: 'user_academies (user_id, academy_id)',
    guard: 'ProtectedRoute + canAccess(user, path, academyId)',
  };
})(window.FootballAcademy);
