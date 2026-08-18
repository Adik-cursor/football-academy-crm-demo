/* global FootballAcademy */
/**
 * Demo session edit / reschedule / cancel + change history.
 */
(function (FA) {
  FA.WEEK_DAYS = FA.WEEK_DAYS || Object.freeze(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);

  /** API dayOfWeek (0=Sun … 6=Sat) ↔ UI weekday keys. */
  FA.dayOfWeekToKey = function (dayOfWeek) {
    var n = Number(dayOfWeek);
    if (isNaN(n)) return '';
    return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][n] || '';
  };

  FA.keyToDayOfWeek = function (key) {
    var map = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
    return map[String(key || '').toLowerCase()];
  };

  FA.dayOfWeekLabel = function (dayOfWeek) {
    var key = FA.dayOfWeekToKey(dayOfWeek);
    return key ? FA.t('day.' + key) : String(dayOfWeek != null ? dayOfWeek : '—');
  };

  /** Local calendar YYYY-MM-DD (never UTC toISOString). */
  FA.getLocalTodayIso = function () {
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

  FA.sessionDateIso = function (session) {
    return String((session && session.date) || '').slice(0, 10);
  };

  /**
   * Partition non-cancelled sessions by calendar date vs today.
   * @returns {{ today: object[], upcoming: object[], past: object[], todayIso: string }}
   */
  FA.partitionSessionsByDate = function (sessions, todayIso) {
    var today = todayIso || FA.getLocalTodayIso();
    var todayList = [];
    var upcoming = [];
    var past = [];
    (sessions || []).forEach(function (s) {
      if (!s) return;
      if ((s.status || 'planned') === 'cancelled') return;
      var d = FA.sessionDateIso(s);
      if (!d) return;
      if (d === today) todayList.push(s);
      else if (d > today) upcoming.push(s);
      else past.push(s);
    });
    function byDateTime(a, b) {
      var da = FA.sessionDateIso(a);
      var db = FA.sessionDateIso(b);
      if (da !== db) return da < db ? -1 : 1;
      return String(a.time || '').localeCompare(String(b.time || ''));
    }
    todayList.sort(byDateTime);
    upcoming.sort(byDateTime);
    past.sort(function (a, b) {
      return -byDateTime(a, b);
    });
    return { today: todayList, upcoming: upcoming, past: past, todayIso: today };
  };

  /** Find live duplicate: same group + date + start time (active/non-cancelled). */
  FA.findDuplicateSession = function (groupId, date, time, excludeId) {
    var dateIso = String(date || '').slice(0, 10);
    var start = String(time || '').slice(0, 5);
    var list =
      FA.liveStore && Array.isArray(FA.liveStore.sessionsList)
        ? FA.liveStore.sessionsList
        : [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s || (excludeId && s.id === excludeId)) continue;
      if ((s.status || 'planned') === 'cancelled') continue;
      if (String(s.groupId) !== String(groupId)) continue;
      if (FA.sessionDateIso(s) !== dateIso) continue;
      if (String(s.time || s.startTime || '').slice(0, 5) !== start) continue;
      return s;
    }
    return null;
  };

  FA.countSessionChildren = function (session) {
    if (!session) return 0;
    if (session.childrenCount != null) return Number(session.childrenCount) || 0;
    if (session.memberCount != null) return Number(session.memberCount) || 0;
    var gid = session.groupId;
    if (gid && FA.getGroupChildrenCount) return FA.getGroupChildrenCount(gid);
    var g = gid && FA.getGroupById ? FA.getGroupById(gid) : null;
    if (g && g.memberCount != null) return Number(g.memberCount) || 0;
    if (g && Array.isArray(g.members)) return g.members.length;
    return 0;
  };

  FA.SESSION_STATUSES = Object.freeze(['planned', 'cancelled', 'rescheduled']);
  FA.SCHEDULE_CHANGE_REASONS = Object.freeze([
    'coach_sick',
    'field_unavailable',
    'weather',
    'competition',
    'holiday',
    'other',
  ]);

  FA.scheduleReasonLabel = function (code) {
    return FA.t('schedule.reason.' + code);
  };

  FA.sessionStatusLabel = function (code) {
    return FA.t('sessionStatus.' + (code || 'planned'));
  };

  FA.sessionStatusBadgeHtml = function (status) {
    const code = status || 'planned';
    const escape = FA.ui.escapeHtml;
    const mark =
      code === 'cancelled' ? '❌' : code === 'rescheduled' ? '🔄' : '📅';
    return `<span class="session-badge session-badge--${escape(code)}"><span aria-hidden="true">${mark}</span> ${escape(
      FA.sessionStatusLabel(code),
    )}</span>`;
  };

  FA.weekdayKeyFromIso = function (iso) {
    const d = new Date(String(iso || '') + 'T12:00:00');
    if (isNaN(d.getTime())) return '';
    return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][d.getDay()];
  };

  FA.weekdayLabelFromIso = function (iso) {
    const key = FA.weekdayKeyFromIso(iso);
    return key ? FA.t('day.' + key) : '';
  };

  /** Move iso date to the selected weekday within the same week (Mon–Sun). */
  FA.dateWithWeekday = function (iso, weekdayKey) {
    const base = new Date(String(iso || FA.DEMO_TODAY || '2026-08-12') + 'T12:00:00');
    if (isNaN(base.getTime())) return iso;
    const map = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
    const target = map[weekdayKey];
    if (target == null) return iso;
    const current = base.getDay();
    const diff = target - current;
    base.setDate(base.getDate() + diff);
    const y = base.getFullYear();
    const m = String(base.getMonth() + 1).padStart(2, '0');
    const d = String(base.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  };

  FA.getSessionById = function (id) {
    if (!id) return null;
    if (FA.getLiveSessionById) {
      const live = FA.getLiveSessionById(id);
      if (live) return live;
    }
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (
      (FA.mockData.sessions || []).find(function (s) {
        return s.id === id;
      }) || null
    );
  };

  FA.dashboardTitle = function (role) {
    const key = 'dash.title.' + (role || 'owner');
    const value = FA.t(key);
    return value === key ? FA.t('dash.title.owner') : value;
  };

  FA.canEditSchedule = function (user, academyId) {
    if (!user || user.role === 'parent') return false;
    if (user.role === 'owner' || user.role === 'co_owner') return true;
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return FA.can(user, 'schedule_edit', academyId);
    if (user.role === 'coach') return !!FA.COACH_PERMISSIONS.schedule_edit;
    return FA.can(user, 'schedule_edit', academyId);
  };

  FA.canEditSession = function (user, session) {
    if (!user || !session || user.role === 'parent') return false;
    const group = FA.getGroupById(session.groupId);
    const academyId = session.academyId || (group && group.academyId) || null;
    if (!FA.canEditSchedule(user, academyId)) return false;
    if (user.role === 'coach') {
      const coachKey = user.id || user.coachId;
      if (!coachKey) return false;
      if (group && (group.coachId === coachKey || group.coachUserId === coachKey)) return true;
      if (Array.isArray(group && group.coaches)) {
        for (let i = 0; i < group.coaches.length; i++) {
          const link = group.coaches[i];
          const id = link.coachUserId || (link.coach && link.coach.id);
          if (id === coachKey) return true;
        }
      }
      return session.coachId === coachKey;
    }
    if (academyId && user.role !== 'owner' && !FA.userHasAcademyAccess(user, academyId)) {
      return false;
    }
    return true;
  };

  function snapshotSession(session) {
    return {
      date: session.date,
      time: session.time,
      place: session.place || '',
      coachId: session.coachId || '',
      type: session.type || 'training',
      topic: session.topic || '',
      status: session.status || 'planned',
    };
  }

  function pushHistory(session, actor, action, reason, before, after) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    session.changeHistory = session.changeHistory || [];
    session.changeHistory.unshift({
      id: 'sch-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      at: (FA.DEMO_TODAY || '2026-08-12') + ' ' + hh + ':' + mm,
      changedBy: actor && actor.id,
      action: action,
      reason: reason || '',
      before: before,
      after: after,
    });
  }

  FA.ensureSessionMeta = function (session) {
    if (!session) return;
    if (!session.status) session.status = 'planned';
    if (!Array.isArray(session.changeHistory)) session.changeHistory = [];
  };

  function currentScheduleActor() {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      const session = FA.authService.getSession && FA.authService.getSession();
      return session && session.user;
    }
    const demo = FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession();
    return demo && demo.user;
  }

  function isApiLogin() {
    return !!(
      FA.authService &&
      FA.authService.isAuthenticated &&
      FA.authService.isAuthenticated()
    );
  }

  function mapUiPayloadToApiPatch(session, payload) {
    const p = payload || {};
    const date = String(p.date || session.date || '').trim();
    const time = String(p.time || session.time || '').trim();
    const startTime = time.length >= 5 ? time.slice(0, 5) : time;
    const endTime =
      session.endTime && session.time === startTime
        ? session.endTime
        : FA.addHourToTime
          ? FA.addHourToTime(startTime)
          : startTime;
    const body = {};
    if (date) body.date = date;
    if (startTime) body.startTime = startTime;
    if (endTime) body.endTime = endTime;
    if (p.place != null || p.field != null) {
      body.field = String(p.place != null ? p.place : p.field || '').trim() || null;
    }
    if (p.coachId != null && String(p.coachId).trim()) {
      body.coachId = String(p.coachId).trim();
    }
    if (p.type === 'game' || p.type === 'training') body.type = p.type;
    if (p.status != null) {
      body.status = FA.toApiSessionStatus
        ? FA.toApiSessionStatus(p.status)
        : p.status === 'cancelled'
          ? 'cancelled'
          : 'scheduled';
    }
    // Never send groupId — backend contract forbids changing group on PATCH.
    return body;
  }

  /**
   * Demo: sync in-memory. API-login: Promise → PATCH /api/sessions/:id (no groupId).
   */
  FA.updateSession = function (sessionId, payload) {
    if (isApiLogin()) {
      if (!FA.sessionsApi || !FA.sessionsApi.update) {
        return Promise.resolve({ ok: false, errorKey: 'api.error' });
      }
      const session = FA.getSessionById(sessionId);
      if (!session) return Promise.resolve({ ok: false, errorKey: 'schedule.missing' });
      const actor = currentScheduleActor();
      if (!FA.canEditSession(actor, session)) {
        return Promise.resolve({ ok: false, errorKey: 'denied.title' });
      }
      const body = mapUiPayloadToApiPatch(session, payload);
      if (!body.date || !body.startTime) {
        return Promise.resolve({ ok: false, errorKey: 'schedule.required' });
      }
      return FA.sessionsApi
        .update(sessionId, body)
        .then(function (updated) {
          return { ok: true, session: updated };
        })
        .catch(function (err) {
          return { ok: false, errorKey: (err && err.errorKey) || 'api.error', error: err };
        });
    }

    const session = FA.getSessionById(sessionId);
    if (!session) return { ok: false, errorKey: 'schedule.missing' };
    const actor = currentScheduleActor();
    if (!FA.canEditSession(actor, session)) return { ok: false, errorKey: 'denied.title' };

    const before = snapshotSession(session);
    const p = payload || {};
    const date = String(p.date || session.date).trim();
    const time = String(p.time || session.time).trim();
    const place = String(p.place != null ? p.place : session.place || '').trim();
    const coachId = String(p.coachId || session.coachId || '').trim();
    const type = p.type === 'game' ? 'game' : 'training';
    const topic = String(p.topic != null ? p.topic : session.topic || '').trim();
    const status = FA.SESSION_STATUSES.indexOf(p.status) !== -1 ? p.status : session.status || 'planned';
    const reason = String(p.reason || '').trim();

    if (!date || !time || !coachId) return { ok: false, errorKey: 'schedule.required' };

    session.date = date;
    session.time = time;
    session.place = place;
    session.coachId = coachId;
    session.type = type;
    session.topic = topic;
    if (p.status) session.status = status;
    else if (session.status === 'cancelled') {
      /* keep cancelled unless explicitly changed */
    } else if (date !== before.date || time !== before.time) {
      session.status = 'rescheduled';
    }

    const after = snapshotSession(session);
    pushHistory(session, actor, 'edit', reason, before, after);
    return { ok: true, session: session };
  };

  /**
   * Demo: sync. API-login: Promise → POST /api/sessions/:id/reschedule
   */
  FA.rescheduleSession = function (sessionId, payload) {
    if (isApiLogin()) {
      if (!FA.sessionsApi || !FA.sessionsApi.reschedule) {
        return Promise.resolve({ ok: false, errorKey: 'api.error' });
      }
      const session = FA.getSessionById(sessionId);
      if (!session) return Promise.resolve({ ok: false, errorKey: 'schedule.missing' });
      const actor = currentScheduleActor();
      if (!FA.canEditSession(actor, session)) {
        return Promise.resolve({ ok: false, errorKey: 'denied.title' });
      }
      const uiStatus = session.status || 'planned';
      if (uiStatus === 'cancelled') {
        return Promise.resolve({ ok: false, errorKey: 'schedule.alreadyCancelled' });
      }
      const date = String((payload && payload.date) || '').trim();
      const time = String((payload && payload.time) || '').trim();
      const startTime = time.length >= 5 ? time.slice(0, 5) : time;
      if (!date || !startTime) {
        return Promise.resolve({ ok: false, errorKey: 'schedule.required' });
      }
      const endTime = FA.addHourToTime ? FA.addHourToTime(startTime) : startTime;
      const body = {
        date: date,
        startTime: startTime,
        endTime: endTime,
        field:
          payload && payload.place != null
            ? String(payload.place).trim() || null
            : undefined,
        reason: payload && payload.reason != null ? String(payload.reason).trim() || null : null,
      };
      return FA.sessionsApi
        .reschedule(sessionId, body)
        .then(function (updated) {
          return { ok: true, session: updated };
        })
        .catch(function (err) {
          return { ok: false, errorKey: (err && err.errorKey) || 'api.error', error: err };
        });
    }

    const session = FA.getSessionById(sessionId);
    if (!session) return { ok: false, errorKey: 'schedule.missing' };
    const actor = currentScheduleActor();
    if (!FA.canEditSession(actor, session)) return { ok: false, errorKey: 'denied.title' };
    if ((session.status || 'planned') === 'cancelled') {
      return { ok: false, errorKey: 'schedule.alreadyCancelled' };
    }

    const before = snapshotSession(session);
    const date = String((payload && payload.date) || '').trim();
    const time = String((payload && payload.time) || '').trim();
    const reason = String((payload && payload.reason) || '').trim();
    if (!date || !time) return { ok: false, errorKey: 'schedule.required' };

    session.previousDate = session.date;
    session.previousTime = session.time;
    session.date = date;
    session.time = time;
    if (payload.place != null) session.place = String(payload.place).trim();
    session.status = 'rescheduled';
    session.changeReason = reason;

    const after = snapshotSession(session);
    pushHistory(session, actor, 'reschedule', reason, before, after);
    return { ok: true, session: session };
  };

  /**
   * Demo: sync. API-login: Promise → POST /api/sessions/:id/cancel (soft cancel).
   */
  FA.cancelSession = function (sessionId, reason) {
    if (isApiLogin()) {
      if (!FA.sessionsApi || !FA.sessionsApi.cancel) {
        return Promise.resolve({ ok: false, errorKey: 'api.error' });
      }
      const session = FA.getSessionById(sessionId);
      if (!session) return Promise.resolve({ ok: false, errorKey: 'schedule.missing' });
      const actor = currentScheduleActor();
      if (!FA.canEditSession(actor, session)) {
        return Promise.resolve({ ok: false, errorKey: 'denied.title' });
      }
      if ((session.status || 'planned') === 'cancelled') {
        return Promise.resolve({ ok: false, errorKey: 'schedule.alreadyCancelled' });
      }
      return FA.sessionsApi
        .cancel(sessionId, reason)
        .then(function (updated) {
          return { ok: true, session: updated };
        })
        .catch(function (err) {
          return { ok: false, errorKey: (err && err.errorKey) || 'api.error', error: err };
        });
    }

    const session = FA.getSessionById(sessionId);
    if (!session) return { ok: false, errorKey: 'schedule.missing' };
    const actor = currentScheduleActor();
    if (!FA.canEditSession(actor, session)) return { ok: false, errorKey: 'denied.title' };
    if ((session.status || 'planned') === 'cancelled') {
      return { ok: false, errorKey: 'schedule.alreadyCancelled' };
    }

    const before = snapshotSession(session);
    session.status = 'cancelled';
    session.changeReason = String(reason || '').trim();
    const after = snapshotSession(session);
    pushHistory(session, actor, 'cancel', session.changeReason, before, after);
    return { ok: true, session: session };
  };

  (function migrateSessions() {
    (FA.mockData.sessions || []).forEach(function (s) {
      FA.ensureSessionMeta(s);
    });
  })();
})(window.FootballAcademy);
