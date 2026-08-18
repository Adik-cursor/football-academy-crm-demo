/* global FootballAcademy */
(function (FA) {
  FA.attendanceApi = {
    list: async function (sessionId) {
      var result = await FA.apiRequest(
        '/api/sessions/' + encodeURIComponent(sessionId) + '/attendance',
      );
      var rows = result.data || [];
      FA.liveStore.setSessionAttendance(sessionId, rows);
      return FA.liveStore.getSessionAttendance(sessionId);
    },

    upsert: async function (sessionId, childId, status) {
      var result = await FA.apiRequest(
        '/api/sessions/' +
          encodeURIComponent(sessionId) +
          '/attendance/' +
          encodeURIComponent(childId),
        {
          method: 'PUT',
          body: { status: status },
        },
      );
      return FA.liveStore.upsertAttendance(result.data, sessionId);
    },

    /**
     * Bulk save: one PUT per child (backend UNIQUE upsert, no duplicates).
     */
    saveBulk: async function (sessionId, items) {
      var list = Array.isArray(items) ? items : [];
      var saved = [];
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        if (!item || !item.childId || !item.status) continue;
        // eslint-disable-next-line no-await-in-loop
        var row = await FA.attendanceApi.upsert(sessionId, item.childId, item.status);
        saved.push(row);
      }
      return saved;
    },

    /**
     * Load attendance for many sessions into liveStore (journal pages).
     */
    loadForSessions: async function (sessionIds) {
      var ids = (sessionIds || []).filter(Boolean);
      var results = await Promise.all(
        ids.map(function (id) {
          return FA.attendanceApi.list(id).catch(function (err) {
            if (err && err.status === 401) throw err;
            return [];
          });
        }),
      );
      FA.liveStore.rebuildAttendanceList();
      FA.liveStore.lastAttendanceQuery = { sessionIds: ids.slice() };
      return FA.liveStore.attendanceList.slice();
    },
  };
})(window.FootballAcademy);
