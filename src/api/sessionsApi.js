/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.groupId) params.set('groupId', q.groupId);
    if (q.coachId) params.set('coachId', q.coachId);
    if (q.date) params.set('date', q.date);
    if (q.status) params.set('status', q.status);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.sessionsApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/sessions' + buildQuery(q));
      FA.liveStore.setSessions(result.data || [], result.meta);
      FA.liveStore.lastSessionsQuery = q;
      return { items: FA.liveStore.sessionsList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/sessions/' + encodeURIComponent(id));
      return FA.liveStore.upsertSession(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/sessions', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertSession(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/sessions/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertSession(result.data);
    },

    cancel: async function (id, reason) {
      var result = await FA.apiRequest('/api/sessions/' + encodeURIComponent(id) + '/cancel', {
        method: 'POST',
        body: { reason: reason || null },
      });
      return FA.liveStore.upsertSession(result.data);
    },

    reschedule: async function (id, payload) {
      var result = await FA.apiRequest(
        '/api/sessions/' + encodeURIComponent(id) + '/reschedule',
        {
          method: 'POST',
          body: payload,
        },
      );
      return FA.liveStore.upsertSession(result.data);
    },
  };
})(window.FootballAcademy);
