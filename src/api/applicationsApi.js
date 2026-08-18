/* global FootballAcademy */
(function (FA) {
  FA.applicationsApi = {
    list: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      if (q.status) params.set('status', FA.toApiAppStatus ? FA.toApiAppStatus(q.status) : q.status);
      if (q.source) params.set('source', FA.toApiAppSource ? FA.toApiAppSource(q.source) : q.source);
      if (q.page) params.set('page', String(q.page));
      params.set('limit', String(q.limit || 100));
      var qs = params.toString();
      var result = await FA.apiRequest('/api/applications' + (qs ? '?' + qs : ''));
      FA.liveStore.setApplications(result.data || [], result.meta);
      FA.liveStore.lastApplicationsQuery = q;
      return { items: FA.liveStore.applicationsList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/applications/' + encodeURIComponent(id));
      return FA.liveStore.upsertApplication(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/applications', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertApplication(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/applications/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertApplication(result.data);
    },

    changeStatus: async function (id, status, comment) {
      var body = {
        status: FA.toApiAppStatus ? FA.toApiAppStatus(status) : status,
      };
      if (comment != null && String(comment).trim()) body.comment = String(comment).trim();
      var result = await FA.apiRequest('/api/applications/' + encodeURIComponent(id) + '/status', {
        method: 'POST',
        body: body,
      });
      return FA.liveStore.upsertApplication(result.data);
    },

    convert: async function (id, payload) {
      var result = await FA.apiRequest('/api/applications/' + encodeURIComponent(id) + '/convert', {
        method: 'POST',
        body: payload || {},
      });
      if (result.data && result.data.application) {
        FA.liveStore.upsertApplication(result.data.application);
      }
      if (result.data && result.data.child && FA.liveStore.upsertChild) {
        FA.liveStore.upsertChild(result.data.child);
      }
      if (result.data && result.data.parent && FA.liveStore.upsertParent) {
        FA.liveStore.upsertParent(result.data.parent);
      }
      return result.data;
    },
  };
})(window.FootballAcademy);
