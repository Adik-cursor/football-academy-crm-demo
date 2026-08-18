/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.unread === true || q.unread === 'true') params.set('unread', 'true');
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 50));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.notificationsApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/notifications' + buildQuery(q));
      var rows = result.data || [];
      if (FA.liveStore) {
        FA.liveStore.setNotifications(rows, result.meta);
        FA.liveStore.lastNotificationsQuery = q;
        FA.liveStore.notificationsError = null;
      }
      return { items: rows, meta: result.meta };
    },

    unreadCount: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      var qs = params.toString();
      var result = await FA.apiRequest('/api/notifications/unread-count' + (qs ? '?' + qs : ''));
      var count = (result.data && result.data.count) || 0;
      if (FA.liveStore) FA.liveStore.notificationsUnreadCount = count;
      return count;
    },

    markRead: async function (id) {
      var result = await FA.apiRequest(
        '/api/notifications/' + encodeURIComponent(id) + '/read',
        { method: 'POST' },
      );
      if (FA.liveStore && FA.liveStore.upsertNotification) {
        FA.liveStore.upsertNotification(result.data);
      }
      return result.data;
    },

    markAllRead: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      var qs = params.toString();
      var result = await FA.apiRequest(
        '/api/notifications/read-all' + (qs ? '?' + qs : ''),
        { method: 'POST' },
      );
      if (FA.liveStore && Array.isArray(FA.liveStore.notificationsList)) {
        FA.liveStore.notificationsList.forEach(function (n) {
          if (!n.readAt) {
            n.readAt = new Date().toISOString();
            n.unread = false;
            FA.liveStore.notificationsById[n.id] = n;
          }
        });
        FA.liveStore.notificationsUnreadCount = 0;
      }
      return result.data;
    },
  };
})(window.FootballAcademy);
