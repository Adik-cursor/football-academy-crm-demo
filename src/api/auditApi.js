/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.userId) params.set('userId', q.userId);
    if (q.action) params.set('action', q.action);
    if (q.entityType) params.set('entityType', q.entityType);
    if (q.entityId) params.set('entityId', q.entityId);
    if (q.from) params.set('from', q.from);
    if (q.to) params.set('to', q.to);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 20));
    return '?' + params.toString();
  }

  FA.auditApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/audit-logs' + buildQuery(q));
      var rows = result.data || [];
      if (FA.liveStore) {
        FA.liveStore.auditLogsList = rows;
        FA.liveStore.auditLogsMeta = result.meta || null;
        FA.liveStore.lastAuditLogsQuery = q;
        FA.liveStore.auditLogsError = null;
      }
      return { items: rows, meta: result.meta };
    },
  };
})(window.FootballAcademy);
