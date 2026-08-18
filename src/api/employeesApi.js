/* global FootballAcademy */
(function (FA) {
  FA.employeesApi = {
    list: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      if (q.role) params.set('role', q.role);
      if (q.status) params.set('status', q.status);
      if (q.page) params.set('page', String(q.page));
      params.set('limit', String(q.limit || 100));
      var qs = params.toString();
      var result = await FA.apiRequest('/api/employees' + (qs ? '?' + qs : ''));
      FA.liveStore.setEmployees(result.data || [], result.meta, q);
      return { items: FA.liveStore.employeesList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/employees/' + encodeURIComponent(id));
      return FA.liveStore.upsertEmployee(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/employees', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertEmployee(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/employees/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertEmployee(result.data);
    },

    setStatus: async function (id, status) {
      var result = await FA.apiRequest(
        '/api/employees/' + encodeURIComponent(id) + '/status',
        {
          method: 'POST',
          body: { status: status },
        },
      );
      return FA.liveStore.upsertEmployee(result.data);
    },

    setPassword: async function (id, password) {
      var result = await FA.apiRequest(
        '/api/employees/' + encodeURIComponent(id) + '/password',
        {
          method: 'POST',
          body: { password: password },
        },
      );
      return FA.liveStore.upsertEmployee(result.data);
    },

    replacePermissions: async function (id, organizationId, permissions) {
      var result = await FA.apiRequest(
        '/api/employees/' + encodeURIComponent(id) + '/permissions',
        {
          method: 'PATCH',
          body: { organizationId: organizationId, permissions: permissions || [] },
        },
      );
      return FA.liveStore.upsertEmployee(result.data);
    },

    setRole: async function (id, role) {
      var result = await FA.apiRequest(
        '/api/employees/' + encodeURIComponent(id) + '/role',
        {
          method: 'PATCH',
          body: { role: role },
        },
      );
      return FA.liveStore.upsertEmployee(result.data);
    },
  };
})(window.FootballAcademy);
