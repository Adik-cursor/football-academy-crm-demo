/* global FootballAcademy */
(function (FA) {
  FA.attentionApi = {
    list: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      if (q.organizationId) params.set('organizationId', q.organizationId);
      if (q.today) params.set('today', q.today);
      var result = await FA.apiRequest('/api/attention?' + params.toString());
      var data = result.data || { items: [], summary: {} };
      if (FA.liveStore) {
        FA.liveStore.attentionItems = Array.isArray(data.items) ? data.items : [];
        FA.liveStore.attentionSummary = data.summary || null;
        FA.liveStore.lastAttentionQuery = q;
        FA.liveStore.attentionError = null;
      }
      return data;
    },
  };
})(window.FootballAcademy);
