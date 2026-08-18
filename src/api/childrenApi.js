/* global FootballAcademy */
(function (FA) {
  FA.childrenApi = {
    list: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      if (q.groupId) params.set('groupId', q.groupId);
      if (q.status) params.set('status', q.status);
      if (q.page) params.set('page', String(q.page));
      if (q.limit) params.set('limit', String(q.limit || 100));
      else params.set('limit', '100');
      var qs = params.toString();
      var result = await FA.apiRequest('/api/children' + (qs ? '?' + qs : ''));
      FA.liveStore.setChildren(result.data || [], result.meta);
      FA.liveStore.lastChildrenQuery = q;
      return { items: FA.liveStore.childrenList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/children/' + encodeURIComponent(id));
      var child = FA.liveStore.upsertChild(result.data);
      return child;
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/children', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertChild(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/children/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertChild(result.data);
    },

    archive: async function (id) {
      var result = await FA.apiRequest(
        '/api/children/' + encodeURIComponent(id) + '/archive',
        { method: 'POST', body: {} },
      );
      return FA.liveStore.upsertChild(result.data);
    },

    restore: async function (id) {
      var result = await FA.apiRequest(
        '/api/children/' + encodeURIComponent(id) + '/restore',
        { method: 'POST', body: {} },
      );
      return FA.liveStore.upsertChild(result.data);
    },

    remove: async function (id) {
      var result = await FA.apiRequest('/api/children/' + encodeURIComponent(id), {
        method: 'DELETE',
      });
      if (FA.liveStore && FA.liveStore.removeChild) {
        FA.liveStore.removeChild(id);
      } else if (FA.liveStore && Array.isArray(FA.liveStore.childrenList)) {
        FA.liveStore.childrenList = FA.liveStore.childrenList.filter(function (c) {
          return c && c.id !== id;
        });
      }
      return result.data;
    },
  };
})(window.FootballAcademy);
