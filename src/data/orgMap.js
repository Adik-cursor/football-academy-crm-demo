/* global FootballAcademy */
(function (FA) {
  var ORG_BY_ACADEMY = {
    'acad-shymkent': '11111111-1111-4111-8111-111111111101',
    'acad-arys': '11111111-1111-4111-8111-111111111102',
    'acad-turkestan': '11111111-1111-4111-8111-111111111103',
  };
  var ACADEMY_BY_ORG = {
    '11111111-1111-4111-8111-111111111101': 'acad-shymkent',
    '11111111-1111-4111-8111-111111111102': 'acad-arys',
    '11111111-1111-4111-8111-111111111103': 'acad-turkestan',
  };

  FA.toOrganizationId = function (academyOrOrgId) {
    if (!academyOrOrgId) return null;
    // Demo offline academies (acad-*) → seed org UUID.
    if (ORG_BY_ACADEMY[academyOrOrgId]) return ORG_BY_ACADEMY[academyOrOrgId];
    // Live/API: UUID is already organization id.
    if (/^[0-9a-f-]{36}$/i.test(String(academyOrOrgId))) return academyOrOrgId;
    return null;
  };

  FA.toAcademyId = function (organizationId) {
    if (!organizationId) return null;
    // Live/API academy id = organization UUID (never alias to mock acad-*).
    if (/^[0-9a-f-]{36}$/i.test(String(organizationId))) return organizationId;
    return ACADEMY_BY_ORG[organizationId] || organizationId;
  };
})(window.FootballAcademy || (window.FootballAcademy = {}));
