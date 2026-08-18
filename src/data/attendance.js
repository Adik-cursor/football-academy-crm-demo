/* global FootballAcademy */
/**
 * Demo attendance ↔ subscription remaining sessions.
 * Payment status does not affect remainingTrainings.
 */
(function (FA) {
  /** Confirmed visit that consumes one subscription session. */
  FA.isAttendanceConsuming = function (status) {
    return status === 'present' || status === 'late';
  };

  FA.findAttendanceRow = function (childId, sessionId) {
    if (FA.liveStore && FA.liveStore.attendanceBySessionId && sessionId) {
      const liveRows = FA.liveStore.attendanceBySessionId[sessionId] || [];
      const live = liveRows.find(function (row) {
        return row.childId === childId;
      });
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (
      (FA.mockData.attendance || []).find(function (row) {
        return row.childId === childId && row.sessionId === sessionId;
      }) || null
    );
  };

  /**
   * Unique sessions with consuming status (present/late).
   * Same child+session never counted twice.
   */
  FA.countUsedTrainingsForChild = function (childId) {
    const seen = {};
    let count = 0;
    (FA.mockData.attendance || []).forEach(function (row) {
      if (row.childId !== childId) return;
      if (!FA.isAttendanceConsuming(row.status)) return;
      if (!row.sessionId || seen[row.sessionId]) return;
      seen[row.sessionId] = true;
      count += 1;
    });
    return count;
  };

  /**
   * Recalculate subscription.attended / remainingTrainings from attendance rows.
   * remaining = totalTrainings - used
   */
  FA.syncSubscriptionAttendance = function (childId) {
    const sub = FA.getActiveSubscriptionForChild
      ? FA.getActiveSubscriptionForChild(childId)
      : (FA.mockData.subscriptions || []).find(function (s) {
          return s.childId === childId;
        });
    if (!sub || sub._source === 'api') return sub || null;
    const total = Math.max(0, Number(sub.totalTrainings) || 0);
    const used = FA.countUsedTrainingsForChild(childId);
    sub.attended = used;
    sub.remainingTrainings = Math.max(0, total - used);
    return sub;
  };

  FA.syncAllSubscriptionAttendance = function () {
    const seen = {};
    (FA.mockData.subscriptions || []).forEach(function (sub) {
      if (!sub || !sub.childId || seen[sub.childId]) return;
      seen[sub.childId] = true;
      FA.syncSubscriptionAttendance(sub.childId);
    });
  };

  /**
   * Upsert attendance for child+session and sync subscription.
   * Re-saving the same status is idempotent (no double charge).
   * present → absent restores remaining.
   *
   * @returns {{ ok:boolean, row?:object, subscription?:object, errorKey?:string }}
   */
  FA.setAttendanceStatus = function (childId, sessionId, status, extras) {
    const child = FA.getChildById(childId);
    if (!child) return { ok: false, errorKey: 'modal.child.missing' };
    const session = FA.getSessionById
      ? FA.getSessionById(sessionId)
      : (FA.mockData.sessions || []).find(function (s) {
          return s.id === sessionId;
        });
    if (!session && !(extras && extras.allowMissingSession)) {
      return { ok: false, errorKey: 'schedule.missing' };
    }
    const next = String(status || '').trim();
    if (next !== 'present' && next !== 'absent' && next !== 'late') {
      return { ok: false, errorKey: 'owner.attendance.badStatus' };
    }

    let row = FA.findAttendanceRow(childId, sessionId);
    if (row && row.status === next) {
      const sub = FA.syncSubscriptionAttendance(childId);
      return { ok: true, row: row, subscription: sub, unchanged: true };
    }

    const meta = extras || {};
    if (!row) {
      row = {
        childId: childId,
        childName: child.name,
        sessionId: sessionId,
        date: meta.date || (session && session.date) || FA.DEMO_TODAY || '2026-08-12',
        status: next,
        academyId: child.academyId || (session && session.academyId) || null,
      };
      FA.mockData.attendance.push(row);
    } else {
      row.status = next;
      if (meta.date) row.date = meta.date;
      if (!row.academyId) row.academyId = child.academyId || null;
      if (!row.childName) row.childName = child.name;
    }

    const subscription = FA.syncSubscriptionAttendance(childId);
    return { ok: true, row: row, subscription: subscription };
  };

  FA.syncAllSubscriptionAttendance();
})(window.FootballAcademy);
