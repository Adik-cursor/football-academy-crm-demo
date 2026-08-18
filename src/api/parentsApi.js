/* global FootballAcademy */
(function (FA) {
  FA.parentsApi = {
    list: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      if (q.phone) params.set('phone', q.phone);
      if (q.page) params.set('page', String(q.page));
      params.set('limit', String(q.limit || 100));
      var qs = params.toString();
      var result = await FA.apiRequest('/api/parents' + (qs ? '?' + qs : ''));
      FA.liveStore.setParents(result.data || [], result.meta);
      FA.liveStore.lastParentsQuery = q;
      return { items: FA.liveStore.parentsList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/parents/' + encodeURIComponent(id));
      return FA.liveStore.upsertParent(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/parents', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertParent(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/parents/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertParent(result.data);
    },

    openAccess: async function (id) {
      var result = await FA.apiRequest(
        '/api/parents/' + encodeURIComponent(id) + '/access',
        { method: 'POST', body: {} }
      );
      return FA.liveStore.upsertParent(result.data);
    },

    linkChild: async function (parentId, childId, extra) {
      var body = Object.assign({ childId: childId }, extra || {});
      var result = await FA.apiRequest(
        '/api/parents/' + encodeURIComponent(parentId) + '/children',
        { method: 'POST', body: body }
      );
      return FA.liveStore.upsertParent(result.data);
    },

    unlinkChild: async function (parentId, childId) {
      var result = await FA.apiRequest(
        '/api/parents/' +
          encodeURIComponent(parentId) +
          '/children/' +
          encodeURIComponent(childId),
        { method: 'DELETE' }
      );
      return FA.liveStore.upsertParent(result.data);
    },

    searchByPhone: async function (phone, organizationId) {
      return FA.parentsApi.list({
        phone: phone,
        organizationId: organizationId,
        limit: 20,
      });
    },
  };
})(window.FootballAcademy);
