/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.childId) params.set('childId', q.childId);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.progressApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/progress' + buildQuery(q));
      var rows = result.data || [];
      // Full page lists replace store. Child-scoped fetches only upsert
      // and must NOT mark the Progress page as fully loaded.
      if (q.childId) {
        rows.forEach(function (row) {
          FA.liveStore.upsertProgress(row);
        });
      } else {
        FA.liveStore.setProgress(rows, result.meta);
        FA.liveStore.lastProgressQuery = {
          organizationId: q.organizationId || null,
          limit: q.limit || 100,
          page: q.page || 1,
        };
      }
      return {
        items: q.childId
          ? FA.liveStore.progressList.filter(function (p) {
              return p.childId === q.childId;
            })
          : FA.liveStore.progressList.slice(),
        meta: result.meta,
      };
    },

    listForChild: async function (childId) {
      var result = await FA.apiRequest(
        '/api/children/' + encodeURIComponent(childId) + '/progress',
      );
      var rows = result.data || [];
      rows.forEach(function (row) {
        FA.liveStore.upsertProgress(row);
      });
      return rows.map(function (row) {
        return FA.liveStore.progressById[row.id];
      });
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/progress/' + encodeURIComponent(id));
      return FA.liveStore.upsertProgress(result.data);
    },

    createForChild: async function (childId, payload) {
      var result = await FA.apiRequest(
        '/api/children/' + encodeURIComponent(childId) + '/progress',
        { method: 'POST', body: payload },
      );
      return FA.liveStore.upsertProgress(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/progress/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertProgress(result.data);
    },

    addGoal: async function (progressId, payload) {
      var result = await FA.apiRequest(
        '/api/progress/' + encodeURIComponent(progressId) + '/goals',
        { method: 'POST', body: payload },
      );
      var goal = result.data;
      if (goal && FA.liveStore.upsertProgressGoal) {
        FA.liveStore.upsertProgressGoal(goal);
      }
      if (progressId && FA.progressApi.get) {
        try {
          await FA.progressApi.get(progressId);
        } catch (e) {
          /* best-effort refresh */
        }
      }
      return goal;
    },

    updateGoal: async function (goalId, payload) {
      var result = await FA.apiRequest(
        '/api/progress/goals/' + encodeURIComponent(goalId),
        { method: 'PATCH', body: payload },
      );
      var goal = result.data;
      if (goal && FA.liveStore.upsertProgressGoal) {
        FA.liveStore.upsertProgressGoal(goal);
      }
      if (goal && goal.progressRecordId && FA.progressApi.get) {
        try {
          await FA.progressApi.get(goal.progressRecordId);
        } catch (e) {
          /* best-effort */
        }
      }
      return goal;
    },
  };
})(window.FootballAcademy);
