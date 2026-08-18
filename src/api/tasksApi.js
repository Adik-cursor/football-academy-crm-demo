/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.status) params.set('status', q.status);
    if (q.scope) params.set('scope', q.scope);
    if (q.overdue === true || q.overdue === 'true') params.set('overdue', 'true');
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.tasksApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/tasks' + buildQuery(q));
      var rows = result.data || [];
      if (FA.liveStore) {
        FA.liveStore.setTasks(rows, result.meta);
        FA.liveStore.lastTasksQuery = q;
        FA.liveStore.tasksError = null;
      }
      return { items: rows, meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/tasks/' + encodeURIComponent(id));
      if (FA.liveStore && FA.liveStore.upsertTask) {
        return FA.liveStore.upsertTask(result.data);
      }
      return result.data;
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/tasks', {
        method: 'POST',
        body: payload,
      });
      if (FA.liveStore && FA.liveStore.upsertTask) {
        return FA.liveStore.upsertTask(result.data);
      }
      return result.data;
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/tasks/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      if (FA.liveStore && FA.liveStore.upsertTask) {
        return FA.liveStore.upsertTask(result.data);
      }
      return result.data;
    },

    complete: async function (id) {
      var result = await FA.apiRequest(
        '/api/tasks/' + encodeURIComponent(id) + '/complete',
        { method: 'POST' },
      );
      if (FA.liveStore && FA.liveStore.upsertTask) {
        return FA.liveStore.upsertTask(result.data);
      }
      return result.data;
    },

    cancel: async function (id) {
      var result = await FA.apiRequest(
        '/api/tasks/' + encodeURIComponent(id) + '/cancel',
        { method: 'POST' },
      );
      if (FA.liveStore && FA.liveStore.upsertTask) {
        return FA.liveStore.upsertTask(result.data);
      }
      return result.data;
    },
  };
})(window.FootballAcademy);
