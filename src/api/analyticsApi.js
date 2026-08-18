/* global FootballAcademy */
(function (FA) {
  FA.analyticsApi = {
    dashboard: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      Object.keys(q).forEach(function (key) {
        if (q[key] != null && q[key] !== '') params.set(key, q[key]);
      });
      var result = await FA.apiRequest('/api/analytics/dashboard?' + params.toString());
      if (FA.liveStore) {
        FA.liveStore.dashboardAnalytics = result.data || null;
        FA.liveStore.lastDashboardAnalyticsQuery = q;
        FA.liveStore.dashboardAnalyticsError = null;
      }
      return result.data;
    },

    financial: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      Object.keys(q).forEach(function (key) {
        if (q[key] != null && q[key] !== '') params.set(key, q[key]);
      });
      var result = await FA.apiRequest('/api/analytics/financial?' + params.toString());
      if (FA.liveStore) {
        FA.liveStore.financialAnalytics = result.data || null;
        FA.liveStore.lastFinancialAnalyticsQuery = q;
        FA.liveStore.financialAnalyticsError = null;
      }
      return result.data;
    },

    attendance: async function (query) {
      var q = query || {};
      var params = new URLSearchParams();
      Object.keys(q).forEach(function (key) {
        if (q[key] != null && q[key] !== '') params.set(key, q[key]);
      });
      var result = await FA.apiRequest('/api/analytics/attendance?' + params.toString());
      if (FA.liveStore) {
        FA.liveStore.attendanceAnalytics = result.data || null;
        FA.liveStore.lastAttendanceAnalyticsQuery = q;
        FA.liveStore.attendanceAnalyticsError = null;
      }
      return result.data;
    },
  };
})(window.FootballAcademy);
