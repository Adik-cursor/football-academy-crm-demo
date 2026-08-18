/* global FootballAcademy */
(function (FA) {
  function buildQuery(q) {
    var params = new URLSearchParams();
    if (q.organizationId) params.set('organizationId', q.organizationId);
    if (q.category) params.set('category', q.category);
    if (q.status) params.set('status', q.status);
    if (q.dateFrom) params.set('dateFrom', q.dateFrom);
    if (q.dateTo) params.set('dateTo', q.dateTo);
    if (q.page) params.set('page', String(q.page));
    params.set('limit', String(q.limit || 100));
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }

  FA.expensesApi = {
    list: async function (query) {
      var q = query || {};
      var result = await FA.apiRequest('/api/expenses' + buildQuery(q));
      FA.liveStore.setExpenses(result.data || [], result.meta);
      FA.liveStore.lastExpensesQuery = q;
      return { items: FA.liveStore.expensesList.slice(), meta: result.meta };
    },

    get: async function (id) {
      var result = await FA.apiRequest('/api/expenses/' + encodeURIComponent(id));
      return FA.liveStore.upsertExpense(result.data);
    },

    create: async function (payload) {
      var result = await FA.apiRequest('/api/expenses', {
        method: 'POST',
        body: payload,
      });
      return FA.liveStore.upsertExpense(result.data);
    },

    update: async function (id, payload) {
      var result = await FA.apiRequest('/api/expenses/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: payload,
      });
      return FA.liveStore.upsertExpense(result.data);
    },

    cancel: async function (id) {
      var result = await FA.apiRequest(
        '/api/expenses/' + encodeURIComponent(id) + '/cancel',
        { method: 'POST' },
      );
      var expense = FA.liveStore.upsertExpense(result.data);
      // Default list is active-only — remove cancelled from list view.
      if (expense && expense.status === 'cancelled') {
        FA.liveStore.expensesList = FA.liveStore.expensesList.filter(function (e) {
          return e.id !== expense.id;
        });
      }
      return expense;
    },
  };
})(window.FootballAcademy);
