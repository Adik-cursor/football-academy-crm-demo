/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.childId) params.set('childId', q.childId);
    if (q.subscriptionId) params.set('subscriptionId', q.subscriptionId);
    if (q.status) params.set('status', q.status);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  function mapMethodToApi(method) {
    if (method === 'transfer') return 'bank_transfer';
    return method;
  }

  FA.paymentsApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/payments' + buildQuery(q));
      var rows = result.data || [];
      // Full academy/org list replaces store; scoped lists merge so other pages keep data.
      if (q.subscriptionId || q.childId) {
        rows.forEach(function (row) {
          FA.liveStore.upsertPayment(row);
        });
      } else {
        FA.liveStore.setPayments(rows, result.meta);
        FA.liveStore.lastPaymentsQuery = q;
      }
      return {
        items: q.subscriptionId
          ? FA.liveStore.paymentsList.filter(function (p) {
              return p.subscriptionId === q.subscriptionId;
            })
          : FA.liveStore.paymentsList.slice(),
        meta: result.meta,
      };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/payments/' + encodeURIComponent(id));
      return FA.liveStore.upsertPayment(result.data);
    },

    create: async function (payload) {
      var body = Object.assign({}, payload || {});
      if (body.method) body.method = mapMethodToApi(body.method);
      var result = await FA.apiRequest('/api/payments', {
        method: 'POST',
        body: body,
      });
      var payment = FA.liveStore.upsertPayment(result.data);
      if (payment && payment.subscriptionId && FA.subscriptionsApi && FA.subscriptionsApi.get) {
        try {
          await FA.subscriptionsApi.get(payment.subscriptionId);
        } catch (e) {
          /* subscription refresh is best-effort */
        }
      }
      return payment;
    },

    refund: async function (id) {
      var result = await FA.apiRequest(
        '/api/payments/' + encodeURIComponent(id) + '/refund',
        { method: 'POST' },
      );
      var payment = FA.liveStore.upsertPayment(result.data);
      if (payment && payment.subscriptionId && FA.subscriptionsApi && FA.subscriptionsApi.get) {
        try {
          await FA.subscriptionsApi.get(payment.subscriptionId);
        } catch (e) {
          /* best-effort */
        }
      }
      return payment;
    },
  };
})(window.FootballAcademy);
