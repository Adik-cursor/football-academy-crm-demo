/* global FootballAcademy */
(function (FA) {
  FA.onboardingApi = {
    status: function () {
      return FA.apiRequest('/api/onboarding/status', { method: 'GET' }).then(function (res) {
        return res.data || res;
      });
    },
    bootstrap: function (payload) {
      return FA.apiRequest('/api/onboarding/bootstrap', {
        method: 'POST',
        body: payload,
      }).then(function (res) {
        return res.data || res;
      });
    },
  };
})(window.FootballAcademy || (window.FootballAcademy = {}));
