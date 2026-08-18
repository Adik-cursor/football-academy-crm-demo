/* global FootballAcademy */
(function (FA) {
  FA.groupsApi = {
    list: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      if (q.status) params.set('status', q.status);
      if (q.page) params.set('page', String(q.page));
      params.set('limit', String(q.limit || 100));
      var qs = params.toString();
      var result = await FA.apiRequest('/api/groups' + (qs ? '?' + qs : ''));
      FA.liveStore.setGroups(result.data || [], result.meta);
      FA.liveStore.lastGroupsQuery = q;
      return { items: FA.liveStore.groupsList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/groups/' + encodeURIComponent(id));
      return FA.liveStore.upsertGroup(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/groups', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertGroup(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/groups/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertGroup(result.data);
    },

    listCoaches: async function (organizationId) {
      var params = new URLSearchParams();
      params.set('role', 'coach');
      params.set('status', 'active');
      params.set('limit', '100');
      if (organizationId) params.set('organizationId', organizationId);
      var result = await FA.apiRequest('/api/employees?' + params.toString());
      return result.data || result.items || [];
    },

    addMember: async function (groupId, childId) {
      await FA.apiRequest(
        '/api/groups/' + encodeURIComponent(groupId) + '/members',
        {
          method: 'POST',
          body: { childId: childId },
        }
      );
      var group = await FA.groupsApi.get(groupId);
      if (FA.childrenApi && FA.childrenApi.get) {
        try {
          await FA.childrenApi.get(childId);
        } catch (e) {
          /* child refresh best-effort */
        }
      }
      return group;
    },

    removeMember: async function (groupId, childId) {
      await FA.apiRequest(
        '/api/groups/' +
          encodeURIComponent(groupId) +
          '/members/' +
          encodeURIComponent(childId),
        { method: 'DELETE' }
      );
      var group = await FA.groupsApi.get(groupId);
      if (FA.childrenApi && FA.childrenApi.get) {
        try {
          await FA.childrenApi.get(childId);
        } catch (e) {
          /* child refresh best-effort */
        }
      }
      return group;
    },

    addCoach: async function (groupId, coachUserId) {
      await FA.apiRequest(
        '/api/groups/' + encodeURIComponent(groupId) + '/coaches',
        {
          method: 'POST',
          body: { coachUserId: coachUserId },
        }
      );
      return FA.groupsApi.get(groupId);
    },

    removeCoach: async function (groupId, coachUserId) {
      await FA.apiRequest(
        '/api/groups/' +
          encodeURIComponent(groupId) +
          '/coaches/' +
          encodeURIComponent(coachUserId),
        { method: 'DELETE' }
      );
      return FA.groupsApi.get(groupId);
    },

    archive: async function (groupId) {
      return FA.groupsApi.update(groupId, { status: 'archived' });
    },
  };
})(window.FootballAcademy);
