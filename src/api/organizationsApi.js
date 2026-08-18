/* global FootballAcademy */
(function (FA) {
  function applyOrganizationLocally(org) {
    if (!org || !org.id) return org;
    if (FA.liveStore && typeof FA.liveStore.upsertOrganization === 'function') {
      FA.liveStore.upsertOrganization(org);
    }
    if (FA.authService && typeof FA.authService.patchOrganization === 'function') {
      FA.authService.patchOrganization(org);
    }
    // Keep demo mock in sync only when not API-authenticated.
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession && FA.mockData && Array.isArray(FA.mockData.academies)) {
      var acadId = FA.toAcademyId ? FA.toAcademyId(org.id) : org.id;
      var row = FA.mockData.academies.find(function (a) {
        return a.id === acadId || a.id === org.id;
      });
      if (row && org.name != null) row.name = org.name;
    }
    return org;
  }

  FA.organizationsApi = {
    list: async function () {
      var result = await FA.apiRequest('/api/organizations');
      var list = result.data || [];
      if (FA.liveStore && typeof FA.liveStore.setOrganizations === 'function') {
        FA.liveStore.setOrganizations(list);
      }
      return list;
    },

    get: async function (id) {
      var result = await FA.apiRequest(
        '/api/organizations/' + encodeURIComponent(id),
      );
      return applyOrganizationLocally(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest(
        '/api/organizations/' + encodeURIComponent(id),
        {
          method: 'PATCH',
          body: payload,
        },
      );
      return applyOrganizationLocally(result.data);
    },

    rename: async function (id, name) {
      return FA.organizationsApi.update(id, { name: name });
    },

    /** PATCH status: active | suspended | archived (owner-only on backend). */
    setStatus: async function (id, status) {
      return FA.organizationsApi.update(id, { status: status });
    },
  };
})(window.FootballAcademy);
