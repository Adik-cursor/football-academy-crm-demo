/* global FootballAcademy */
/**
 * Demo CRM for applications (leads).
 * Storage: FA.mockData.applications (frontend state only).
 *
 * Future ingestion (not implemented):
 *   Website / Instagram / TikTok / WhatsApp / Flyer / Phone
 *   → channel adapter → createApplication({ source, ... }) → CRM
 * Manual phone/walk-in: Owner adds via UI → same createApplication().
 */
(function (FA) {
  FA.APPLICATION_SOURCES = Object.freeze([
    'website',
    'instagram',
    'tiktok',
    'whatsapp',
    'phone',
    'flyer',
    'referral',
    'walkin',
    'other',
  ]);

  FA.APPLICATION_STATUSES = Object.freeze([
    'new',
    'contacted',
    'booked',
    'visited',
    'client',
    'rejected',
  ]);

  /** Demo “today” for mock CRM history / forms only (not live schedule UI). */
  FA.DEMO_TODAY = '2026-08-12';

  /** Real local calendar date YYYY-MM-DD — use for “today’s trainings” / live filters. */
  FA.getCalendarTodayIso = function () {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  };

  FA._appFilters = FA._appFilters || { q: '', source: 'all', status: 'all' };

  FA.formatAppDate = function (iso) {
    if (!iso) return '—';
    const parts = String(iso).slice(0, 10).split('-');
    if (parts.length !== 3) return String(iso);
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  };

  FA.applicationChildName = function (app) {
    if (!app) return '—';
    const name = [app.childFirstName, app.childLastName].filter(Boolean).join(' ').trim();
    if (name) return name;
    if (app.childName && String(app.childName).trim()) return String(app.childName).trim();
    return '—';
  };

  FA.sourceLabel = function (code) {
    return FA.t('source.' + code);
  };

  FA.appStatusLabel = function (code) {
    return FA.t('appStatus.' + code);
  };

  FA.getApplications = function () {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      if (
        FA.liveStore &&
        FA.liveStore.lastApplicationsQuery != null &&
        Array.isArray(FA.liveStore.applicationsList)
      ) {
        return FA.liveStore.applicationsList.slice();
      }
      return [];
    }
    return FA.mockData.applications.slice();
  };

  FA.filterApplications = function (filters, baseList) {
    const f = filters || FA._appFilters || {};
    const q = String(f.q || '')
      .trim()
      .toLowerCase();
    const source = f.source || 'all';
    const status = f.status || 'all';
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const pool =
      baseList ||
      (apiSession
        ? FA.liveStore && Array.isArray(FA.liveStore.applicationsList)
          ? FA.liveStore.applicationsList
          : []
        : FA.mockData.applications);

    return pool.filter(function (a) {
      if (source !== 'all' && a.source !== source) return false;
      if (status !== 'all' && a.status !== status) return false;
      if (!q) return true;
      const hay = [
        a.childName,
        a.childFirstName,
        a.childLastName,
        a.parentName,
        a.parentPhone,
        a.desiredGroupName,
        FA.getGroupName(a.desiredGroupId),
        FA.sourceLabel(a.source),
        FA.appStatusLabel(a.status),
        a.comment,
        a.age,
      ]
        .join(' ')
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  };

  FA.countNewApplications = function (list) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const pool =
      list ||
      (apiSession
        ? (FA.liveStore && FA.liveStore.applicationsList) || []
        : FA.mockData.applications);
    return pool.filter(function (a) {
      return a.status === 'new';
    }).length;
  };

  FA.getApplicationSourceStats = function (list) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const pool =
      list ||
      (apiSession
        ? (FA.liveStore && FA.liveStore.applicationsList) || []
        : FA.mockData.applications);
    const counts = {};
    FA.APPLICATION_SOURCES.forEach(function (s) {
      counts[s] = 0;
    });
    pool.forEach(function (a) {
      const key = FA.APPLICATION_SOURCES.indexOf(a.source) !== -1 ? a.source : 'other';
      counts[key] = (counts[key] || 0) + 1;
    });
    return {
      total: pool.length,
      bySource: counts,
    };
  };

  FA.getApplicationConversion = function (list) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const pool =
      list ||
      (apiSession
        ? (FA.liveStore && FA.liveStore.applicationsList) || []
        : FA.mockData.applications);
    const total = pool.length;
    const booked = pool.filter(function (a) {
      return (
        a.status === 'booked' ||
        a.status === 'visited' ||
        a.status === 'attended' ||
        a.status === 'client' ||
        a.status === 'converted'
      );
    }).length;
    const visited = pool.filter(function (a) {
      return (
        a.status === 'visited' ||
        a.status === 'attended' ||
        a.status === 'client' ||
        a.status === 'converted'
      );
    }).length;
    const clients = pool.filter(function (a) {
      return a.status === 'client' || a.status === 'converted';
    }).length;
    const percent = total ? Math.round((clients / total) * 100) : 0;
    return { total, booked, visited, clients, percent };
  };

  FA.birthDateFromAge = function (age) {
    const n = Number(age);
    if (!Number.isFinite(n) || n < 1) return null;
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const baseYear = apiSession
      ? new Date().getFullYear()
      : Number(String(FA.DEMO_TODAY || '2026-08-12').slice(0, 4));
    const year = baseYear - Math.floor(n);
    return year + '-07-01';
  };

  FA.addApplication = function (payload) {
    const createdAt = payload.createdAt || FA.DEMO_TODAY;
    const status = payload.status || 'new';
    let academyId = payload.academyId || null;
    if (!academyId && payload.desiredGroupId) {
      const group = FA.getGroupById(payload.desiredGroupId);
      academyId = group ? group.academyId : null;
    }
    if (!academyId) {
      const session = FA.demoAuth.getSession();
      academyId = session && session.user ? FA.getSelectedAcademyId(session.user) : null;
    }
    if (academyId && FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
      return { ok: false, errorKey: 'owner.academies.suspendedToast' };
    }
    const item = {
      id: 'app-' + Date.now(),
      parentName: String(payload.parentName || '').trim(),
      parentPhone: String(payload.parentPhone || '').trim(),
      childFirstName: String(payload.childFirstName || '').trim(),
      childLastName: String(payload.childLastName || '').trim(),
      age: Number(payload.age) || 0,
      desiredGroupId: payload.desiredGroupId || '',
      source: payload.source || 'other',
      status: status,
      createdAt: createdAt,
      comment: String(payload.comment || '').trim(),
      history: [{ date: createdAt, status: status }],
      comments: [],
      childId: null,
      academyId: academyId,
    };
    FA.mockData.applications.unshift(item);
    return item;
  };

  FA.updateApplicationStatus = function (appId, nextStatus) {
    const app = FA.getApplicationById(appId);
    if (!app) return null;
    if (FA.APPLICATION_STATUSES.indexOf(nextStatus) === -1) return app;
    if (app.status === nextStatus) return app;
    app.status = nextStatus;
    app.history = app.history || [];
    app.history.push({ date: FA.DEMO_TODAY, status: nextStatus });
    return app;
  };

  FA.addApplicationComment = function (appId, text) {
    const app = FA.getApplicationById(appId);
    if (!app) return null;
    const trimmed = String(text || '').trim();
    if (!trimmed) return null;
    app.comments = app.comments || [];
    const entry = {
      id: 'cmt-' + Date.now(),
      date: FA.DEMO_TODAY,
      text: trimmed,
    };
    app.comments.push(entry);
    return entry;
  };

  FA.FUTURE_APPLICATION_CHANNELS = Object.freeze({
    website: 'Landing form → API → applications',
    instagram: 'DM / lead form adapter → applications',
    tiktok: 'Lead form / inbox adapter → applications',
    whatsapp: 'Business API / webhook → applications',
    flyer: 'QR / campaign code → applications',
    phone: 'Owner manual entry (already in UI)',
    walkin: 'Owner manual entry (already in UI)',
    other: 'Manual or custom channel adapter',
  });
})(window.FootballAcademy);
