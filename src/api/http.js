/* global FootballAcademy */
/**
 * PUBLIC DEMO — every API request is blocked (no fetch, no network).
 */
(function (FA) {
  FA.apiRequest = async function () {
    var err = new Error('Demo mode: API disabled');
    err.code = 'DEMO_NO_API';
    err.errorKey = 'api.error';
    err.status = 0;
    throw err;
  };
})(window.FootballAcademy);
