/* global FootballAcademy */
/**
 * Dashboard / analytics period helpers and simple chart HTML.
 * API-login uses analytics endpoints; offline/demo may fall back to local aggregates.
 */
(function (FA) {
  FA._analyticsPeriod = FA._analyticsPeriod || {
    key: 'month',
    from: '',
    to: '',
  };

  FA.getAnalyticsTodayIso = function () {
    if (FA.getLocalTodayIso) return FA.getLocalTodayIso();
    if (FA.getCalendarTodayIso) return FA.getCalendarTodayIso();
    var d = new Date();
    return (
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0')
    );
  };

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function toIsoLocal(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseLocalIso(iso) {
    var parts = String(iso || '').split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  FA.resolveAnalyticsPeriod = function (key, customFrom, customTo) {
    var today = FA.getAnalyticsTodayIso();
    var k = key || 'month';
    var from = today;
    var to = today;
    var now = parseLocalIso(today);

    if (k === 'today') {
      from = today;
      to = today;
    } else if (k === 'week') {
      var day = now.getDay();
      var diff = day === 0 ? 6 : day - 1;
      var start = new Date(now);
      start.setDate(now.getDate() - diff);
      from = toIsoLocal(start);
      to = today;
    } else if (k === 'month') {
      from = today.slice(0, 7) + '-01';
      to = today;
    } else if (k === 'last_month') {
      var lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      var lmEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      from = toIsoLocal(lm);
      to = toIsoLocal(lmEnd);
    } else if (k === 'last_3m') {
      var s3 = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      from = toIsoLocal(s3);
      to = today;
    } else if (k === 'last_6m') {
      var s6 = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      from = toIsoLocal(s6);
      to = today;
    } else if (k === 'year') {
      from = now.getFullYear() + '-01-01';
      to = today;
    } else if (k === 'custom') {
      from = customFrom || today.slice(0, 7) + '-01';
      to = customTo || today;
    }

    return { key: k, from: from, to: to, today: today };
  };

  FA.getLiveDashboardAnalytics = function () {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession) return null;
    if (FA.liveStore && FA.liveStore.lastDashboardAnalyticsQuery != null) {
      return FA.liveStore.dashboardAnalytics || null;
    }
    return null;
  };

  FA.getLiveFinancialAnalytics = function () {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession) return null;
    if (FA.liveStore && FA.liveStore.lastFinancialAnalyticsQuery != null) {
      return FA.liveStore.financialAnalytics || null;
    }
    return null;
  };

  FA.getLiveAttendanceAnalytics = function () {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession) return null;
    if (FA.liveStore && FA.liveStore.lastAttendanceAnalyticsQuery != null) {
      return FA.liveStore.attendanceAnalytics || null;
    }
    return null;
  };

  FA.analyticsPeriodToolbarHtml = function (period, opts) {
    var t = FA.t;
    var p = period || FA.resolveAnalyticsPeriod('month');
    var showCustom = opts && opts.showCustom;
    var options = [
      ['today', t('analytics.period.today')],
      ['week', t('analytics.period.week')],
      ['month', t('analytics.period.month')],
      ['last_month', t('analytics.period.lastMonth')],
      ['year', t('analytics.period.year')],
      ['last_3m', t('analytics.period.last3m')],
      ['last_6m', t('analytics.period.last6m')],
      ['custom', t('analytics.period.custom')],
    ];
    var select =
      '<select id="analytics-period-key">' +
      options
        .map(function (pair) {
          return (
            '<option value="' +
            pair[0] +
            '"' +
            (p.key === pair[0] ? ' selected' : '') +
            '>' +
            FA.ui.escapeHtml(pair[1]) +
            '</option>'
          );
        })
        .join('') +
      '</select>';
    var custom =
      showCustom || p.key === 'custom'
        ? '<label class="form-field"><span>' +
          FA.ui.escapeHtml(t('analytics.period.from')) +
          '</span><input type="date" id="analytics-period-from" value="' +
          FA.ui.escapeHtml(p.from) +
          '" /></label><label class="form-field"><span>' +
          FA.ui.escapeHtml(t('analytics.period.to')) +
          '</span><input type="date" id="analytics-period-to" value="' +
          FA.ui.escapeHtml(p.to) +
          '" /></label>'
        : '';
    return (
      '<div class="toolbar toolbar--apps analytics-period">' +
      '<label class="form-field"><span>' +
      FA.ui.escapeHtml(t('analytics.period.label')) +
      '</span>' +
      select +
      '</label>' +
      custom +
      '</div>'
    );
  };

  /** Simple horizontal bar chart (no external lib). */
  FA.renderBarChartHtml = function (series, opts) {
    var escape = FA.ui.escapeHtml;
    var rows = Array.isArray(series) ? series : [];
    var max = 0;
    rows.forEach(function (r) {
      (r.values || []).forEach(function (v) {
        var n = Math.abs(Number(v) || 0);
        if (n > max) max = n;
      });
    });
    if (!max) max = 1;
    var labels = (opts && opts.labels) || [];
    var colors = (opts && opts.colors) || ['#1f6b4a', '#c45c26', '#2c5aa0'];
    if (!rows.length) {
      return '<p class="muted">' + escape(FA.t('common.noData')) + '</p>';
    }
    return (
      '<div class="fa-chart" role="img">' +
      rows
        .map(function (row) {
          var bars = (row.values || [])
            .map(function (v, i) {
              var num = Number(v) || 0;
              var pct = Math.max(2, Math.round((Math.abs(num) / max) * 100));
              return (
                '<span class="fa-chart__bar" title="' +
                escape((labels[i] || '') + ': ' + String(num)) +
                '" style="width:' +
                pct +
                '%;background:' +
                (colors[i % colors.length] || '#888') +
                '"></span>'
              );
            })
            .join('');
          return (
            '<div class="fa-chart__row"><span class="fa-chart__label">' +
            escape(row.label || '') +
            '</span><div class="fa-chart__track">' +
            bars +
            '</div></div>'
          );
        })
        .join('') +
      (labels.length
        ? '<div class="fa-chart__legend">' +
          labels
            .map(function (lab, i) {
              return (
                '<span><i style="background:' +
                (colors[i % colors.length] || '#888') +
                '"></i>' +
                escape(lab) +
                '</span>'
              );
            })
            .join('') +
          '</div>'
        : '') +
      '</div>'
    );
  };

  FA.renderDonutLegendHtml = function (items) {
    var escape = FA.ui.escapeHtml;
    var list = Array.isArray(items) ? items : [];
    if (!list.length) return '<p class="muted">' + escape(FA.t('common.noData')) + '</p>';
    var total = list.reduce(function (s, it) {
      return s + (Number(it.value) || 0);
    }, 0);
    return (
      '<ul class="fa-donut-legend">' +
      list
        .map(function (it) {
          var val = Number(it.value) || 0;
          var pct = total ? Math.round((val / total) * 1000) / 10 : 0;
          return (
            '<li><strong>' +
            escape(it.label || '') +
            '</strong> · ' +
            escape(String(it.display != null ? it.display : val)) +
            ' <span class="muted">(' +
            pct +
            '%)</span></li>'
          );
        })
        .join('') +
      '</ul>'
    );
  };

  FA.ensureDashboardAnalytics = async function (user, academyId) {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession || !FA.analyticsApi || !FA.analyticsApi.dashboard) return null;
    var orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
    if (!orgId) return null;
    var period = FA.resolveAnalyticsPeriod(
      (FA._analyticsPeriod && FA._analyticsPeriod.key) || 'month',
      FA._analyticsPeriod && FA._analyticsPeriod.from,
      FA._analyticsPeriod && FA._analyticsPeriod.to,
    );
    try {
      return await FA.analyticsApi.dashboard({
        organizationId: orgId,
        today: period.today,
        from: period.from,
        to: period.to,
      });
    } catch (err) {
      if (FA.liveStore) {
        FA.liveStore.dashboardAnalyticsError = err || { message: 'dashboard analytics failed' };
        FA.liveStore.dashboardAnalytics = null;
        FA.liveStore.lastDashboardAnalyticsQuery = {
          organizationId: orgId,
          today: period.today,
          from: period.from,
          to: period.to,
        };
      }
      if (err && err.status === 401) throw err;
      return null;
    }
  };

  FA.ensureFinancialAnalytics = async function (user, academyId) {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession || !FA.analyticsApi || !FA.analyticsApi.financial) return null;
    var orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
    if (!orgId) return null;
    var period = FA.resolveAnalyticsPeriod(
      (FA._analyticsPeriod && FA._analyticsPeriod.key) || 'month',
      FA._analyticsPeriod && FA._analyticsPeriod.from,
      FA._analyticsPeriod && FA._analyticsPeriod.to,
    );
    try {
      return await FA.analyticsApi.financial({
        organizationId: orgId,
        today: period.today,
        from: period.from,
        to: period.to,
      });
    } catch (err) {
      if (FA.liveStore) {
        FA.liveStore.financialAnalyticsError = err || { message: 'financial analytics failed' };
        FA.liveStore.financialAnalytics = null;
        FA.liveStore.lastFinancialAnalyticsQuery = {
          organizationId: orgId,
          today: period.today,
          from: period.from,
          to: period.to,
        };
      }
      if (err && err.status === 401) throw err;
      return null;
    }
  };

  FA.ensureAttendanceAnalytics = async function (user, academyId) {
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (!apiSession || !FA.analyticsApi || !FA.analyticsApi.attendance) return null;
    var orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
    if (!orgId) return null;
    var period = FA.resolveAnalyticsPeriod(
      (FA._analyticsPeriod && FA._analyticsPeriod.key) || 'month',
      FA._analyticsPeriod && FA._analyticsPeriod.from,
      FA._analyticsPeriod && FA._analyticsPeriod.to,
    );
    try {
      return await FA.analyticsApi.attendance({
        organizationId: orgId,
        today: period.today,
        from: period.from,
        to: period.to,
      });
    } catch (err) {
      if (FA.liveStore) {
        FA.liveStore.attendanceAnalyticsError = err || { message: 'attendance analytics failed' };
        FA.liveStore.attendanceAnalytics = null;
        FA.liveStore.lastAttendanceAnalyticsQuery = {
          organizationId: orgId,
          today: period.today,
          from: period.from,
          to: period.to,
        };
      }
      if (err && err.status === 401) throw err;
      return null;
    }
  };
})(window.FootballAcademy);
