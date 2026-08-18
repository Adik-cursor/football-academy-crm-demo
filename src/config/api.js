/* global FootballAcademy */
/**
 * PUBLIC DEMO — no backend. Network API is disabled.
 */
(function (FA) {
  FA.DEMO_MODE = true;
  FA.API_BASE_URL = '';

  FA.apiUrl = function (path) {
    var p = path || '';
    if (p.charAt(0) !== '/') p = '/' + p;
    return p;
  };

  FA.isApiSession = function () {
    return false;
  };
})(window.FootballAcademy || (window.FootballAcademy = {}));
