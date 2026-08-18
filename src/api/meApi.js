/* global FootballAcademy */
(function (FA) {
  FA.meApi = {
    get: async function () {
      var result = await FA.apiRequest('/api/me');
      return result.data && result.data.user ? result.data.user : result.data;
    },

    update: async function (payload) {
      var result = await FA.apiRequest('/api/me', {
        method: 'PATCH',
        body: payload,
      });
      return result.data && result.data.user ? result.data.user : result.data;
    },

    changePassword: async function (currentPassword, newPassword) {
      var body = { newPassword: newPassword };
      if (currentPassword != null && String(currentPassword).length) {
        body.currentPassword = currentPassword;
      }
      var result = await FA.apiRequest('/api/me/password', {
        method: 'POST',
        body: body,
      });
      return result.data;
    },

    /** First login after admin-set temporary password (no currentPassword required). */
    completeForcedPasswordChange: async function (newPassword) {
      var result = await FA.apiRequest('/api/me/password', {
        method: 'POST',
        body: { newPassword: newPassword },
      });
      return result.data;
    },
  };
})(window.FootballAcademy);
