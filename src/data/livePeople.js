/* global FootballAcademy */
(function (FA) {
  function isOwnerDashboardRole(user) {
    if (!user) return false;
    if (user.role === 'parent' || user.role === 'coach') return false;
    if (FA.isManagementRole) return FA.isManagementRole(user.role);
    return user.role === 'owner' || user.role === 'co_owner' || user.role === 'admin';
  }

  FA.pageNeedsLivePeople = function (parsed, user) {
    // PUBLIC DEMO: never hydrate from API.
    if (FA.DEMO_MODE) return false;
    if (!user || !parsed) return false;
    if (user.role === 'parent') return true;
    if (user.role === 'coach') {
      return (
        parsed.pageId === 'dashboard' ||
        parsed.pageId === 'today' ||
        parsed.pageId === 'trainings' ||
        parsed.pageId === 'groups' ||
        parsed.pageId === 'children' ||
        parsed.pageId === 'attendance' ||
        parsed.pageId === 'progress' ||
        parsed.pageId === 'tasks'
      );
    }
    if (parsed.pageId === 'dashboard' && isOwnerDashboardRole(user)) return true;
    if (parsed.pageId === 'children') return true;
    if (parsed.pageId === 'groups') return true;
    if (parsed.pageId === 'coaches') return true;
    if (parsed.pageId === 'applications') return true;
    if (parsed.pageId === 'schedule' && isOwnerDashboardRole(user)) return true;
    if (parsed.pageId === 'attendance' && isOwnerDashboardRole(user)) return true;
    if (parsed.pageId === 'subscriptions' && isOwnerDashboardRole(user)) return true;
    if (parsed.pageId === 'payments' && isOwnerDashboardRole(user)) return true;
    if (parsed.pageId === 'expenses' && isOwnerDashboardRole(user)) return true;
    if (parsed.pageId === 'progress') return true;
    if (parsed.pageId === 'users' || parsed.pageId === 'employees') return true;
    if (parsed.pageId === 'academies' || parsed.pageId === 'settings') return true;
    if (parsed.pageId === 'analytics') return true;
    if (parsed.pageId === 'tasks') return true;
    return false;
  };

  /**
   * Owner dashboard shares liveKey "mgmt-core" with other pages. Visiting Children
   * first can mark the key loaded without payments/parents — Dashboard then mixed
   * live children with mock finance. Require full dashboard datasets before skip.
   */
  FA.ownerDashboardLiveReady = function () {
    var ls = FA.liveStore;
    if (!ls) return false;
    return (
      ls.lastChildrenQuery != null &&
      ls.lastGroupsQuery != null &&
      ls.lastApplicationsQuery != null &&
      ls.lastSessionsQuery != null &&
      ls.lastSubscriptionsQuery != null &&
      ls.lastPaymentsQuery != null &&
      ls.lastExpensesQuery != null &&
      ls.lastParentsQuery != null &&
      ls.lastEmployeesQuery != null &&
      ls.lastDashboardAnalyticsQuery != null
    );
  };

  FA.ensureLivePeopleData = async function (user, academyId) {
    if (FA.DEMO_MODE) return;
    var orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
    var tasks = [];
    var parsed =
      typeof FA.parseAppPath === 'function' && typeof location !== 'undefined'
        ? FA.parseAppPath(String(location.hash || '').replace(/^#/, '') || '/')
        : null;
    var pageId = parsed && parsed.pageId;
    var needCoreStats =
      isOwnerDashboardRole(user) &&
      (pageId === 'dashboard' ||
        pageId === 'analytics' ||
        pageId === 'academies' ||
        pageId === 'settings' ||
        pageId === 'children' ||
        pageId === 'groups' ||
        pageId === 'applications' ||
        pageId === 'schedule' ||
        pageId === 'attendance' ||
        pageId === 'payments' ||
        pageId === 'expenses');
    var needChildren =
      needCoreStats ||
      pageId === 'children' ||
      pageId === 'subscriptions' ||
      pageId === 'payments' ||
      pageId === 'progress' ||
      user.role === 'parent' ||
      ((pageId === 'users' || pageId === 'employees') && FA._usersTab !== 'parents') ||
      (user.role === 'coach' &&
        (pageId === 'dashboard' ||
          pageId === 'children' ||
          pageId === 'groups' ||
          pageId === 'attendance' ||
          pageId === 'progress'));
    var needGroups =
      needCoreStats ||
      pageId === 'groups' ||
      pageId === 'coaches' ||
      pageId === 'applications' ||
      pageId === 'schedule' ||
      pageId === 'attendance' ||
      pageId === 'children' ||
      ((pageId === 'users' || pageId === 'employees') && FA._usersTab !== 'parents') ||
      (user.role === 'coach' &&
        (pageId === 'dashboard' ||
          pageId === 'groups' ||
          pageId === 'today' ||
          pageId === 'trainings' ||
          pageId === 'children' ||
          pageId === 'attendance'));
    var needEmployees =
      pageId === 'coaches' ||
      pageId === 'children' ||
      pageId === 'tasks' ||
      (isOwnerDashboardRole(user) &&
        (pageId === 'dashboard' ||
          pageId === 'groups' ||
          ((pageId === 'users' || pageId === 'employees') && FA._usersTab !== 'parents')));
    var needCoaches = needEmployees;
    var needApplications = needCoreStats || pageId === 'applications' || pageId === 'children';
    var needSessions =
      needCoreStats ||
      pageId === 'schedule' ||
      pageId === 'attendance' ||
      pageId === 'children' ||
      user.role === 'parent' ||
      (user.role === 'coach' &&
        (pageId === 'dashboard' ||
          pageId === 'today' ||
          pageId === 'trainings' ||
          pageId === 'children' ||
          pageId === 'attendance'));
    var needAttendance = pageId === 'attendance' || user.role === 'parent';
    var needSubscriptions =
      (isOwnerDashboardRole(user) &&
        (pageId === 'subscriptions' ||
          pageId === 'payments' ||
          pageId === 'dashboard' ||
          pageId === 'groups' ||
          pageId === 'children')) ||
      user.role === 'parent' ||
      (isOwnerDashboardRole(user) && pageId === 'children');
    var needSchedules =
      pageId === 'groups' ||
      pageId === 'schedule' ||
      (user.role === 'coach' && (pageId === 'groups' || pageId === 'trainings'));
    var needPayments =
      (isOwnerDashboardRole(user) &&
        (pageId === 'payments' ||
          pageId === 'dashboard' ||
          pageId === 'subscriptions' ||
          pageId === 'children')) ||
      user.role === 'parent';
    var needExpenses =
      isOwnerDashboardRole(user) && (pageId === 'expenses' || pageId === 'dashboard');
    var needProgress =
      pageId === 'progress' ||
      pageId === 'goals' ||
      pageId === 'comments' ||
      pageId === 'results' ||
      (user.role === 'parent' &&
        (pageId === 'dashboard' ||
          pageId === 'progress' ||
          pageId === 'profile' ||
          pageId === 'subscription')) ||
      (user.role === 'coach' && (pageId === 'dashboard' || pageId === 'progress'));

    function track(promise) {
      return promise.catch(function (err) {
        if (err && err.status === 401) throw err;
        return null;
      });
    }

    // Progress page list must not be swallowed: a silent failure leaves
    // lastProgressQuery=null and the UI falls back to mock (empty after F5).
    function trackProgress(promise) {
      return promise.catch(function (err) {
        if (err && err.status === 401) throw err;
        if (needProgress) throw err;
        return null;
      });
    }

    if (user.role === 'parent') {
      tasks.push(
        track(
          FA.childrenApi.list({ limit: 100 }).then(function (res) {
            if (user && Array.isArray(res.items)) {
              user.childIds = res.items.map(function (c) {
                return c.id;
              });
              user.childId = user.childIds[0] || null;
            }
            return res;
          }),
        ),
      );
    } else if (needChildren && FA.childrenApi && FA.childrenApi.list) {
      var childQuery = { limit: 100 };
      if (orgId) childQuery.organizationId = orgId;
      var childStatus =
        pageId === 'children' && FA._childFilters && FA._childFilters.status
          ? FA._childFilters.status
          : 'active';
      childQuery.status = childStatus;
      tasks.push(track(FA.childrenApi.list(childQuery)));
    }

    var needParents =
      (FA._usersTab === 'parents' && user.role !== 'parent') ||
      (isOwnerDashboardRole(user) && pageId === 'dashboard');
    if (needParents && FA.parentsApi && FA.parentsApi.list && user.role !== 'parent') {
      var parentQuery = { limit: 100 };
      if (orgId) parentQuery.organizationId = orgId;
      tasks.push(track(FA.parentsApi.list(parentQuery)));
    }
    // Users → Parents card needs live children for link/unlink dropdown.
    if (
      FA._usersTab === 'parents' &&
      user.role !== 'parent' &&
      !needChildren &&
      FA.childrenApi &&
      FA.childrenApi.list
    ) {
      var parentChildQuery = { limit: 100 };
      if (orgId) parentChildQuery.organizationId = orgId;
      tasks.push(track(FA.childrenApi.list(parentChildQuery)));
    }

    if (needGroups && FA.groupsApi && FA.groupsApi.list) {
      var groupQuery = { limit: 100 };
      if (orgId) groupQuery.organizationId = orgId;
      if (pageId === 'applications' && !needCoreStats) groupQuery.status = 'active';
      tasks.push(track(FA.groupsApi.list(groupQuery)));
    }

    if (needEmployees && FA.employeesApi && FA.employeesApi.list && user.role !== 'parent') {
      var empQuery = { limit: 100 };
      // Staff tab needs all staff roles; coaches page still receives full list
      // and filters client-side via getLiveCoaches (role=coach).
      if (orgId) empQuery.organizationId = orgId;
      tasks.push(track(FA.employeesApi.list(empQuery)));
    }

    if (needApplications && FA.applicationsApi && FA.applicationsApi.list) {
      var appQuery = { limit: 100 };
      if (orgId) appQuery.organizationId = orgId;
      tasks.push(track(FA.applicationsApi.list(appQuery)));
    }

    if (needSessions && FA.sessionsApi && FA.sessionsApi.list) {
      var sessionQuery = { limit: 100 };
      if (orgId && user.role !== 'parent') sessionQuery.organizationId = orgId;
      tasks.push(
        FA.sessionsApi
          .list(sessionQuery)
          .then(function (res) {
            if (FA.liveStore) FA.liveStore.sessionsError = null;
            return res;
          })
          .catch(function (err) {
            if (err && err.status === 401) throw err;
            if (FA.liveStore) {
              FA.liveStore.sessionsError = err || { message: 'sessions list failed' };
              // Keep empty list on first failure — never fall back to mock for API-login.
              if (FA.liveStore.lastSessionsQuery == null) {
                FA.liveStore.setSessions([], null);
                FA.liveStore.lastSessionsQuery = sessionQuery;
                FA.liveStore.sessionsError = err || { message: 'sessions list failed' };
              }
            }
            return null;
          }),
      );
    }

    if (needSchedules && FA.schedulesApi && FA.schedulesApi.list) {
      var schedQuery = { limit: 100 };
      if (orgId && user.role !== 'parent') schedQuery.organizationId = orgId;
      tasks.push(track(FA.schedulesApi.list(schedQuery)));
    }

    if (
      needSubscriptions &&
      FA.subscriptionsApi &&
      FA.subscriptionsApi.list &&
      user.role !== 'coach'
    ) {
      var subQuery = { limit: 100 };
      if (orgId && user.role !== 'parent') subQuery.organizationId = orgId;
      tasks.push(track(FA.subscriptionsApi.list(subQuery)));
    }

    if (needPayments && FA.paymentsApi && FA.paymentsApi.list && user.role !== 'coach') {
      var payQuery = { limit: 100 };
      // Parent payments are scoped by ParentChild on the backend — do not force org filter.
      if (orgId && user.role !== 'parent') payQuery.organizationId = orgId;
      tasks.push(track(FA.paymentsApi.list(payQuery)));
    }

    if (needExpenses && FA.expensesApi && FA.expensesApi.list && user.role !== 'coach') {
      var expQuery = { limit: 100 };
      if (orgId) expQuery.organizationId = orgId;
      tasks.push(track(FA.expensesApi.list(expQuery)));
    }

    if (needProgress && FA.progressApi && FA.progressApi.list) {
      var progQuery = { limit: 100 };
      // Full list for all roles. Backend scopes Coach/Parent/Owner.
      // Do not pass childId here — that would skip setProgress and break
      // the Progress page after F5.
      if (orgId && user.role !== 'parent') progQuery.organizationId = orgId;
      tasks.push(trackProgress(FA.progressApi.list(progQuery)));
    }

    var needNotifications = !!FA.notificationsApi;
    if (needNotifications && FA.notificationsApi.list) {
      var nQuery = { limit: 50 };
      if (orgId) nQuery.organizationId = orgId;
      tasks.push(
        track(
          FA.notificationsApi.list(nQuery).then(function () {
            return FA.notificationsApi.unreadCount({ organizationId: orgId || undefined });
          }),
        ),
      );
    }

    var needTasks =
      user.role !== 'parent' &&
      FA.tasksApi &&
      (pageId === 'dashboard' || pageId === 'tasks');
    if (needTasks) {
      var tQuery = { limit: 100, scope: pageId === 'dashboard' ? 'mine' : 'all' };
      if (orgId) tQuery.organizationId = orgId;
      tasks.push(track(FA.tasksApi.list(tQuery)));
    }

    var needAttention =
      user.role !== 'parent' &&
      FA.attentionApi &&
      (pageId === 'dashboard' || pageId === 'tasks');
    if (needAttention && orgId) {
      var todayIso = new Date().toISOString().slice(0, 10);
      tasks.push(
        track(
          FA.attentionApi.list({
            organizationId: orgId,
            today: todayIso,
          }),
        ),
      );
    }

    if (pageId === 'settings' && FA.meApi && FA.meApi.get) {
      FA._meProfileLoading = true;
      tasks.push(
        track(
          FA.meApi
            .get()
            .then(function (u) {
              FA._meProfile = u;
              FA._meProfileError = null;
              FA._meProfileLoading = false;
            })
            .catch(function (err) {
              FA._meProfileLoading = false;
              FA._meProfileError = (err && err.message) || 'error';
              if (err && err.status === 401) throw err;
              return null;
            }),
        ),
      );
    }

    if (
      pageId === 'settings' &&
      FA._settingsTab === 'audit' &&
      FA.auditApi &&
      FA.auditApi.list &&
      orgId &&
      FA.canViewAuditLog &&
      FA.canViewAuditLog(user, academyId)
    ) {
      var af = FA._auditFilters || {};
      tasks.push(
        track(
          FA.auditApi
            .list({
              organizationId: orgId,
              page: FA._auditPage || 1,
              limit: 20,
              action: af.action || undefined,
              entityType: af.entityType || undefined,
              userId: af.userId || undefined,
              from: af.from || undefined,
              to: af.to || undefined,
            })
            .catch(function (err) {
              if (FA.liveStore) FA.liveStore.auditLogsError = err || { message: 'audit failed' };
              if (err && err.status === 401) throw err;
              return null;
            }),
        ),
      );
    }

    await Promise.all(tasks);

    if (needAttendance && FA.attendanceApi && FA.attendanceApi.loadForSessions) {
      var sessions =
        FA.liveStore && Array.isArray(FA.liveStore.sessionsList)
          ? FA.liveStore.sessionsList
          : [];
      var ids = sessions
        .filter(function (s) {
          return (s.status || 'planned') !== 'cancelled';
        })
        .map(function (s) {
          return s.id;
        })
        .slice(0, 40);
      await track(FA.attendanceApi.loadForSessions(ids));
    }

    var needDashAnalytics =
      (pageId === 'dashboard' || pageId === 'analytics') &&
      user.role !== 'parent' &&
      FA.ensureDashboardAnalytics;
    if (needDashAnalytics) {
      await track(FA.ensureDashboardAnalytics(user, academyId));
    }
    var needFinAnalytics =
      pageId === 'analytics' &&
      user.role !== 'parent' &&
      user.role !== 'coach' &&
      FA.ensureFinancialAnalytics;
    if (needFinAnalytics) {
      await track(FA.ensureFinancialAnalytics(user, academyId));
    }
    var needAttAnalytics =
      pageId === 'analytics' && user.role !== 'parent' && FA.ensureAttendanceAnalytics;
    if (needAttAnalytics) {
      await track(FA.ensureAttendanceAnalytics(user, academyId));
    }
  };

  FA.renderLiveStateMessage = function (kind) {
    var t = FA.t;
    if (kind === 'loading') {
      return `<p class="boot" role="status">${FA.ui.escapeHtml(t('api.loading'))}</p>`;
    }
    if (kind === 'forbidden') {
      return `<div class="denied-page"><h1>${FA.ui.escapeHtml(t('denied.title'))}</h1><p>${FA.ui.escapeHtml(
        t('denied.noAccess'),
      )}</p></div>`;
    }
    if (kind === 'notfound') {
      return `<div class="denied-page"><h1>${FA.ui.escapeHtml(t('api.notFound'))}</h1></div>`;
    }
    return `<div class="denied-page"><h1>${FA.ui.escapeHtml(t('api.error'))}</h1><p>${FA.ui.escapeHtml(
      t('api.network'),
    )}</p></div>`;
  };
})(window.FootballAcademy);
