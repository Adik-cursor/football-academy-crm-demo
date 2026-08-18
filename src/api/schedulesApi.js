/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.groupId) params.set('groupId', q.groupId);
    if (q.status) params.set('status', q.status);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.schedulesApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/schedules' + buildQuery(q));
      FA.liveStore.setSchedules(result.data || [], result.meta);
      FA.liveStore.lastSchedulesQuery = q;
      return { items: FA.liveStore.schedulesList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/schedules/' + encodeURIComponent(id));
      return FA.liveStore.upsertSchedule(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/schedules', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertSchedule(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/schedules/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertSchedule(result.data);
    },

    archive: async function (id) {
      return FA.schedulesApi.update(id, { status: 'inactive' });
    },
  };
})(window.FootballAcademy);
