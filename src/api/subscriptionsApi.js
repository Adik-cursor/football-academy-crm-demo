/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.childId) params.set('childId', q.childId);
    if (q.status) params.set('status', q.status);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.subscriptionsApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/subscriptions' + buildQuery(q));
      FA.liveStore.setSubscriptions(result.data || [], result.meta);
      FA.liveStore.lastSubscriptionsQuery = q;
      return { items: FA.liveStore.subscriptionsList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/subscriptions/' + encodeURIComponent(id));
      return FA.liveStore.upsertSubscription(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/subscriptions', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertSubscription(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/subscriptions/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertSubscription(result.data);
    },

    changePrice: async function (id, newPrice, reason) {
      var result = await FA.apiRequest(
        '/api/subscriptions/' + encodeURIComponent(id) + '/price',
        {
          method: 'POST',
          body: {
            newPrice: Number(newPrice),
            reason: reason || null,
          },
        },
      );
      return FA.liveStore.upsertSubscription(result.data);
    },
  };
})(window.FootballAcademy);
