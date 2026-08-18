/* global FootballAcademy */
(function (FA) {
  FA.renderOwnerPage = function (ctx, pageId) {
    const t = FA.t;
    const user = ctx.user;
    const data = ctx.data;
    const academyId = ctx.academyId || FA.getSelectedAcademyId(user);
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const liveChildren =
      FA.liveStore && FA.liveStore.lastChildrenQuery != null && Array.isArray(FA.liveStore.childrenList)
        ? FA.liveStore.childrenList
        : null;
    const children = liveChildren
      ? liveChildren.filter(function (c) {
          if (!academyId) return true;
          const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
          return c.academyId === academyId || (orgId && c.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(data.children, academyId);
    const liveGroups =
      FA.liveStore && FA.liveStore.lastGroupsQuery != null && Array.isArray(FA.liveStore.groupsList)
        ? FA.liveStore.groupsList
        : null;
    const groups = liveGroups
      ? liveGroups.filter(function (g) {
          if (!academyId) return true;
          const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
          return g.academyId === academyId || (orgId && g.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(data.groups, academyId);
    const liveApplications =
      FA.liveStore &&
      FA.liveStore.lastApplicationsQuery != null &&
      Array.isArray(FA.liveStore.applicationsList)
        ? FA.liveStore.applicationsList
        : null;
    const applications = liveApplications
      ? liveApplications.filter(function (a) {
          if (!academyId) return true;
          const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
          return a.academyId === academyId || (orgId && a.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(data.applications, academyId);
    const liveCoaches = FA.getLiveCoaches ? FA.getLiveCoaches(academyId) : null;
    const coaches =
      liveCoaches != null
        ? liveCoaches
        : apiSession
          ? []
          : FA.filterByAcademy(data.coaches, academyId);
    const liveSessions =
      FA.liveStore && FA.liveStore.lastSessionsQuery != null && Array.isArray(FA.liveStore.sessionsList)
        ? FA.liveStore.sessionsList
        : null;
    const sessions = (liveSessions
      ? liveSessions.filter(function (s) {
          if (!academyId) return true;
          const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
          return s.academyId === academyId || (orgId && s.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(data.sessions, academyId)
    ).filter(function (s) {
      return (s.status || 'planned') !== 'cancelled';
    });
    const liveAttendance =
      FA.liveStore &&
      FA.liveStore.lastAttendanceQuery != null &&
      Array.isArray(FA.liveStore.attendanceList)
        ? FA.liveStore.attendanceList
        : null;
    const attendance = liveAttendance
      ? liveAttendance.filter(function (a) {
          if (!academyId) return true;
          const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
          return a.academyId === academyId || (orgId && a.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(data.attendance, academyId);
    const liveSubscriptions =
      FA.liveStore &&
      FA.liveStore.lastSubscriptionsQuery != null &&
      Array.isArray(FA.liveStore.subscriptionsList)
        ? FA.liveStore.subscriptionsList
        : null;
    const subscriptions = liveSubscriptions
      ? liveSubscriptions.filter(function (s) {
          if (!academyId) return true;
          const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
          return s.academyId === academyId || (orgId && s.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(data.subscriptions, academyId);
    const payments =
      FA.liveStore &&
      FA.liveStore.lastPaymentsQuery != null &&
      Array.isArray(FA.liveStore.paymentsList)
        ? FA.liveStore.paymentsList.filter(function (p) {
            if (!academyId) return true;
            const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
            return p.academyId === academyId || (orgId && p.organizationId === orgId);
          })
        : apiSession
          ? []
          : FA.filterByAcademy(data.payments, academyId);
    const expenses =
      FA.liveStore &&
      FA.liveStore.lastExpensesQuery != null &&
      Array.isArray(FA.liveStore.expensesList)
        ? FA.liveStore.expensesList.filter(function (e) {
            if (!academyId) return true;
            const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
            return e.academyId === academyId || (orgId && e.organizationId === orgId);
          })
        : apiSession
          ? []
          : FA.filterByAcademy(data.expenses, academyId);
    const progress =
      FA.hasLiveProgress && FA.hasLiveProgress()
        ? FA.liveStore.progressList.filter(function (p) {
            if (!academyId) return true;
            const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
            return p.academyId === academyId || (orgId && p.organizationId === orgId);
          })
        : FA.liveStore &&
            FA.liveStore.lastProgressQuery != null &&
            Array.isArray(FA.liveStore.progressList)
          ? FA.liveStore.progressList.filter(function (p) {
              if (!academyId) return true;
              const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
              return p.academyId === academyId || (orgId && p.organizationId === orgId);
            })
          : FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated()
            ? []
            : FA.filterByAcademy(data.progress, academyId);
    const today = FA.getLocalTodayIso
      ? FA.getLocalTodayIso()
      : FA.getCalendarTodayIso
        ? FA.getCalendarTodayIso()
        : (function () {
            const d = new Date();
            return (
              d.getFullYear() +
              '-' +
              String(d.getMonth() + 1).padStart(2, '0') +
              '-' +
              String(d.getDate()).padStart(2, '0')
            );
          })();
    const monthKey = today.slice(0, 7);
    const partitioned = FA.partitionSessionsByDate
      ? FA.partitionSessionsByDate(sessions, today)
      : {
          today: sessions.filter(function (s) {
            return String(s.date || '').slice(0, 10) === today;
          }),
          upcoming: sessions.filter(function (s) {
            return String(s.date || '').slice(0, 10) > today;
          }),
          past: [],
          todayIso: today,
        };
    const todaySessions = partitioned.today;
    const upcomingSessions = partitioned.upcoming;
    const finance = FA.getFinanceDashboardStats
      ? FA.getFinanceDashboardStats(academyId)
      : { paid: 0, awaiting: 0, debts: 0 };
    const monthExpenseTotal = expenses
      .filter(function (e) {
        if ((e.status || 'active') === 'cancelled') return false;
        return String(e.date || e.expenseDate || '').slice(0, 7) === monthKey;
      })
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

    function href(page) {
      return FA.hrefFor(user, page);
    }

    switch (pageId) {
      case 'dashboard': {
        const dash = FA.getLiveDashboardAnalytics ? FA.getLiveDashboardAnalytics() : null;
        const dashErr =
          apiSession && FA.liveStore && FA.liveStore.dashboardAnalyticsError
            ? FA.liveStore.dashboardAnalyticsError
            : null;
        const period = FA.resolveAnalyticsPeriod
          ? FA.resolveAnalyticsPeriod(
              (FA._analyticsPeriod && FA._analyticsPeriod.key) || 'month',
              FA._analyticsPeriod && FA._analyticsPeriod.from,
              FA._analyticsPeriod && FA._analyticsPeriod.to,
            )
          : { key: 'month', from: monthKey + '-01', to: today, today: today };

        function kvMini(rows) {
          return (
            '<div class="mini-stat-grid">' +
            rows
              .map(function (r) {
                return `<div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  r[0],
                )}</span><strong class="mini-stat__value">${FA.ui.escapeHtml(String(r[1]))}</strong></div>`;
              })
              .join('') +
            '</div>'
          );
        }

        const ch = (dash && dash.children) || {};
        const gr = (dash && dash.groups) || {};
        const co = (dash && dash.coaches) || {};
        const apps = (dash && dash.applications) || {};
        const att = (dash && dash.attendance) || {};
        const subs = (dash && dash.subscriptions) || null;
        const fin = (dash && dash.finance) || null;
        const todayBlock = (dash && dash.todayBlock) || null;
        const upcomingLive = (dash && dash.upcoming) || null;

        const childrenTotal =
          dash != null
            ? Number(ch.activeChildren != null ? ch.activeChildren : ch.totalActive || 0)
            : children.filter(function (c) {
                return (c.status || 'active') === 'active';
              }).length;
        const childrenArchived =
          dash != null
            ? Number(ch.archivedChildren || 0)
            : children.filter(function (c) {
                return (c.status || '') === 'archived';
              }).length;
        const groupsActive =
          dash != null
            ? Number(gr.active || 0)
            : groups.filter(function (g) {
                return (g.status || 'active') === 'active';
              }).length;
        const todayCount =
          todayBlock != null ? Number(todayBlock.sessionsCount || 0) : todaySessions.length;
        const upcomingList =
          upcomingLive != null
            ? upcomingLive
            : upcomingSessions.filter(function (s) {
                return (s.status || 'planned') !== 'cancelled';
              }).slice(0, 5);

        const conversion = dash
          ? {
              total: apps.total || 0,
              booked: apps.booked || 0,
              visited: apps.attended || 0,
              clients: apps.converted || 0,
              percent: apps.conversionRate || 0,
            }
          : FA.getApplicationConversion(applications);

        const statCards = [];
        if (FA.can(user, 'academies', academyId) || user.role === 'owner' || user.role === 'co_owner') {
          const acadList = FA.getAcademiesForUser(user);
          const activeCount = acadList.filter(function (a) {
            return a.status === 'active';
          }).length;
          statCards.push({
            label: t('owner.dash.academies'),
            value: acadList.length,
            hint: t('owner.dash.academiesHint').replace('{n}', String(activeCount)),
            href: href('academies'),
          });
        }
        if (FA.can(user, 'children', academyId)) {
          statCards.push({
            label: t('owner.dash.children'),
            value: childrenTotal,
            hint: t('owner.dash.childrenActive'),
            href: href('children'),
          });
          if (dash) {
            statCards.push({
              label: t('owner.dash.childrenArchived'),
              value: childrenArchived,
              hint: t('owner.dash.childrenArchivedHint'),
              href: href('children'),
            });
            statCards.push({
              label: t('owner.dash.childrenNew'),
              value: Number(ch.newThisMonth || 0),
              hint: t('owner.dash.childrenNewHint'),
              href: href('children'),
            });
            statCards.push({
              label: t('owner.dash.childrenNoGroup'),
              value: Number(ch.withoutGroup || 0),
              href: href('children'),
            });
            statCards.push({
              label: t('owner.dash.childrenNoSub'),
              value: Number(ch.withoutSubscription || 0),
              href: href('subscriptions'),
            });
            if (ch.withDebt != null) {
              statCards.push({
                label: t('owner.dash.childrenDebt'),
                value: Number(ch.withDebt || 0),
                href: href('payments'),
              });
            }
          }
        }
        if (FA.can(user, 'groups', academyId)) {
          statCards.push({
            label: t('owner.dash.groups'),
            value: groupsActive,
            hint:
              dash && gr.averageChildren != null
                ? t('owner.dash.groupsAvg').replace('{n}', String(gr.averageChildren))
                : undefined,
            href: href('groups'),
          });
        }
        if (FA.can(user, 'coaches', academyId) || FA.can(user, 'employees', academyId)) {
          statCards.push({
            label: t('owner.dash.coaches'),
            value: dash != null ? Number(co.active || 0) : coaches.length,
            hint:
              dash != null
                ? t('owner.dash.coachesHint')
                    .replace('{w}', String(co.withGroups || 0))
                    .replace('{wo}', String(co.withoutGroups || 0))
                : undefined,
            href: href('coaches'),
          });
        }
        if (FA.can(user, 'applications', academyId)) {
          statCards.push({
            label: t('owner.dash.applications'),
            value: dash != null ? Number(apps.new || 0) : applications.filter(function (a) {
              return a.status === 'new';
            }).length,
            href: href('applications'),
          });
        }
        if (FA.can(user, 'schedule', academyId)) {
          statCards.push({
            label: t('owner.dash.today'),
            value: todayCount,
            hint: today,
            href: href('schedule'),
          });
        }
        if (FA.can(user, 'employees', academyId)) {
          statCards.push({
            label: t('owner.dash.staff'),
            value: FA.countStaffUsers(academyId),
            href: href('users'),
            tab: 'staff',
          });
          statCards.push({
            label: t('owner.dash.parents'),
            value: FA.countParentUsers(academyId),
            href: href('users'),
            tab: 'parents',
          });
        }
        if (FA.can(user, 'payments', academyId) || FA.can(user, 'financial_analytics', academyId)) {
          const payHref = FA.can(user, 'payments', academyId) ? href('payments') : href('analytics');
          const paidVal = fin ? fin.paid : finance.paid;
          const debtVal = fin ? fin.debt : finance.debts;
          const expVal = fin ? fin.expenses : monthExpenseTotal;
          const profitVal = fin ? fin.profit : paidVal - expVal;
          statCards.push({
            label: t('owner.dash.paid'),
            value: FA.formatMoney(paidVal || 0),
            hint: t('owner.dash.paidPeriodHint'),
            href: payHref,
          });
          statCards.push({
            label: t('owner.dash.debts'),
            value: FA.formatMoney(debtVal || 0),
            hint: t('owner.dash.debtsHint'),
            href: payHref,
          });
          if (FA.can(user, 'expenses', academyId) || fin) {
            statCards.push({
              label: t('owner.dash.expenses'),
              value: FA.formatMoney(expVal || 0),
              hint: t('owner.dash.expensesPeriodHint'),
              href: href('expenses'),
            });
            statCards.push({
              label: t('owner.dash.profit'),
              value: FA.formatMoney(profitVal || 0),
              hint: t('owner.dash.profitHint'),
              href: href('analytics'),
            });
          }
        } else if (FA.can(user, 'expenses', academyId)) {
          statCards.push({
            label: t('owner.dash.expenses'),
            value: FA.formatMoney(monthExpenseTotal),
            hint: t('owner.dash.expensesHint'),
            href: href('expenses'),
          });
        }

        const todaySessionsList = (todayBlock && todayBlock.sessions) || todaySessions;
        const todayPanel = FA.can(user, 'schedule', academyId)
          ? FA.ui.panel(
              t('owner.dash.todayTitle'),
              todaySessionsList.length
                ? FA.ui.dataTable(
                    [
                      t('col.time'),
                      t('col.group'),
                      t('col.coach'),
                      t('owner.dash.childrenCount'),
                      t('col.status'),
                    ],
                    todaySessionsList.map(function (s) {
                      return [
                        s.time || '—',
                        s.groupId
                          ? FA.ui.entityLink('group', s.groupId, s.groupName || FA.getGroupName(s.groupId))
                          : s.groupName || '—',
                        s.coachId
                          ? FA.ui.entityLink('coach', s.coachId, s.coachName || FA.getCoachName(s.coachId))
                          : s.coachName || t('modal.child.coachNone'),
                        String(s.childrenCount != null ? s.childrenCount : '—'),
                        { html: FA.sessionStatusBadgeHtml(s.status) },
                      ];
                    }),
                  ) +
                    `<p class="muted">${FA.ui.escapeHtml(t('owner.dash.todayMeta'))
                      .replace('{c}', String((todayBlock && todayBlock.childrenCount) || 0))
                      .replace('{g}', String((todayBlock && todayBlock.groupsCount) || 0))
                      .replace('{t}', String((todayBlock && todayBlock.coachesCount) || 0))}</p>`
                : `<p class="muted">${FA.ui.escapeHtml(t('owner.dash.todayEmpty'))}</p>`,
            )
          : '';

        const upcomingPanel = FA.can(user, 'schedule', academyId)
          ? FA.ui.panel(
              t('owner.dash.upcoming'),
              (upcomingList.length
                ? FA.ui.dataTable(
                    [
                      t('col.date'),
                      t('col.time'),
                      t('col.group'),
                      t('col.coach'),
                      t('owner.dash.childrenCount'),
                    ],
                    upcomingList.map(function (s) {
                      return [
                        FA.ui.entityLink('session', s.id, s.date),
                        s.time || '—',
                        s.groupId
                          ? FA.ui.entityLink('group', s.groupId, s.groupName || FA.getGroupName(s.groupId))
                          : s.groupName || '—',
                        s.coachName || '—',
                        String(s.childrenCount != null ? s.childrenCount : '—'),
                      ];
                    }),
                  )
                : `<p class="muted">${FA.ui.escapeHtml(t('owner.schedule.emptyUpcoming'))}</p>`) +
                `<p class="child-block__actions"><a class="btn btn--ghost" href="${FA.ui.escapeHtml(
                  href('schedule'),
                )}">${FA.ui.escapeHtml(t('owner.dash.allSessions'))}</a></p>`,
            )
          : '';

        const appsPanel =
          FA.can(user, 'applications', academyId) || FA.can(user, 'financial_analytics', academyId)
            ? FA.ui.panel(
                t('owner.dash.appsBlock'),
                `
                <div class="mini-stat-grid">
                  ${['new', 'contacted', 'booked', 'attended', 'converted', 'rejected']
                    .map(function (st) {
                      const val =
                        dash != null
                          ? Number(apps[st] || 0)
                          : applications.filter(function (a) {
                              return a.status === st;
                            }).length;
                      return `<div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                        FA.appStatusLabel ? FA.appStatusLabel(st) : st,
                      )}</span><strong class="mini-stat__value">${val}</strong></div>`;
                    })
                    .join('')}
                </div>
                <p class="conversion-block__rate">${FA.ui.escapeHtml(t('owner.dash.convRate'))}: <strong>${
                  conversion.percent
                }%</strong>
                <span class="muted">(${FA.ui.escapeHtml(t('owner.dash.convFormula'))})</span></p>
                <p class="child-block__actions"><a class="btn btn--ghost" href="${FA.ui.escapeHtml(
                  href('applications'),
                )}">${FA.ui.escapeHtml(t('owner.dash.allApps'))}</a></p>
              `,
              )
            : '';

        const attPanel = FA.can(user, 'attendance', academyId)
          ? FA.ui.panel(
              t('owner.dash.attendanceTitle'),
              dash
                ? kvMini(
                    [
                      [t('modal.child.present'), att.present || 0],
                      [t('modal.child.late'), att.late || 0],
                      [t('modal.child.absent'), att.absent || 0],
                      [t('modal.child.percent'), (att.rate || 0) + '%'],
                    ],
                  )
                : `<p class="muted">${FA.ui.escapeHtml(t('owner.dash.attendanceLoading'))}</p>`,
            )
          : '';

        const subPanel =
          subs &&
          (FA.can(user, 'subscriptions', academyId) || FA.can(user, 'financial_analytics', academyId))
            ? FA.ui.panel(
                t('owner.dash.subsTitle'),
                kvMini([
                  [t('owner.dash.subActive'), subs.active || 0],
                  [t('owner.dash.subEnding'), subs.endingSoon || 0],
                  [t('owner.dash.subCompleted'), subs.completed || 0],
                  [t('owner.dash.subExpired'), subs.expired || 0],
                  [t('owner.dash.subUnpaid'), subs.unpaid || 0],
                  [t('owner.dash.subDebt'), subs.withDebt || 0],
                ]),
              )
            : '';

        const debtPanel =
          fin && fin.topDebtors && (FA.can(user, 'payments', academyId) || FA.can(user, 'financial_analytics', academyId))
            ? FA.ui.panel(
                t('owner.dash.debtTitle'),
                fin.topDebtors.length
                  ? FA.ui.dataTable(
                      [
                        t('col.child'),
                        t('col.parent'),
                        t('col.plan'),
                        t('pay.price'),
                        t('pay.paidAmount'),
                        t('pay.debt'),
                      ],
                      fin.topDebtors.map(function (d) {
                        return [
                          d.childId
                            ? FA.ui.entityLink('child', d.childId, d.childName || '—')
                            : d.childName || '—',
                          d.parentName || '—',
                          d.subscriptionName || '—',
                          FA.formatMoney(d.price),
                          FA.formatMoney(d.paid),
                          FA.formatMoney(d.debt),
                        ];
                      }),
                    )
                  : `<p class="muted">${FA.ui.escapeHtml(t('common.noData'))}</p>`,
              )
            : '';

        const errBanner = dashErr
          ? `<p class="muted">${FA.ui.escapeHtml(t('api.error'))}</p>`
          : '';

        return `
          ${FA.ui.pageHeader(FA.dashboardTitle(user.role), t('owner.dash.sub'))}
          ${
            FA.can(user, 'financial_analytics', academyId) || FA.can(user, 'payments', academyId)
              ? FA.analyticsPeriodToolbarHtml(period, { showCustom: period.key === 'custom' })
              : ''
          }
          ${errBanner}
          ${FA.ui.statGrid(statCards)}
          <div class="dash-split">${todayPanel}${upcomingPanel}</div>
          <div class="dash-split">${FA.renderAttentionPanel ? FA.renderAttentionPanel(user) : ''}${
            FA.renderMyTasksPanel ? FA.renderMyTasksPanel(user) : ''
          }</div>
          <div class="dash-split">${appsPanel}${attPanel}</div>
          <div class="dash-split">${subPanel}${debtPanel}</div>
          ${
            FA.can(user, 'financial_analytics', academyId)
              ? `<p class="child-block__actions"><a class="btn" href="${FA.ui.escapeHtml(
                  href('analytics'),
                )}">${FA.ui.escapeHtml(t('nav.analytics'))}</a></p>`
              : ''
          }
        `;
      }
      case 'analytics': {
        const canFinance =
          FA.can(user, 'financial_analytics', academyId) || FA.can(user, 'payments', academyId);
        const canOps =
          FA.can(user, 'children', academyId) ||
          FA.can(user, 'groups', academyId) ||
          FA.can(user, 'schedule', academyId) ||
          FA.can(user, 'attendance', academyId) ||
          FA.can(user, 'applications', academyId) ||
          user.role === 'owner' ||
          user.role === 'co_owner' ||
          user.role === 'coach';
        if (!canFinance && !canOps) {
          return `<div class="denied-page"><h1>${FA.ui.escapeHtml(t('denied.title'))}</h1></div>`;
        }
        const period = FA.resolveAnalyticsPeriod(
          (FA._analyticsPeriod && FA._analyticsPeriod.key) || 'month',
          FA._analyticsPeriod && FA._analyticsPeriod.from,
          FA._analyticsPeriod && FA._analyticsPeriod.to,
        );
        const finA = canFinance && FA.getLiveFinancialAnalytics ? FA.getLiveFinancialAnalytics() : null;
        const dashA = FA.getLiveDashboardAnalytics ? FA.getLiveDashboardAnalytics() : null;
        const attA = FA.getLiveAttendanceAnalytics ? FA.getLiveAttendanceAnalytics() : null;
        const finErr = FA.liveStore && FA.liveStore.financialAnalyticsError;
        const dashErr = FA.liveStore && FA.liveStore.dashboardAnalyticsError;
        const summary = (finA && finA.summary) || (dashA && dashA.finance) || {
          revenue: 0,
          expenses: 0,
          profit: 0,
          debt: 0,
          refunded: 0,
          cancelled: 0,
        };
        const monthly = (finA && finA.monthly) || [];
        const byMethod = (finA && finA.paymentsByMethod) || [];
        const byCat = (finA && finA.expensesByCategory) || [];
        const att =
          attA ||
          (dashA && dashA.attendance) || { present: 0, late: 0, absent: 0, rate: 0 };
        const ch = (dashA && dashA.children) || {};
        const gr = (dashA && dashA.groups) || {};
        const sess = (dashA && dashA.sessions) || {};
        const apps = (dashA && dashA.applications) || {};
        const appsPeriod = apps.period || apps;
        const subs = (finA && finA.subscriptions) || (dashA && dashA.subscriptions) || {};
        const revenueRows = monthly.map(function (m) {
          return { label: m.month, values: [m.revenue] };
        });
        const expenseRows = monthly.map(function (m) {
          return { label: m.month, values: [m.expenses] };
        });
        const profitRows = monthly.map(function (m) {
          return { label: m.month, values: [m.profit] };
        });
        const childrenMonthRows = ((ch.byMonth || [])).map(function (m) {
          return { label: m.month, values: [m.count] };
        });
        const appsMonthRows = ((apps.byMonth || [])).map(function (m) {
          return { label: m.month, values: [m.count] };
        });
        const kpiCards = [];
        if (canFinance) {
          kpiCards.push(
            { label: t('analytics.revenue'), value: FA.formatMoney(summary.revenue || summary.paid || 0) },
            { label: t('analytics.expenses'), value: FA.formatMoney(summary.expenses || 0) },
            { label: t('analytics.profit'), value: FA.formatMoney(summary.profit || 0) },
            { label: t('analytics.debt'), value: FA.formatMoney(summary.debt || 0) },
          );
        }
        kpiCards.push(
          {
            label: t('owner.dash.childrenActive'),
            value: Number(ch.activeChildren != null ? ch.activeChildren : ch.totalActive || 0),
          },
          { label: t('owner.dash.childrenArchived'), value: Number(ch.archivedChildren || 0) },
          { label: t('owner.dash.groups'), value: Number(gr.active || 0) },
          { label: t('analytics.sessions'), value: Number(sess.total != null ? sess.total : 0) },
          {
            label: t('analytics.attendance'),
            value: String(att.rate != null ? att.rate : 0) + '%',
          },
        );
        return `
          ${FA.ui.pageHeader(t('analytics.title'), t('analytics.sub'))}
          ${FA.analyticsPeriodToolbarHtml(period, { showCustom: true })}
          ${finErr || dashErr ? `<p class="muted">${FA.ui.escapeHtml(t('api.error'))}</p>` : ''}
          ${FA.ui.statGrid(kpiCards)}
          ${
            canFinance
              ? FA.ui.panel(
                  t('analytics.chartRevenue'),
                  FA.renderBarChartHtml(revenueRows, {
                    labels: [t('analytics.revenue')],
                    colors: ['#1f6b4a'],
                  }),
                ) +
                FA.ui.panel(
                  t('analytics.chartExpenses'),
                  FA.renderBarChartHtml(expenseRows, {
                    labels: [t('analytics.expenses')],
                    colors: ['#c45c26'],
                  }),
                ) +
                FA.ui.panel(
                  t('analytics.chartProfit'),
                  FA.renderBarChartHtml(profitRows, {
                    labels: [t('analytics.profit')],
                    colors: ['#2c5aa0'],
                  }),
                )
              : ''
          }
          ${FA.ui.panel(
            t('analytics.attendance'),
            FA.renderDonutLegendHtml([
              { label: t('modal.child.present'), value: att.present || 0 },
              { label: t('modal.child.late'), value: att.late || 0 },
              { label: t('modal.child.absent'), value: att.absent || 0 },
            ]) +
              `<p><strong>${FA.ui.escapeHtml(t('modal.child.percent'))}: ${att.rate || 0}%</strong></p>`,
          )}
          ${
            canFinance
              ? `<div class="dash-split">
            ${FA.ui.panel(
              t('analytics.payMethods'),
              FA.renderDonutLegendHtml(
                byMethod.map(function (m) {
                  return {
                    label: FA.payMethodLabel(m.method),
                    value: m.amount,
                    display: FA.formatMoney(m.amount) + ' · ' + m.count,
                  };
                }),
              ),
            )}
            ${FA.ui.panel(
              t('analytics.expCategories'),
              FA.renderDonutLegendHtml(
                byCat.map(function (c) {
                  return {
                    label: c.category,
                    value: c.amount,
                    display: FA.formatMoney(c.amount) + ' · ' + c.count + ' · ' + c.percent + '%',
                  };
                }),
              ),
            )}
          </div>`
              : ''
          }
          ${FA.ui.panel(
            t('analytics.chartApps'),
            FA.renderBarChartHtml(appsMonthRows, {
              labels: [t('owner.dash.applications')],
              colors: ['#2c5aa0'],
            }) +
              `<div class="mini-stat-grid">
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('analytics.appsNew'),
                )}</span><strong>${Number(appsPeriod.new || 0)}</strong></div>
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('analytics.appsConverted'),
                )}</span><strong>${Number(appsPeriod.converted || 0)}</strong></div>
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('analytics.appsRejected'),
                )}</span><strong>${Number(appsPeriod.rejected || 0)}</strong></div>
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('owner.dash.convRate'),
                )}</span><strong>${Number(appsPeriod.conversionRate != null ? appsPeriod.conversionRate : apps.conversionRate || 0)}%</strong></div>
              </div>`,
          )}
          ${
            Array.isArray(apps.bySource)
              ? FA.ui.panel(
                  t('analytics.appsBySource'),
                  apps.bySource.length
                    ? FA.ui.dataTable(
                        canFinance
                          ? [
                              t('col.source'),
                              t('analytics.appsTotal'),
                              t('analytics.appsConverted'),
                              t('owner.dash.convRate'),
                              t('analytics.revenue'),
                            ]
                          : [
                              t('col.source'),
                              t('analytics.appsTotal'),
                              t('analytics.appsConverted'),
                              t('owner.dash.convRate'),
                            ],
                        apps.bySource.map(function (row) {
                          const cells = [
                            FA.sourceLabel
                              ? FA.sourceLabel(row.source === 'walk_in' ? 'walkin' : row.source)
                              : row.source,
                            String(row.total || 0),
                            String(row.converted || 0),
                            String(
                              row.conversionRate != null
                                ? row.conversionRate
                                : row.total
                                  ? Math.round((row.converted / row.total) * 1000) / 10
                                  : 0,
                            ) + '%',
                          ];
                          if (canFinance) {
                            cells.push(FA.formatMoney(row.revenue || 0));
                          }
                          return cells;
                        }),
                      )
                    : `<p class="muted">${FA.ui.escapeHtml(t('common.noData'))}</p>`,
                )
              : ''
          }
          ${FA.ui.panel(
            t('analytics.chartChildren'),
            FA.renderBarChartHtml(childrenMonthRows, {
              labels: [t('owner.dash.children')],
              colors: ['#1f6b4a'],
            }) +
              `<div class="mini-stat-grid">
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('owner.dash.childrenActive'),
                )}</span><strong>${Number(
                  ch.activeChildren != null ? ch.activeChildren : ch.totalActive || 0,
                )}</strong></div>
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('owner.dash.childrenArchived'),
                )}</span><strong>${Number(ch.archivedChildren || 0)}</strong></div>
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('analytics.childrenNewPeriod'),
                )}</span><strong>${Number(ch.newInPeriod != null ? ch.newInPeriod : ch.newThisMonth || 0)}</strong></div>
                <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                  t('owner.dash.childrenNoGroup'),
                )}</span><strong>${Number(ch.withoutGroup || 0)}</strong></div>
              </div>`,
          )}
          ${FA.ui.panel(
            t('analytics.sessionsTitle'),
            `<div class="mini-stat-grid">
              <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                t('analytics.sessionsTotal'),
              )}</span><strong>${Number(sess.total || 0)}</strong></div>
              <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                t('analytics.sessionsToday'),
              )}</span><strong>${Number(sess.today || 0)}</strong></div>
              <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                t('analytics.sessionsUpcoming'),
              )}</span><strong>${Number(sess.upcoming || 0)}</strong></div>
              <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                t('analytics.sessionsPast'),
              )}</span><strong>${Number(sess.past || 0)}</strong></div>
              <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                t('analytics.sessionsCancelled'),
              )}</span><strong>${Number(sess.cancelled || 0)}</strong></div>
            </div>`,
          )}
          ${
            canFinance && subs
              ? FA.ui.panel(
                  t('owner.dash.subsTitle'),
                  `<div class="mini-stat-grid">
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('owner.dash.subActive'),
                    )}</span><strong>${Number(subs.active || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('owner.dash.subCompleted'),
                    )}</span><strong>${Number(subs.completed || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('owner.dash.subExpired'),
                    )}</span><strong>${Number(subs.expired || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('analytics.subsCancelled'),
                    )}</span><strong>${Number(subs.cancelled || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('analytics.subsTotalTrainings'),
                    )}</span><strong>${Number(subs.totalTrainings || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('analytics.subsUsed'),
                    )}</span><strong>${Number(subs.usedTrainings || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('analytics.subsRemaining'),
                    )}</span><strong>${Number(subs.remainingTrainings || 0)}</strong></div>
                    <div class="mini-stat"><span class="mini-stat__label">${FA.ui.escapeHtml(
                      t('analytics.debt'),
                    )}</span><strong>${FA.formatMoney(subs.debt || summary.debt || 0)}</strong></div>
                  </div>`,
                )
              : ''
          }
          ${
            gr.byChildren && gr.byChildren.length
              ? FA.ui.panel(
                  t('analytics.groupsByChildren'),
                  FA.renderDonutLegendHtml(
                    gr.byChildren.map(function (g) {
                      return {
                        label: g.name || '—',
                        value: g.childrenCount || 0,
                        display: String(g.childrenCount || 0),
                      };
                    }),
                  ),
                )
              : ''
          }
          ${
            canFinance && dashA && dashA.finance && dashA.finance.topDebtors
              ? FA.ui.panel(
                  t('owner.dash.debtTitle'),
                  dashA.finance.topDebtors.length
                    ? FA.ui.dataTable(
                        [
                          t('col.child'),
                          t('col.parent'),
                          t('pay.price'),
                          t('pay.paidAmount'),
                          t('pay.debt'),
                        ],
                        dashA.finance.topDebtors.map(function (d) {
                          return [
                            d.childId
                              ? FA.ui.entityLink('child', d.childId, d.childName || '—')
                              : d.childName || '—',
                            d.parentName || '—',
                            FA.formatMoney(d.price),
                            FA.formatMoney(d.paid),
                            FA.formatMoney(d.debt),
                          ];
                        }),
                      )
                    : `<p class="muted">${FA.ui.escapeHtml(t('common.noData'))}</p>`,
                )
              : ''
          }
        `;
      }
      case 'academies':
        return FA.renderAcademiesPage(user);
      case 'settings':
        return FA.renderSettingsPage
          ? FA.renderSettingsPage(user, academyId)
          : FA.renderAcademySettingsPage(user, academyId);
      case 'employees':
      case 'users':
        return FA.renderUsersPage(user, academyId);
      case 'children': {
        const addBtn =
          FA.canAddChild(user, academyId)
            ? `<button type="button" class="btn" id="add-child-btn">${FA.ui.escapeHtml(
                t('owner.children.add'),
              )}</button>`
            : '';
        const filters = FA._childFilters || {
          q: '',
          groupId: 'all',
          coachId: 'all',
          status: 'active',
          hasSub: 'all',
        };
        const statusOpts = ['active', 'archived', 'all']
          .map(function (code) {
            const label =
              code === 'all'
                ? t('owner.children.filterAllStatuses')
                : code === 'archived'
                  ? t('owner.children.filterArchived')
                  : t('owner.children.filterActive');
            return `<option value="${code}"${filters.status === code ? ' selected' : ''}>${FA.ui.escapeHtml(
              label,
            )}</option>`;
          })
          .join('');
        const canSeeFinance =
          FA.can(user, 'payments', academyId) ||
          FA.can(user, 'subscriptions', academyId) ||
          user.role === 'owner' ||
          user.role === 'co_owner';
        const filtered = FA.filterChildren ? FA.filterChildren(filters, children) : children;
        const groupOpts = [
          `<option value="all"${filters.groupId === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(
            t('owner.apps.filterAll'),
          )}</option>`,
          `<option value="none"${filters.groupId === 'none' ? ' selected' : ''}>${FA.ui.escapeHtml(
            t('owner.children.noGroup'),
          )}</option>`,
        ]
          .concat(
            groups.map(function (g) {
              return `<option value="${FA.ui.escapeHtml(g.id)}"${
                filters.groupId === g.id ? ' selected' : ''
              }>${FA.ui.escapeHtml(g.name)}</option>`;
            }),
          )
          .join('');
        const coachList = coaches || [];
        const coachOpts = [
          `<option value="all"${filters.coachId === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(
            t('owner.apps.filterAll'),
          )}</option>`,
          `<option value="none"${filters.coachId === 'none' ? ' selected' : ''}>${FA.ui.escapeHtml(
            t('modal.child.coachNone') || '—',
          )}</option>`,
        ]
          .concat(
            coachList.map(function (c) {
              return `<option value="${FA.ui.escapeHtml(c.id)}"${
                filters.coachId === c.id ? ' selected' : ''
              }>${FA.ui.escapeHtml(c.name)}</option>`;
            }),
          )
          .join('');
        const subOpts = [
          ['all', t('owner.apps.filterAll')],
          ['yes', t('owner.children.filterHasSub')],
          ['no', t('owner.children.filterNoSub')],
        ]
          .map(function (pair) {
            return `<option value="${pair[0]}"${filters.hasSub === pair[0] ? ' selected' : ''}>${FA.ui.escapeHtml(
              pair[1],
            )}</option>`;
          })
          .join('');
        const cols = [
          t('col.name'),
          t('col.age'),
          t('col.parent'),
          t('col.group'),
          t('col.coach'),
          t('col.status'),
        ];
        if (canSeeFinance) {
          cols.push(t('modal.child.sub'), t('modal.child.attended'), t('col.remaining'), t('pay.debt'));
        }
        const table =
          filtered.length === 0
            ? `<p class="muted">${FA.ui.escapeHtml(t('owner.children.empty'))}</p>`
            : FA.ui.dataTable(
                cols,
                filtered.map(function (c) {
                  const pay = FA.getChildPaymentSummary ? FA.getChildPaymentSummary(c.id) : null;
                  const sub = FA.getActiveSubscriptionForChild
                    ? FA.getActiveSubscriptionForChild(c.id)
                    : null;
                  const groupLabel = c.groupName || FA.getGroupName(c.groupId);
                  const coachLabel = c.coachName || FA.getCoachName(c.coachId);
                  const age =
                    c.age != null
                      ? c.age
                      : FA.ageFromBirthDate
                        ? FA.ageFromBirthDate(c.birthDate)
                        : '—';
                  const attStats = FA.getChildAttendanceStats
                    ? FA.getChildAttendanceStats(c.id)
                    : null;
                  const visits =
                    sub && sub.usedTrainings != null
                      ? sub.usedTrainings
                      : attStats
                        ? attStats.present
                        : '—';
                  const remaining =
                    sub && sub.remainingTrainings != null ? sub.remainingTrainings : '—';
                  const row = [
                    FA.ui.entityLink('child', c.id, c.name),
                    String(age),
                    c.parentName || '—',
                    c.groupId
                      ? FA.ui.entityLink('group', c.groupId, groupLabel || '—')
                      : groupLabel || t('owner.children.noGroup'),
                    c.coachId
                      ? FA.ui.entityLink('coach', c.coachId, coachLabel || '—')
                      : coachLabel || t('modal.child.coachNone'),
                    FA.statusLabel ? FA.statusLabel(c.status || 'active') : c.status || '—',
                  ];
                  if (canSeeFinance) {
                    row.push(
                      sub ? sub.plan || sub.name || FA.subscriptionSessionsLabel(sub) : '—',
                      String(visits),
                      String(remaining),
                      pay ? FA.formatMoney(pay.debt) : '—',
                    );
                  }
                  return row;
                }),
              );
        return `
          ${FA.ui.pageHeader(t('owner.children.title'), t('owner.children.sub'), addBtn)}
          <div class="toolbar toolbar--apps">
            <label class="form-field">
              <span>${FA.ui.escapeHtml(t('owner.children.search'))}</span>
              <input type="search" id="children-search" value="${FA.ui.escapeHtml(
                filters.q || '',
              )}" placeholder="${FA.ui.escapeHtml(t('owner.children.searchPh'))}" />
            </label>
            <label class="form-field">
              <span>${FA.ui.escapeHtml(t('col.group'))}</span>
              <select id="children-filter-group">${groupOpts}</select>
            </label>
            <label class="form-field">
              <span>${FA.ui.escapeHtml(t('col.coach'))}</span>
              <select id="children-filter-coach">${coachOpts}</select>
            </label>
            <label class="form-field">
              <span>${FA.ui.escapeHtml(t('col.status'))}</span>
              <select id="children-filter-status">${statusOpts}</select>
            </label>
            <label class="form-field">
              <span>${FA.ui.escapeHtml(t('modal.child.sub'))}</span>
              <select id="children-filter-sub">${subOpts}</select>
            </label>
          </div>
          ${table}
        `;
      }
      case 'groups': {
        const addGroupBtn =
          FA.canManageGroups && FA.canManageGroups(user, academyId)
            ? `<button type="button" class="btn" id="add-group-btn">${FA.ui.escapeHtml(
                t('owner.groups.add'),
              )}</button>`
            : '';
        const groupsEmpty = !groups.length
          ? `<p class="muted">${FA.ui.escapeHtml(t('owner.groups.empty') || t('common.noData'))}</p>`
          : '';
        return `
          ${FA.ui.pageHeader(t('owner.groups.title'), t('owner.groups.sub'), addGroupBtn)}
          ${groupsEmpty}
          ${
            groups.length
              ? FA.ui.dataTable(
                  [
                    t('col.group'),
                    t('col.age'),
                    t('col.coach'),
                    t('col.childrenCount'),
                    t('col.sessionsWeek'),
                    t('col.formatMix'),
                    t('col.status'),
                  ],
                  groups.map((g) => {
                    const coachLabel = g.coachName || FA.getCoachName(g.coachId);
                    return [
                      FA.ui.entityLink('group', g.id, g.name),
                      g.ageRange || g.ageCategory || '—',
                      g.coachId
                        ? FA.ui.entityLink('coach', g.coachId, coachLabel)
                        : coachLabel || '—',
                      String(
                        g.memberCount != null
                          ? g.memberCount
                          : FA.getGroupChildrenCount
                            ? FA.getGroupChildrenCount(g.id)
                            : g.childrenCount || 0,
                      ),
                      String(g.sessionsPerWeek || (g.weekPlan && g.weekPlan.length) || '—'),
                      (g.trainingCount != null ? g.trainingCount : '—') +
                        ' / ' +
                        (g.gameCount != null ? g.gameCount : '—'),
                      g.status || 'active',
                    ];
                  }),
                )
              : ''
          }
        `;
      }
      case 'coaches':
        return `
          ${FA.ui.pageHeader(t('owner.coaches.title'), t('owner.coaches.sub'))}
          ${FA.ui.dataTable(
            [
              t('col.coach'),
              t('col.email') || 'Email',
              t('owner.coaches.academy') || t('owner.children.academy'),
              t('col.status'),
              t('col.groupsCount'),
              t('owner.coaches.groups') || t('modal.coach.groups'),
            ],
            coaches.map((c) => [
              FA.ui.entityLink('coach', c.id, c.name),
              c.email || '—',
              (c.academyIds || [])
                .map(function (id) {
                  return FA.getAcademyName(id) || id;
                })
                .filter(Boolean)
                .join(', ') ||
                (c.academyId ? FA.getAcademyName(c.academyId) : '—') ||
                '—',
              c.status || '—',
              String(c.groupsCount != null ? c.groupsCount : 0),
              (c.groupNames && c.groupNames.length ? c.groupNames.join(', ') : '—'),
            ]),
          )}
        `;
      case 'applications':
        return FA.renderApplicationsPage(applications);
      case 'schedule':
        return FA.renderSchedulePage(user, sessions, academyId);
      case 'attendance':
        return `
          ${FA.ui.pageHeader(t('owner.attendance.title'), t('owner.attendance.sub'))}
          ${FA.ui.panel(
            t('owner.schedule.title'),
            FA.ui.dataTable(
              [t('col.date'), t('col.time'), t('col.group'), t('col.format'), t('col.actions')],
              sessions.map(function (s) {
                return [
                  FA.ui.entityLink('session', s.id, s.date),
                  s.time,
                  s.groupName || FA.getGroupName(s.groupId),
                  FA.ui.sessionTypeBadge(s.type),
                  {
                    html: `<button type="button" class="btn btn--ghost att-open-btn" data-att-session="${FA.ui.escapeHtml(
                      s.id,
                    )}">${FA.ui.escapeHtml(t('modal.child.attendance'))}</button>`,
                  },
                ];
              }),
            ),
          )}
          ${FA.ui.panel(
            t('owner.attendance.title'),
            FA.ui.dataTable(
              [t('col.child'), t('col.date'), t('col.session'), t('col.status')],
              attendance.map((row) => [
                FA.ui.entityLink(
                  'child',
                  row.childId,
                  row.childName ||
                    ((FA.getChildById(row.childId) && FA.getChildById(row.childId).name) || row.childId),
                ),
                row.date || '—',
                FA.ui.entityLink('session', row.sessionId, row.sessionId.slice(0, 8)),
                {
                  html: `<select class="att-status-select" data-att-child="${FA.ui.escapeHtml(
                    row.childId,
                  )}" data-att-session="${FA.ui.escapeHtml(row.sessionId)}" aria-label="${FA.ui.escapeHtml(
                    t('col.status'),
                  )}">
                  <option value="present"${row.status === 'present' ? ' selected' : ''}>${FA.ui.escapeHtml(
                    FA.ui.attendanceLabel('present'),
                  )}</option>
                  <option value="late"${row.status === 'late' ? ' selected' : ''}>${FA.ui.escapeHtml(
                    FA.ui.attendanceLabel('late'),
                  )}</option>
                  <option value="absent"${row.status === 'absent' ? ' selected' : ''}>${FA.ui.escapeHtml(
                    FA.ui.attendanceLabel('absent'),
                  )}</option>
                </select>`,
                },
              ]),
            ),
          )}
          <p class="muted">${FA.ui.escapeHtml(t('owner.attendance.syncHint'))}</p>
        `;
      case 'subscriptions':
        return `
          ${FA.ui.pageHeader(t('owner.subs.title'), t('owner.subs.sub'))}
          ${FA.ui.dataTable(
            [t('col.child'), t('col.plan'), t('col.payment'), t('col.until'), t('col.remaining')],
            subscriptions.map((s) => {
              const child =
                (FA.getChildById && FA.getChildById(s.childId)) ||
                (apiSession ? null : data.children.find((c) => c.id === s.childId));
              const pay = FA.getSubscriptionPaymentSummary(s);
              const childLabel =
                (child && child.name) || s.childName || s.childId;
              return [
                FA.ui.entityLink('child', s.childId, childLabel),
                FA.ui.entityLink('subscription', s.id, s.plan || s.name || FA.subscriptionSessionsLabel(s)),
                { html: FA.paymentStatusBadgeHtml(pay.status, pay.debt) },
                s.validUntil || s.endDate || '—',
                String(s.remainingTrainings),
              ];
            }),
          )}
        `;
      case 'payments':
        return FA.renderPaymentsPage(academyId);
      case 'expenses':
        return FA.renderExpensesPage(monthKey, expenses);
      case 'tasks':
        return FA.renderTasksPage
          ? FA.renderTasksPage({ user: user, academyId: academyId })
          : '';
      case 'progress':
        return `
          ${FA.ui.pageHeader(t('owner.progress.title'), t('owner.progress.sub'))}
          ${
            FA.canManageChildProgress && FA.canManageChildProgress(user, academyId)
              ? `<div class="toolbar toolbar--apps">
            <button type="button" class="btn" id="add-progress-btn">${FA.ui.escapeHtml(
              t('modal.child.addProgressBtn'),
            )}</button>
          </div>`
              : ''
          }
          ${FA.ui.dataTable(
            [
              t('col.child'),
              t('col.date'),
              t('col.technique'),
              t('col.game'),
              t('col.phys'),
              t('col.discipline'),
              t('col.comment'),
            ],
            progress.map(function (p) {
              if (p._source === 'api' || (p.technique != null || p.game != null || p.comment)) {
                const child =
                  data.children.find(function (c) {
                    return c.id === p.childId;
                  }) || (FA.getChildById ? FA.getChildById(p.childId) : null);
                return [
                  child
                    ? FA.ui.entityLink('child', child.id, child.name || p.childName || p.childId)
                    : p.childName || p.childId,
                  FA.formatProgressDate ? FA.formatProgressDate(p.date) : p.date || '—',
                  p.technique != null ? String(p.technique) : '—',
                  p.game != null ? String(p.game) : '—',
                  p.phys != null || p.physical != null
                    ? String(p.phys != null ? p.phys : p.physical)
                    : '—',
                  p.discipline != null ? String(p.discipline) : '—',
                  p.comment || '—',
                ];
              }
              const child = data.children.find((c) => c.id === p.childId);
              return [
                child ? FA.ui.entityLink('child', child.id, child.name) : p.childId,
                p.date || '—',
                FA.skillLabel(p.skill),
                String(p.score),
                '—',
                '—',
                p.comment || '—',
              ];
            }),
          )}
        `;
      default:
        return FA.ui.pageHeader(t('common.notFound'));
    }
  };

  FA.renderSchedulePage = function (user, sessions, academyId) {
    const t = FA.t;
    const filter = (FA._scheduleFilter && FA._scheduleFilter.type) || 'all';
    const filtered = (sessions || []).filter(function (s) {
      if (filter === 'training') return (s.type || 'training') === 'training';
      if (filter === 'game') return s.type === 'game';
      return true;
    });
    const today = FA.getLocalTodayIso
      ? FA.getLocalTodayIso()
      : FA.getCalendarTodayIso
        ? FA.getCalendarTodayIso()
        : '';
    const parts = FA.partitionSessionsByDate
      ? FA.partitionSessionsByDate(filtered, today)
      : { today: filtered, upcoming: [], past: [], todayIso: today };
    const canManage =
      FA.can(user, 'schedule_manage', academyId) ||
      FA.can(user, 'schedule_edit', academyId) ||
      user.role === 'owner' ||
      user.role === 'co_owner';
    const canEdit = FA.canEditSchedule(user, academyId);
    const apiError =
      FA.liveStore && FA.liveStore.sessionsError
        ? `<p class="auth-error">${FA.ui.escapeHtml(t('api.error'))}</p>`
        : '';

    function sessionRows(list) {
      return list.map(function (s) {
        const kids = FA.countSessionChildren ? FA.countSessionChildren(s) : 0;
        return [
          FA.ui.entityLink('session', s.id, s.date),
          FA.weekdayLabelFromIso ? FA.weekdayLabelFromIso(s.date) || '—' : '—',
          s.time,
          FA.ui.entityLink('group', s.groupId, s.groupName || FA.getGroupName(s.groupId)),
          FA.ui.entityLink('coach', s.coachId, s.coachName || FA.getCoachName(s.coachId)),
          FA.ui.sessionTypeBadge(s.type),
          s.place || '—',
          { html: FA.sessionStatusBadgeHtml(s.status) },
          String(kids),
          s.topic || '—',
        ];
      });
    }

    const cols = [
      t('col.date'),
      t('schedule.weekday'),
      t('col.time'),
      t('col.group'),
      t('col.coach'),
      t('col.format'),
      t('col.place'),
      t('col.status'),
      t('col.childrenCount'),
      t('col.topic'),
    ];

    function section(title, list, emptyKey) {
      return FA.ui.panel(
        title,
        list.length
          ? FA.ui.dataTable(cols, sessionRows(list))
          : `<p class="muted">${FA.ui.escapeHtml(t(emptyKey))}</p>`,
      );
    }

    return `
      ${FA.ui.pageHeader(t('owner.schedule.title'), t('owner.schedule.sub') + ' · ' + today)}
      ${apiError}
      <div class="toolbar toolbar--apps">
        ${
          canManage
            ? `<button type="button" class="btn" id="add-session-btn">${FA.ui.escapeHtml(
                t('owner.schedule.add'),
              )}</button>`
            : ''
        }
      </div>
      <div class="apps-filters schedule-filters" id="schedule-filters">
        <label class="form-field">
          <span>${FA.ui.escapeHtml(t('owner.schedule.filter'))}</span>
          <select id="schedule-filter-type">
            <option value="all"${filter === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(t('owner.schedule.filterAll'))}</option>
            <option value="training"${filter === 'training' ? ' selected' : ''}>${FA.ui.escapeHtml(
              t('owner.schedule.filterTraining'),
            )}</option>
            <option value="game"${filter === 'game' ? ' selected' : ''}>${FA.ui.escapeHtml(
              t('owner.schedule.filterGame'),
            )}</option>
          </select>
        </label>
      </div>
      ${section(t('owner.schedule.sectionToday'), parts.today, 'owner.schedule.emptyToday')}
      ${section(t('owner.schedule.sectionUpcoming'), parts.upcoming, 'owner.schedule.emptyUpcoming')}
      ${section(t('owner.schedule.sectionPast'), parts.past, 'owner.schedule.emptyPast')}
      <p class="muted">${FA.ui.escapeHtml(t('owner.schedule.vsTemplateHint'))}</p>
      ${
        canEdit
          ? `<p class="muted">${FA.ui.escapeHtml(t('schedule.clickHint'))}</p>`
          : ''
      }
    `;
  };

  FA.renderExpensesPage = function (monthKey, scopedExpenses) {
    const t = FA.t;
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const live =
      FA.liveStore &&
      FA.liveStore.lastExpensesQuery != null &&
      Array.isArray(FA.liveStore.expensesList)
        ? FA.liveStore.expensesList
        : null;
    const all = Array.isArray(scopedExpenses)
      ? scopedExpenses
      : live
        ? live
        : apiSession
          ? []
          : FA.mockData.expenses;
    const rows = all.filter(function (e) {
      if ((e.status || 'active') === 'cancelled') return false;
      return String(e.date || e.expenseDate || '').slice(0, 7) === monthKey;
    });
    const total = rows.reduce(function (sum, e) {
      return sum + Number(e.amount || 0);
    }, 0);

    return `
      ${FA.ui.pageHeader(t('owner.expenses.title'), t('owner.expenses.sub'))}
      ${FA.ui.statGrid([
        {
          label: t('owner.expenses.total'),
          value: total.toLocaleString('ru-RU') + ' ₸',
          hint: monthKey,
        },
      ])}
      <div class="toolbar">
        <button type="button" class="btn" id="add-expense-btn">${FA.ui.escapeHtml(t('owner.expenses.add'))}</button>
      </div>
      ${FA.ui.dataTable(
        [t('col.title'), t('col.category'), t('col.amount'), t('col.date'), t('col.comment')],
        rows.map(function (e) {
          return [
            FA.ui.entityLink('expense', e.id, e.title || e.description || '—'),
            FA.expenseCategoryLabel(e.category),
            Number(e.amount).toLocaleString('ru-RU') + ' ₸',
            e.date || e.expenseDate || '—',
            e.comment || e.description || '—',
          ];
        }),
      )}
    `;
  };

  FA.renderAcademySettingsPage = function (user, academyId) {
    const t = FA.t;
    const escape = FA.ui.escapeHtml;
    const canRename = FA.canManageAcademy(user, academyId);
    const academy = FA.getAcademyById(academyId);
    const orgId =
      (academy && academy.organizationId) ||
      (FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId);
    const name = academy ? academy.name : '';

    if (!academy) {
      return `
        ${FA.ui.pageHeader(t('settings.academy.title'), t('settings.academy.sub'))}
        <p class="muted">${escape(t('common.noData'))}</p>
      `;
    }

    if (!canRename) {
      return `
        ${FA.ui.pageHeader(t('settings.academy.title'), t('settings.academy.sub'))}
        <p class="muted">${escape(t('denied.noAccess'))}</p>
      `;
    }

    return `
      ${FA.ui.pageHeader(t('settings.academy.title'), t('settings.academy.sub'))}
      <form class="expense-form settings-academy-form" id="academy-settings-form" data-organization-id="${escape(
        orgId,
      )}">
        <label class="form-field">
          <span>${escape(t('settings.academy.name'))}</span>
          <input
            name="name"
            type="text"
            required
            minlength="2"
            maxlength="100"
            value="${escape(name)}"
          />
        </label>
        <p class="muted settings-academy-hint">${escape(t('settings.academy.hint'))}</p>
        <p class="auth-error" id="academy-settings-error" hidden></p>
        <p class="muted" id="academy-settings-ok" hidden></p>
        <button type="submit" class="btn" id="academy-settings-save">${escape(
          t('settings.academy.save'),
        )}</button>
      </form>
    `;
  };

  FA.renderAcademiesPage = function (user) {
    const t = FA.t;
    const canManage = FA.canManageAcademies(user);
    const viewId = FA._academyViewId;
    if (viewId) {
      return FA.renderAcademyProfile(user, viewId);
    }

    const list = FA.getAcademiesForUser(user);

    const cards = list
      .map(function (a) {
        return `
          <button type="button" class="app-card" data-open-academy="${FA.ui.escapeHtml(a.id)}">
            <div class="app-card__top">
              <strong>${FA.ui.escapeHtml(a.name)}</strong>
              ${FA.academyStatusBadgeHtml(a.status)}
            </div>
            <div class="app-card__meta">
              <span>${FA.ui.escapeHtml(a.city)}</span>
              <span>${FA.ui.escapeHtml(a.createdAt || '—')}</span>
            </div>
            <div class="app-card__meta">
              <span>${FA.ui.escapeHtml(t('owner.academies.staff'))}: ${FA.countAcademyStaff(a.id)}</span>
              <span>${FA.ui.escapeHtml(t('owner.academies.children'))}: ${FA.countAcademyChildren(a.id)}</span>
            </div>
          </button>
        `;
      })
      .join('');

    return `
      ${FA.ui.pageHeader(
        t('owner.academies.title'),
        t('owner.academies.sub'),
        canManage
          ? `<button type="button" class="btn" id="add-academy-btn">${FA.ui.escapeHtml(t('owner.academies.add'))}</button>`
          : '',
      )}
      <div class="apps-table-desktop">
        ${FA.ui.dataTable(
          [
            t('col.name'),
            t('col.city'),
            t('owner.academies.staff'),
            t('owner.academies.children'),
            t('col.status'),
            t('owner.academies.createdAt'),
            t('col.actions'),
          ],
          list.map(function (a) {
            const manage = FA.canManageAcademy(user, a.id);
            const actions = {
              html: `
                <div class="acad-actions">
                  <button type="button" class="btn btn--ghost btn--sm" data-open-academy="${FA.ui.escapeHtml(
                    a.id,
                  )}">${FA.ui.escapeHtml(t('common.open'))}</button>
                  ${
                    manage
                      ? `<button type="button" class="btn btn--ghost btn--sm" data-edit-academy="${FA.ui.escapeHtml(
                          a.id,
                        )}">${FA.ui.escapeHtml(t('owner.academies.edit'))}</button>`
                      : ''
                  }
                  ${
                    manage && a.status === 'active'
                      ? `<button type="button" class="btn btn--ghost btn--sm" data-suspend-academy="${FA.ui.escapeHtml(
                          a.id,
                        )}">${FA.ui.escapeHtml(t('owner.academies.suspend'))}</button>`
                      : ''
                  }
                  ${
                    manage && a.status === 'suspended'
                      ? `<button type="button" class="btn btn--ghost btn--sm" data-resume-academy="${FA.ui.escapeHtml(
                          a.id,
                        )}">${FA.ui.escapeHtml(t('owner.academies.resume'))}</button>`
                      : ''
                  }
                  ${
                    manage && a.status !== 'archived'
                      ? `<button type="button" class="btn btn--ghost btn--sm" data-archive-academy="${FA.ui.escapeHtml(
                          a.id,
                        )}">${FA.ui.escapeHtml(t('owner.academies.archive'))}</button>`
                      : ''
                  }
                </div>
              `,
            };
            return [
              {
                html: `<button type="button" class="entity-link" data-open-academy="${FA.ui.escapeHtml(
                  a.id,
                )}">${FA.ui.escapeHtml(a.name)}</button>`,
              },
              a.city,
              String(FA.countAcademyStaff(a.id)),
              String(FA.countAcademyChildren(a.id)),
              { html: FA.academyStatusBadgeHtml(a.status) },
              a.createdAt || '—',
              actions,
            ];
          }),
        )}
      </div>
      <div class="apps-cards-mobile">${cards || `<p class="muted">${FA.ui.escapeHtml(t('common.noData'))}</p>`}</div>
    `;
  };

  FA.renderAcademyProfile = function (user, academyId) {
    const t = FA.t;
    const academy = FA.getAcademyById(academyId);
    if (!academy) {
      FA._academyViewId = null;
      return FA.renderAcademiesPage(user);
    }
    const manage = FA.canManageAcademy(user, academyId);
    const href = function (page) {
      return FA.hrefFor(user, page);
    };
    const stats = [
      {
        label: t('owner.academies.children'),
        value: FA.countAcademyChildren(academyId),
        href: FA.can(user, 'children', academyId) ? href('children') : undefined,
        academyId: academyId,
      },
      {
        label: t('owner.academies.staff'),
        value: FA.countAcademyStaff(academyId),
        href: FA.can(user, 'employees', academyId) ? href('users') : undefined,
        academyId: academyId,
        tab: 'staff',
      },
      {
        label: t('owner.academies.groups'),
        value: FA.countAcademyGroups(academyId),
        href: FA.can(user, 'groups', academyId) ? href('groups') : undefined,
        academyId: academyId,
      },
      {
        label: t('owner.academies.applications'),
        value: FA.countAcademyApplications(academyId),
        href: FA.can(user, 'applications', academyId) ? href('applications') : undefined,
        academyId: academyId,
      },
      {
        label: t('owner.academies.payments'),
        value: FA.countAcademyPayments(academyId),
        href: FA.can(user, 'payments', academyId) ? href('payments') : undefined,
        academyId: academyId,
      },
      {
        label: t('owner.academies.expenses'),
        value: FA.formatMoney
          ? FA.formatMoney(FA.sumAcademyExpenses(academyId))
          : FA.sumAcademyExpenses(academyId) + ' ₸',
        href: FA.can(user, 'expenses', academyId) ? href('expenses') : undefined,
        academyId: academyId,
      },
    ];

    const actionBtns = [];
    if (manage) {
      actionBtns.push(
        `<button type="button" class="btn btn--ghost" data-edit-academy="${FA.ui.escapeHtml(
          academy.id,
        )}">${FA.ui.escapeHtml(t('owner.academies.edit'))}</button>`,
      );
      if (academy.status === 'active') {
        actionBtns.push(
          `<button type="button" class="btn btn--ghost" data-suspend-academy="${FA.ui.escapeHtml(
            academy.id,
          )}">${FA.ui.escapeHtml(t('owner.academies.suspend'))}</button>`,
        );
      }
      if (academy.status === 'suspended') {
        actionBtns.push(
          `<button type="button" class="btn" data-resume-academy="${FA.ui.escapeHtml(
            academy.id,
          )}">${FA.ui.escapeHtml(t('owner.academies.resume'))}</button>`,
        );
      }
      if (academy.status !== 'archived') {
        actionBtns.push(
          `<button type="button" class="btn btn--ghost" data-archive-academy="${FA.ui.escapeHtml(
            academy.id,
          )}">${FA.ui.escapeHtml(t('owner.academies.archive'))}</button>`,
        );
      }
    }

    return `
      <div class="toolbar">
        <button type="button" class="btn btn--ghost" id="academy-back-btn">${FA.ui.escapeHtml(
          t('owner.academies.back'),
        )}</button>
      </div>
      ${FA.ui.pageHeader(academy.name, academy.city + (academy.status !== 'active' ? '' : ''), actionBtns.join(''))}
      <p class="pay-inline-badge">${FA.academyStatusBadgeHtml(academy.status)}</p>
      ${
        academy.status === 'suspended'
          ? `<p class="auth-error" role="status">${FA.ui.escapeHtml(t('owner.academies.suspendedToast'))}</p>`
          : ''
      }
      <dl class="kv-grid">
        <div class="kv-grid__item"><dt>${FA.ui.escapeHtml(t('owner.academies.name'))}</dt><dd>${FA.ui.escapeHtml(
          academy.name,
        )}</dd></div>
        <div class="kv-grid__item"><dt>${FA.ui.escapeHtml(t('owner.academies.city'))}</dt><dd>${FA.ui.escapeHtml(
          academy.city,
        )}</dd></div>
        <div class="kv-grid__item"><dt>${FA.ui.escapeHtml(t('owner.academies.address'))}</dt><dd>${FA.ui.escapeHtml(
          academy.address,
        )}</dd></div>
        <div class="kv-grid__item"><dt>${FA.ui.escapeHtml(t('owner.academies.phone'))}</dt><dd>${FA.ui.escapeHtml(
          academy.phone,
        )}</dd></div>
        <div class="kv-grid__item"><dt>${FA.ui.escapeHtml(t('owner.academies.createdAt'))}</dt><dd>${FA.ui.escapeHtml(
          academy.createdAt || '—',
        )}</dd></div>
        <div class="kv-grid__item"><dt>${FA.ui.escapeHtml(t('owner.academies.description'))}</dt><dd>${FA.ui.escapeHtml(
          academy.description || '—',
        )}</dd></div>
      </dl>
      <h2 class="panel__title pay-section-title">${FA.ui.escapeHtml(t('owner.academies.stats'))}</h2>
      ${FA.ui.statGrid(
        stats.map(function (s) {
          return {
            label: s.label,
            value: s.value,
            href: s.href,
            tab: s.tab,
            academySwitch: s.academyId,
          };
        }),
      )}
    `;
  };

  FA.renderUsersPage = function (user, academyId) {
    const t = FA.t;
    const tab = FA._usersTab === 'parents' ? 'parents' : 'staff';
    const allowed = FA.getUserAcademyIds(user);
    const canManage = FA.can(user, 'employees', academyId) && (user.role === 'owner' || user.role === 'co_owner');

    const tabs = `
      <div class="users-tabs" role="tablist">
        <button type="button" class="users-tabs__btn${tab === 'staff' ? ' is-active' : ''}" data-users-tab="staff">${FA.ui.escapeHtml(
          t('owner.users.tabStaff'),
        )}</button>
        <button type="button" class="users-tabs__btn${tab === 'parents' ? ' is-active' : ''}" data-users-tab="parents">${FA.ui.escapeHtml(
          t('owner.users.tabParents'),
        )}</button>
      </div>
    `;

    if (tab === 'parents') {
      const liveParents =
        FA.liveStore &&
        FA.liveStore.lastParentsQuery != null &&
        Array.isArray(FA.liveStore.parentsList)
          ? FA.liveStore.parentsList
          : null;
      const parents = liveParents
        ? liveParents.slice()
        : FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated()
          ? []
          : (FA.mockData.parents || []).filter(function (p) {
            if (academyId) {
              return (p.academyIds || []).indexOf(academyId) !== -1;
            }
            if (user.role === 'owner') return true;
            return (p.academyIds || []).some(function (id) {
              return allowed.indexOf(id) !== -1;
            });
          });
      const canManageParents =
        canManage ||
        (FA.can && FA.can(user, 'parents', academyId) && (user.role === 'owner' || user.role === 'co_owner' || user.role === 'admin'));
      return `
        ${FA.ui.pageHeader(t('owner.users.title'), t('owner.users.sub'))}
        ${tabs}
        ${
          canManageParents
            ? `<div class="toolbar"><button type="button" class="btn" id="add-parent-btn">${FA.ui.escapeHtml(
                t('owner.users.createParent'),
              )}</button></div>`
            : ''
        }
        ${FA.ui.dataTable(
          [t('col.name'), t('col.email'), t('col.phone'), t('col.children'), t('col.academy'), t('col.status'), t('col.actions')],
          parents.map(function (p) {
            const kidsFromNested = Array.isArray(p.children)
              ? p.children
                  .map(function (c) {
                    return c.name || ((c.firstName || '') + ' ' + (c.lastName || '')).trim();
                  })
                  .filter(Boolean)
              : [];
            const kids =
              kidsFromNested.length > 0
                ? kidsFromNested.join(', ')
                : (p.childIds || [])
                    .map(function (id) {
                      const c = FA.getChildById(id);
                      return c ? c.name : id;
                    })
                    .filter(Boolean)
                    .join(', ');
            const acads = (p.academyIds || [])
              .map(function (id) {
                return FA.getAcademyName(id);
              })
              .join(', ');
            const actions = canManageParents
              ? {
                  html:
                    `<button type="button" class="btn btn--ghost btn--small" data-manage-parent="${FA.ui.escapeHtml(
                      p.id,
                    )}">${FA.ui.escapeHtml(t('owner.users.manageAccess'))}</button>`,
                }
              : '—';
            return [
              p.name,
              p.email || '—',
              p.phone || '—',
              kids || '—',
              acads || '—',
              FA.accessStatusLabel(p.status),
              actions,
            ];
          }),
        )}
      `;
    }

    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const liveStaff =
      FA.liveStore &&
      FA.liveStore.lastEmployeesQuery != null &&
      Array.isArray(FA.liveStore.employeesList)
        ? FA.liveStore.employeesList
        : null;
    const list = liveStaff
      ? liveStaff.filter(function (emp) {
          if (academyId) {
            const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
            if ((emp.academyIds || []).indexOf(academyId) !== -1) return true;
            if (orgId && (emp.organizationIds || []).indexOf(orgId) !== -1) return true;
            return false;
          }
          if (user.role === 'owner') return true;
          return (emp.academyIds || []).some(function (id) {
            return allowed.indexOf(id) !== -1;
          });
        })
      : apiSession
        ? []
        : FA.mockData.employees.filter(function (emp) {
            if (academyId) {
              return (emp.academyIds || []).indexOf(academyId) !== -1;
            }
            if (user.role === 'owner') return true;
            return (emp.academyIds || []).some(function (id) {
              return allowed.indexOf(id) !== -1;
            });
          });

    const liveCoachesById = {};
    if (apiSession && FA.getLiveCoaches) {
      (FA.getLiveCoaches(academyId) || []).forEach(function (c) {
        liveCoachesById[c.id] = c;
      });
    }

    return `
      ${FA.ui.pageHeader(t('owner.users.title'), t('owner.users.sub'))}
      ${tabs}
      ${
        canManage
          ? `<div class="toolbar"><button type="button" class="btn" id="add-employee-btn">${FA.ui.escapeHtml(
              t('owner.employees.add'),
            )}</button></div>`
          : ''
      }
      ${FA.ui.dataTable(
        [
          t('col.name'),
          t('col.email'),
          t('col.role'),
          t('col.status'),
          t('col.academies'),
          t('col.groupsCount'),
          t('owner.coaches.groups') || t('modal.coach.groups'),
          t('col.permissions'),
          t('col.actions'),
        ],
        list.map(function (emp) {
          const role = emp.role || (FA.primaryStaffRole ? FA.primaryStaffRole(emp.roles) : null) || '—';
          const acadNames = (emp.academyIds || [])
            .map(function (id) {
              return FA.getAcademyName(id);
            })
            .join(', ');
          const coachLive = liveCoachesById[emp.id];
          const groupNames =
            role === 'coach'
              ? coachLive && coachLive.groupNames && coachLive.groupNames.length
                ? coachLive.groupNames.join(', ')
                : emp.groupNames && emp.groupNames.length
                  ? emp.groupNames.join(', ')
                  : '—'
              : '—';
          const groupsCount =
            role === 'coach'
              ? String(
                  coachLive && coachLive.groupsCount != null
                    ? coachLive.groupsCount
                    : emp.groupsCount != null
                      ? emp.groupsCount
                      : 0,
                )
              : '—';
          let permsText = '—';
          const permSource = emp.permissionsUi || emp.permissions;
          if (role === 'admin' && permSource && !Array.isArray(permSource)) {
            permsText = FA.PERMISSION_KEYS.filter(function (key) {
              return permSource[key];
            })
              .map(function (key) {
                return FA.permissionLabel(key);
              })
              .join(', ');
            if (!permsText) permsText = FA.t('owner.employees.noPerms');
          } else if (role === 'admin' && Array.isArray(emp.permissions)) {
            permsText = emp.permissions
              .map(function (p) {
                return typeof p === 'string' ? p : p.code;
              })
              .filter(Boolean)
              .join(', ');
            if (!permsText) permsText = FA.t('owner.employees.noPerms');
          } else if (role === 'owner' || role === 'co_owner') {
            permsText = FA.t('owner.employees.fullAccess');
          }
          const canEdit = canManage && !emp.isPrimaryOwner && role !== 'owner';
          const nameCell =
            role === 'coach'
              ? FA.ui.entityLink('coach', emp.id, emp.name + (emp.isPrimaryOwner ? ' ★' : ''))
              : emp.name + (emp.isPrimaryOwner ? ' ★' : '');
          const actions = canEdit
            ? {
                html:
                  `<button type="button" class="btn btn--ghost btn--small" data-edit-staff="${FA.ui.escapeHtml(
                    emp.id,
                  )}">${FA.ui.escapeHtml(t('owner.users.edit'))}</button>`,
              }
            : emp.isPrimaryOwner || role === 'owner'
              ? FA.t('owner.employees.fullAccess')
              : '—';
          return [
            nameCell,
            emp.email || '—',
            FA.t('role.' + role),
            FA.accessStatusLabel(emp.status),
            acadNames || '—',
            groupsCount,
            groupNames,
            permsText,
            actions,
          ];
        }),
      )}
    `;
  };

  FA.renderEmployeesPage = FA.renderUsersPage;

  FA.renderApplicationsPage = function (scopedApplications) {
    const t = FA.t;
    const filters = FA._appFilters || { q: '', source: 'all', status: 'all' };
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const baseList = Array.isArray(scopedApplications)
      ? scopedApplications
      : apiSession
        ? []
        : FA.mockData.applications;
    const list = FA.filterApplications(filters, baseList);

    const sourceOptions = [
      `<option value="all"${filters.source === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(t('owner.apps.filterAll'))}</option>`,
    ]
      .concat(
        FA.APPLICATION_SOURCES.map(function (code) {
          return `<option value="${code}"${filters.source === code ? ' selected' : ''}>${FA.ui.escapeHtml(
            FA.sourceLabel(code),
          )}</option>`;
        }),
      )
      .join('');

    const statusOptions = [
      `<option value="all"${filters.status === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(t('owner.apps.filterAll'))}</option>`,
    ]
      .concat(
        FA.APPLICATION_STATUSES.map(function (code) {
          return `<option value="${code}"${filters.status === code ? ' selected' : ''}>${FA.ui.escapeHtml(
            FA.appStatusLabel(code),
          )}</option>`;
        }),
      )
      .join('');

    const table =
      list.length === 0
        ? `<p class="muted">${FA.ui.escapeHtml(t('owner.apps.empty'))}</p>`
        : FA.ui.dataTable(
            [
              t('col.child'),
              t('col.parent'),
              t('col.phone'),
              t('col.age'),
              t('col.desiredGroup'),
              t('col.source'),
              t('col.status'),
              t('col.date'),
            ],
            list.map(function (a) {
              return [
                FA.ui.entityLink('application', a.id, FA.applicationChildName(a)),
                a.parentName || '—',
                a.parentPhone || '—',
                String(a.age || '—'),
                a.desiredGroupId
                  ? a.desiredGroupName || FA.getGroupName(a.desiredGroupId)
                  : '—',
                FA.sourceLabel(a.source),
                FA.appStatusLabel(a.status),
                FA.formatAppDate(a.createdAt),
              ];
            }),
          );

    const cards = list
      .map(function (a) {
        return `
          <button type="button" class="app-card" data-open="application" data-id="${FA.ui.escapeHtml(a.id)}">
            <div class="app-card__top">
              <strong>${FA.ui.escapeHtml(FA.applicationChildName(a))}</strong>
              <span class="app-card__status">${FA.ui.escapeHtml(FA.appStatusLabel(a.status))}</span>
            </div>
            <div class="app-card__meta">
              <span>${FA.ui.escapeHtml(a.parentName || '—')}</span>
              <span>${FA.ui.escapeHtml(a.parentPhone || '—')}</span>
            </div>
            <div class="app-card__meta">
              <span>${FA.ui.escapeHtml(FA.sourceLabel(a.source))}</span>
              <span>${FA.ui.escapeHtml(FA.formatAppDate(a.createdAt))}</span>
            </div>
          </button>
        `;
      })
      .join('');

    return `
      ${FA.ui.pageHeader(t('owner.apps.title'), t('owner.apps.sub'))}
      <div class="toolbar toolbar--apps">
        <button type="button" class="btn" id="add-application-btn">${FA.ui.escapeHtml(t('owner.apps.add'))}</button>
      </div>
      <div class="apps-filters" id="apps-filters">
        <label class="form-field apps-filters__search">
          <span>${FA.ui.escapeHtml(t('owner.apps.search'))}</span>
          <input type="search" id="apps-search" value="${FA.ui.escapeHtml(filters.q || '')}" placeholder="${FA.ui.escapeHtml(
            t('owner.apps.searchPh'),
          )}" />
        </label>
        <label class="form-field">
          <span>${FA.ui.escapeHtml(t('owner.apps.filterSource'))}</span>
          <select id="apps-filter-source">${sourceOptions}</select>
        </label>
        <label class="form-field">
          <span>${FA.ui.escapeHtml(t('owner.apps.filterStatus'))}</span>
          <select id="apps-filter-status">${statusOptions}</select>
        </label>
      </div>
      <div class="apps-table-desktop">${table}</div>
      <div class="apps-cards-mobile">${cards || `<p class="muted">${FA.ui.escapeHtml(t('owner.apps.empty'))}</p>`}</div>
    `;
  };

  FA.renderPaymentsPage = function (academyId) {
    const t = FA.t;
    const filters = FA._payFilters || { q: '', status: 'all', method: 'all' };
    const subs = FA.filterSubscriptionPayRows(filters, academyId);
    const livePays =
      FA.liveStore &&
      FA.liveStore.lastPaymentsQuery != null &&
      Array.isArray(FA.liveStore.paymentsList)
        ? FA.liveStore.paymentsList
        : null;
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const academyPays = livePays
      ? livePays.filter(function (p) {
          if (!academyId) return true;
          return p.academyId === academyId || (orgId && p.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(FA.mockData.payments || [], academyId);
    const payRecords = FA.filterPayments(filters, academyPays);

    const statusOptions = [
      `<option value="all"${filters.status === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(t('owner.apps.filterAll'))}</option>`,
      `<option value="unpaid"${filters.status === 'unpaid' ? ' selected' : ''}>${FA.ui.escapeHtml(t('payStatus.unpaid'))}</option>`,
      `<option value="partial"${filters.status === 'partial' ? ' selected' : ''}>${FA.ui.escapeHtml(t('payStatus.partial'))}</option>`,
      `<option value="paid"${filters.status === 'paid' ? ' selected' : ''}>${FA.ui.escapeHtml(t('payStatus.paid'))}</option>`,
    ].join('');

    const methodOptions = [
      `<option value="all"${filters.method === 'all' ? ' selected' : ''}>${FA.ui.escapeHtml(t('owner.apps.filterAll'))}</option>`,
    ]
      .concat(
        FA.PAYMENT_METHODS.map(function (code) {
          return `<option value="${code}"${filters.method === code ? ' selected' : ''}>${FA.ui.escapeHtml(
            FA.payMethodLabel(code),
          )}</option>`;
        }),
      )
      .join('');

    const table =
      subs.length === 0
        ? `<p class="muted">${FA.ui.escapeHtml(t('owner.payments.emptySubs'))}</p>`
        : FA.ui.dataTable(
            [
              t('col.child'),
              t('col.plan'),
              t('pay.price'),
              t('pay.paidAmount'),
              t('pay.debt'),
              t('col.status'),
            ],
            subs.map(function (s) {
              const child = FA.getChildById(s.childId);
              const summary = FA.getSubscriptionPaymentSummary(s);
              return [
                child ? FA.ui.entityLink('child', child.id, child.name) : s.childId,
                FA.ui.entityLink('subscription', s.id, FA.subscriptionSessionsLabel(s)),
                FA.formatMoney(summary.price),
                FA.formatMoney(summary.paid),
                FA.formatMoney(summary.debt),
                { html: FA.paymentStatusBadgeHtml(summary.status, summary.debt) },
              ];
            }),
          );

    const cards = subs
      .map(function (s) {
        const child = FA.getChildById(s.childId);
        const summary = FA.getSubscriptionPaymentSummary(s);
        const name = child ? child.name : s.childId;
        return `
          <button type="button" class="app-card" data-open="subscription" data-id="${FA.ui.escapeHtml(s.id)}">
            <div class="app-card__top">
              <strong>${FA.ui.escapeHtml(name)}</strong>
              ${FA.paymentStatusBadgeHtml(summary.status, summary.debt)}
            </div>
            <div class="app-card__meta">
              <span>${FA.ui.escapeHtml(FA.subscriptionSessionsLabel(s))}</span>
              <span>${FA.ui.escapeHtml(FA.formatMoney(summary.price))}</span>
            </div>
            <div class="pay-amounts pay-amounts--compact">
              <div class="pay-amounts__item">
                <span class="pay-amounts__label">${FA.ui.escapeHtml(t('pay.paidAmount'))}</span>
                <strong>${FA.ui.escapeHtml(FA.formatMoney(summary.paid))}</strong>
              </div>
              <div class="pay-amounts__item pay-amounts__item--debt">
                <span class="pay-amounts__label">${FA.ui.escapeHtml(t('pay.debt'))}</span>
                <strong>${FA.ui.escapeHtml(FA.formatMoney(summary.debt))}</strong>
              </div>
            </div>
          </button>
        `;
      })
      .join('');

    const recordsTable =
      payRecords.length === 0
        ? `<p class="muted">${FA.ui.escapeHtml(t('owner.payments.empty'))}</p>`
        : FA.ui.dataTable(
            [
              t('col.date'),
              t('col.child'),
              t('col.plan'),
              t('col.amount'),
              t('col.payMethod'),
              t('col.receivedBy'),
              t('col.status'),
              t('pay.comment'),
            ],
            payRecords.map(function (p) {
              const child = FA.getChildById(p.childId);
              const childName = child ? child.name : p.childName || p.childId;
              const planLabel = p.subscriptionName || (p.subscriptionId ? FA.subscriptionSessionsLabel({ id: p.subscriptionId, totalTrainings: '' }) : '—');
              return [
                FA.ui.entityLink('payment', p.id, p.date),
                child ? FA.ui.entityLink('child', child.id, childName) : childName,
                p.subscriptionId
                  ? FA.ui.entityLink('subscription', p.subscriptionId, p.subscriptionName || planLabel)
                  : '—',
                FA.formatMoney(p.amount),
                FA.payMethodLabel(p.method),
                p.receivedByName || FA.getReceiverName(p.receivedBy),
                FA.paymentRecordStatusLabel
                  ? FA.paymentRecordStatusLabel(p.status)
                  : p.status === 'refund' || p.status === 'refunded'
                    ? FA.payStatusLabel('refund')
                    : p.status === 'cancelled'
                      ? FA.t('payRecord.cancelled')
                      : FA.t('payRecord.confirmed'),
                p.comment || '—',
              ];
            }),
          );

    return `
      ${FA.ui.pageHeader(t('owner.payments.title'), t('owner.payments.sub'))}
      <p class="muted pay-academy-hint">${FA.ui.escapeHtml(t('owner.payments.academyFilter'))}: ${FA.ui.escapeHtml(
        FA.getAcademyName(academyId),
      )}</p>
      <div class="apps-filters" id="pay-filters">
        <label class="form-field apps-filters__search">
          <span>${FA.ui.escapeHtml(t('owner.payments.search'))}</span>
          <input type="search" id="pay-search" value="${FA.ui.escapeHtml(filters.q || '')}" placeholder="${FA.ui.escapeHtml(
            t('owner.payments.searchPh'),
          )}" />
        </label>
        <label class="form-field">
          <span>${FA.ui.escapeHtml(t('owner.payments.filterStatus'))}</span>
          <select id="pay-filter-status">${statusOptions}</select>
        </label>
        <label class="form-field">
          <span>${FA.ui.escapeHtml(t('owner.payments.filterMethod'))}</span>
          <select id="pay-filter-method">${methodOptions}</select>
        </label>
      </div>
      <h2 class="panel__title pay-section-title">${FA.ui.escapeHtml(t('owner.payments.subsTitle'))}</h2>
      <div class="apps-table-desktop">${table}</div>
      <div class="apps-cards-mobile">${cards || `<p class="muted">${FA.ui.escapeHtml(t('owner.payments.emptySubs'))}</p>`}</div>
      <h2 class="panel__title pay-section-title">${FA.ui.escapeHtml(t('owner.payments.recordsTitle'))}</h2>
      <div class="apps-table-desktop">${recordsTable}</div>
    `;
  };

  FA.renderCoachPage = function (ctx, pageId) {
    const t = FA.t;
    const data = ctx.data;
    const user = ctx.user;
    const coachId = user.id || user.coachId || 'coach-1';
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const liveGroups =
      FA.liveStore && Array.isArray(FA.liveStore.groupsList) ? FA.liveStore.groupsList : null;
    const myGroups =
      liveGroups != null
        ? liveGroups.slice()
        : apiSession
          ? []
          : data.groups.filter((g) => g.coachId === coachId || g.coachId === user.coachId);
    const liveChildren =
      FA.liveStore && Array.isArray(FA.liveStore.childrenList) ? FA.liveStore.childrenList : null;
    const myChildren =
      liveChildren != null
        ? liveChildren.slice()
        : apiSession
          ? []
          : data.children.filter((c) => c.coachId === coachId || c.coachId === user.coachId);
    const today = FA.getLocalTodayIso
      ? FA.getLocalTodayIso()
      : FA.getCalendarTodayIso
        ? FA.getCalendarTodayIso()
        : (function () {
            const d = new Date();
            return (
              d.getFullYear() +
              '-' +
              String(d.getMonth() + 1).padStart(2, '0') +
              '-' +
              String(d.getDate()).padStart(2, '0')
            );
          })();
    const liveSessions =
      FA.liveStore && FA.liveStore.lastSessionsQuery != null && Array.isArray(FA.liveStore.sessionsList)
        ? FA.liveStore.sessionsList
        : null;
    const mySessions = (liveSessions
      ? liveSessions.slice()
      : apiSession
        ? []
        : data.sessions.filter(function (s) {
            const group = FA.getGroupById(s.groupId);
            return s.coachId === coachId || (group && group.coachId === coachId);
          })
    ).filter(function (s) {
      return (s.status || 'planned') !== 'cancelled';
    });
    const todaySessions = FA.partitionSessionsByDate
      ? FA.partitionSessionsByDate(mySessions, today).today
      : mySessions.filter(function (s) {
          return String(s.date || '').slice(0, 10) === today;
        });
    const todayLabel = FA.formatAppDate ? FA.formatAppDate(today) : today;
    const myAttendance =
      FA.liveStore &&
      FA.liveStore.lastAttendanceQuery != null &&
      Array.isArray(FA.liveStore.attendanceList)
        ? FA.liveStore.attendanceList.slice()
        : apiSession
          ? []
          : data.attendance.filter((a) => mySessions.some((s) => s.id === a.sessionId));
    const myProgress =
      FA.hasLiveProgress && FA.hasLiveProgress()
        ? FA.liveStore.progressList.slice()
        : FA.liveStore &&
            FA.liveStore.lastProgressQuery != null &&
            Array.isArray(FA.liveStore.progressList)
          ? FA.liveStore.progressList.filter(function (p) {
              return myChildren.some(function (c) {
                return c.id === p.childId;
              });
            })
          : FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated()
            ? []
            : data.progress.filter((p) => myChildren.some((c) => c.id === p.childId));

    switch (pageId) {
      case 'dashboard':
        return `
          ${FA.ui.pageHeader(FA.dashboardTitle(user.role), t('coach.dash.hello') + ' ' + user.name)}
          ${FA.ui.statGrid([
            { label: t('coach.dash.groups'), value: myGroups.length, href: '#/coach/groups' },
            { label: t('coach.dash.children'), value: myChildren.length, href: '#/coach/children' },
            { label: t('coach.dash.today'), value: todaySessions.length, href: '#/coach/trainings' },
            { label: t('coach.dash.attendance'), value: myAttendance.length, href: '#/coach/attendance' },
            { label: t('coach.dash.progress'), value: myProgress.length, href: '#/coach/progress' },
          ])}
          <div class="dash-split">${FA.renderAttentionPanel ? FA.renderAttentionPanel(user) : ''}${
            FA.renderMyTasksPanel ? FA.renderMyTasksPanel(user) : ''
          }</div>
          ${FA.ui.panel(
            t('coach.dash.todayPanel'),
            FA.ui.dataTable(
              [t('col.time'), t('col.group'), t('col.format'), t('col.status'), t('col.topic')],
              todaySessions.map((s) => [
                FA.ui.entityLink('session', s.id, s.time),
                FA.ui.entityLink('group', s.groupId, s.groupName || FA.getGroupName(s.groupId)),
                FA.ui.sessionTypeBadge(s.type),
                { html: FA.sessionStatusBadgeHtml(s.status) },
                s.topic || '—',
              ]),
            ),
          )}
        `;
      case 'groups':
        return `
          ${FA.ui.pageHeader(t('coach.groups.title'))}
          ${
            !myGroups.length
              ? `<p class="muted">${FA.ui.escapeHtml(t('owner.groups.empty') || t('common.noData'))}</p>`
              : FA.ui.dataTable(
                  [t('col.group'), t('col.age'), t('col.childrenCount'), t('col.sessionsWeek')],
                  myGroups.map((g) => [
                    FA.ui.entityLink('group', g.id, g.name),
                    g.ageRange || g.ageCategory || '—',
                    String(
                      FA.getGroupChildrenCount ? FA.getGroupChildrenCount(g.id) : g.childrenCount,
                    ),
                    String(g.sessionsPerWeek || '—'),
                  ]),
                )
          }
        `;
      case 'children':
        return `
          ${FA.ui.pageHeader(t('coach.children.title'), t('coach.children.sub'))}
          ${
            myChildren.length
              ? FA.ui.dataTable(
                  [t('col.name'), t('col.age'), t('col.group'), t('col.parent'), t('col.status')],
                  myChildren.map((c) => [
                    FA.ui.entityLink('child', c.id, c.name),
                    String(
                      c.age != null
                        ? c.age
                        : FA.ageFromBirthDate
                          ? FA.ageFromBirthDate(c.birthDate)
                          : '—',
                    ),
                    c.groupId
                      ? FA.ui.entityLink(
                          'group',
                          c.groupId,
                          c.groupName || FA.getGroupName(c.groupId),
                        )
                      : c.groupName || FA.getGroupName(c.groupId) || t('owner.children.noGroup'),
                    c.parentName || '—',
                    FA.statusLabel ? FA.statusLabel(c.status || 'active') : c.status || '—',
                  ]),
                )
              : `<p class="muted">${FA.ui.escapeHtml(t('owner.children.empty'))}</p>`
          }
        `;
      case 'today':
        return `
          ${FA.ui.pageHeader(t('coach.today.title'), todayLabel)}
          ${
            todaySessions.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('col.time'), t('col.group'), t('col.format'), t('col.status'), t('col.topic')],
                  todaySessions.map((s) => [
                    FA.ui.entityLink('session', s.id, s.date),
                    s.time,
                    FA.ui.entityLink('group', s.groupId, s.groupName || FA.getGroupName(s.groupId)),
                    FA.ui.sessionTypeBadge(s.type),
                    { html: FA.sessionStatusBadgeHtml(s.status) },
                    (s.status || 'planned') === 'cancelled' ? FA.t('schedule.cancelledTopic') : s.topic || '—',
                  ]),
                )
              : `<p class="muted">${FA.ui.escapeHtml(t('coach.today.empty') || '—')}</p>`
          }
        `;
      case 'attendance':
        return `
          ${FA.ui.pageHeader(t('coach.attendance.title'), t('coach.attendance.sub'))}
          ${FA.ui.panel(
            t('coach.today.title'),
            FA.ui.dataTable(
              [t('col.date'), t('col.time'), t('col.group'), t('col.actions')],
              mySessions.map(function (s) {
                return [
                  FA.ui.entityLink('session', s.id, s.date),
                  s.time,
                  s.groupName || FA.getGroupName(s.groupId),
                  {
                    html: `<button type="button" class="btn btn--ghost att-open-btn" data-att-session="${FA.ui.escapeHtml(
                      s.id,
                    )}">${FA.ui.escapeHtml(t('modal.child.attendance'))}</button>`,
                  },
                ];
              }),
            ),
          )}
          ${FA.ui.dataTable(
            [t('col.child'), t('col.date'), t('col.session'), t('col.status')],
            myAttendance.map((row) => [
              FA.ui.entityLink(
                'child',
                row.childId,
                row.childName ||
                  ((FA.getChildById(row.childId) && FA.getChildById(row.childId).name) || row.childId),
              ),
              row.date || '—',
              FA.ui.entityLink('session', row.sessionId, String(row.sessionId).slice(0, 8)),
              FA.ui.attendanceLabel(row.status),
            ]),
          )}
        `;
      case 'tasks':
        return FA.renderTasksPage
          ? FA.renderTasksPage({ user: user, academyId: FA.getSelectedAcademyId(user) })
          : '';
      case 'progress':
        return `
          ${FA.ui.pageHeader(t('coach.progress.title'))}
          ${
            FA.canManageChildProgress && FA.canManageChildProgress(user)
              ? `<div class="toolbar toolbar--apps">
            <button type="button" class="btn" id="add-progress-btn">${FA.ui.escapeHtml(
              t('modal.child.addProgressBtn'),
            )}</button>
          </div>`
              : ''
          }
          ${FA.ui.dataTable(
            [
              t('col.child'),
              t('col.date'),
              t('col.technique'),
              t('col.game'),
              t('col.phys'),
              t('col.discipline'),
              t('col.comment'),
            ],
            myProgress.map(function (p) {
              if (p._source === 'api' || p.technique != null || p.game != null || p.comment) {
                const child = myChildren.find(function (c) {
                  return c.id === p.childId;
                });
                return [
                  child
                    ? FA.ui.entityLink('child', child.id, child.name || p.childName)
                    : p.childName || p.childId,
                  FA.formatProgressDate ? FA.formatProgressDate(p.date) : p.date || '—',
                  p.technique != null ? String(p.technique) : '—',
                  p.game != null ? String(p.game) : '—',
                  p.phys != null || p.physical != null
                    ? String(p.phys != null ? p.phys : p.physical)
                    : '—',
                  p.discipline != null ? String(p.discipline) : '—',
                  p.comment || '—',
                ];
              }
              const child = myChildren.find((c) => c.id === p.childId);
              return [
                child ? FA.ui.entityLink('child', child.id, child.name) : p.childId,
                p.date || '—',
                FA.skillLabel(p.skill),
                String(p.score),
                '—',
                '—',
                p.comment || '—',
              ];
            }),
          )}
        `;
      default:
        return FA.ui.pageHeader(t('common.notFound'));
    }
  };

  FA.renderParentPage = function (ctx, pageId) {
    const t = FA.t;
    const data = ctx.data;
    const user = ctx.user;
    const escape = FA.ui.escapeHtml;
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const siblings = FA.getParentChildren(user);
    const childId = FA.getActiveChildId(user);
    const today = FA.getLocalTodayIso
      ? FA.getLocalTodayIso()
      : FA.getCalendarTodayIso
        ? FA.getCalendarTodayIso()
        : (function () {
            const d = new Date();
            return (
              d.getFullYear() +
              '-' +
              String(d.getMonth() + 1).padStart(2, '0') +
              '-' +
              String(d.getDate()).padStart(2, '0')
            );
          })();

    if (!FA.getParentChildIds(user).length) {
      return `
        ${FA.ui.pageHeader(FA.dashboardTitle(user.role))}
        <p class="muted">${escape(t('parent.empty.children'))}</p>
      `;
    }

    if (!childId || !FA.isChildBelongsToParent(user, childId)) {
      return `
        ${FA.ui.pageHeader(t('denied.title'))}
        <p>${escape(t('denied.title'))}</p>
      `;
    }

    const child = FA.getChildById(childId);
    if (childId && FA.syncSubscriptionAttendance) FA.syncSubscriptionAttendance(childId);
    const sub = FA.getActiveSubscriptionForChild
      ? FA.getActiveSubscriptionForChild(childId)
      : apiSession
        ? null
        : data.subscriptions.find((s) => s.childId === childId);
    const pay = sub ? FA.getSubscriptionPaymentSummary(sub) : null;
    const childAttendance =
      FA.liveStore &&
      FA.liveStore.lastAttendanceQuery != null &&
      Array.isArray(FA.liveStore.attendanceList)
        ? FA.liveStore.attendanceList.filter(function (a) {
            return a.childId === childId;
          })
        : apiSession
          ? []
          : data.attendance.filter((a) => a.childId === childId);
    const childProgress =
      FA.hasLiveProgress && FA.hasLiveProgress()
        ? FA.liveStore.progressList.filter(function (p) {
            return p.childId === childId;
          })
        : FA.liveStore &&
            FA.liveStore.lastProgressQuery != null &&
            Array.isArray(FA.liveStore.progressList)
          ? FA.liveStore.progressList.filter(function (p) {
              return p.childId === childId;
            })
          : apiSession
            ? []
            : data.progress.filter((p) => p.childId === childId);
    const liveGoals =
      FA.getChildProgressGoals && FA.hasLiveProgress && FA.hasLiveProgress()
        ? FA.getChildProgressGoals(childId)
        : apiSession
          ? []
          : null;
    const liveComments =
      FA.getChildProgressComments && FA.hasLiveProgress && FA.hasLiveProgress()
        ? FA.getChildProgressComments(childId)
        : apiSession
          ? []
          : null;
    const liveSessions =
      FA.liveStore && FA.liveStore.lastSessionsQuery != null && Array.isArray(FA.liveStore.sessionsList)
        ? FA.liveStore.sessionsList
        : null;
    const childSessions = (liveSessions
      ? liveSessions.filter(function (s) {
          return child && s.groupId === child.groupId;
        })
      : apiSession
        ? []
        : data.sessions.filter((s) => child && s.groupId === child.groupId)
    )
      .filter(function (s) {
        return (s.status || 'planned') !== 'cancelled';
      })
      .slice()
      .sort(function (a, b) {
        return String(a.date || '').localeCompare(String(b.date || '')) ||
          String(a.time || '').localeCompare(String(b.time || ''));
      });
    const todaySessions = childSessions.filter(function (s) {
      return String(s.date || '').slice(0, 10) === today;
    });
    const upcomingSessions = childSessions.filter(function (s) {
      return String(s.date || '').slice(0, 10) > today;
    });
    const pastSessions = childSessions.filter(function (s) {
      return String(s.date || '').slice(0, 10) < today;
    });

    function progressResultLabel(p) {
      if (!p) return '—';
      if (p._source === 'api' || p.technique != null || p.game != null) {
        var parts = [];
        if (p.technique != null) parts.push(t('col.technique') + ' ' + p.technique);
        if (p.game != null) parts.push(t('col.game') + ' ' + p.game);
        if (p.phys != null || p.physical != null) {
          parts.push(t('col.phys') + ' ' + (p.phys != null ? p.phys : p.physical));
        }
        if (p.discipline != null) parts.push(t('col.discipline') + ' ' + p.discipline);
        return parts.length ? parts.join(' · ') : '—';
      }
      return p.result || (p.skill ? FA.skillLabel(p.skill) + ' ' + (p.score || '') : '—');
    }

    const childResults = (function () {
      if (apiSession || (FA.hasLiveProgress && FA.hasLiveProgress())) {
        return childProgress
          .slice()
          .sort(function (a, b) {
            return String(b.date || '').localeCompare(String(a.date || ''));
          })
          .slice(0, 10)
          .map(function (p) {
            return {
              date: p.date || '—',
              topic: p.topic || p.focus || '—',
              result: progressResultLabel(p),
              coachComment: p.comment || '—',
            };
          });
      }
      if (child && Array.isArray(child.recentResults) && child.recentResults.length) {
        return child.recentResults.slice();
      }
      return (data.recentResults || []).filter(function (r) {
        return !r.childId || r.childId === childId;
      });
    })();
    const childGoals =
      liveGoals != null
        ? liveGoals.map(function (g) {
            return (g.status && g.status !== 'active' ? '[' + g.status + '] ' : '') + g.title;
          })
        : apiSession
          ? []
          : child && Array.isArray(child.goals) && child.goals.length
            ? child.goals
            : data.nextGoals || [];
    const childComments =
      liveComments != null
        ? liveComments.map(function (c) {
            return (c.date ? c.date + ': ' : '') + c.comment;
          })
        : apiSession
          ? []
          : child && Array.isArray(child.coachComments) && child.coachComments.length
            ? child.coachComments
            : child && child.coachComment
              ? [child.coachComment]
              : data.coachComments || [];

    const childPayments = FA.getPaymentsForChild
      ? FA.getPaymentsForChild(childId)
      : apiSession
        ? []
        : (data.payments || []).filter(function (p) {
            return p.childId === childId;
          });

    const siblingGroupIds = {};
    siblings.forEach(function (kid) {
      if (kid && kid.groupId) siblingGroupIds[kid.groupId] = true;
    });
    const groupsCount = Object.keys(siblingGroupIds).length;

    function avgProgressValue() {
      if (!childProgress.length) return '—';
      if (childProgress[0]._source === 'api' || childProgress[0].technique != null) {
        var scores = [];
        childProgress.forEach(function (p) {
          [p.technique, p.game, p.phys != null ? p.phys : p.physical, p.discipline].forEach(
            function (v) {
              if (v != null && !Number.isNaN(Number(v))) scores.push(Number(v));
            },
          );
        });
        return scores.length
          ? Math.round(
              scores.reduce(function (sum, n) {
                return sum + n;
              }, 0) / scores.length,
            )
          : '—';
      }
      return Math.round(
        childProgress.reduce(function (sum, p) {
          return sum + (p.score || 0);
        }, 0) / childProgress.length,
      );
    }

    function emptyNote(key) {
      return `<p class="muted">${escape(t(key))}</p>`;
    }

    function sessionRows(list) {
      return list.map(function (s) {
        return [
          s.date,
          FA.weekdayLabelFromIso(s.date) || '—',
          s.time,
          FA.ui.sessionTypeBadge(s.type),
          {
            html:
              (s.status || 'planned') === 'cancelled'
                ? FA.sessionStatusBadgeHtml('cancelled')
                : FA.sessionStatusBadgeHtml(s.status),
          },
          (s.status || 'planned') === 'cancelled'
            ? FA.t('schedule.cancelledTopic')
            : s.topic || '—',
        ];
      });
    }

    function childInitials(name) {
      return String(name || '?')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(function (part) {
          return part.charAt(0).toUpperCase();
        })
        .join('');
    }

    function childPhotoHtml(kid) {
      if (kid.photoUrl) {
        return `<img src="${escape(kid.photoUrl)}" alt="${escape(kid.name)}" />`;
      }
      return `<span aria-hidden="true">${escape(childInitials(kid.name))}</span>`;
    }

    function childStatusLabel(kid) {
      const paySummary = FA.getChildPaymentSummary ? FA.getChildPaymentSummary(kid.id) : null;
      if (paySummary && paySummary.status) return FA.payStatusLabel(paySummary.status);
      const kidSub = FA.getActiveSubscriptionForChild
        ? FA.getActiveSubscriptionForChild(kid.id)
        : null;
      return kidSub ? FA.statusLabel(kidSub.status) : '—';
    }

    const switcherHtml =
      siblings.length > 1
        ? `
      <div class="parent-child-bar">
        <label class="parent-child-bar__label" for="parent-active-child">
          <span class="parent-child-bar__caption">${escape(t('parent.childLabel'))}</span>
          <select id="parent-active-child" class="parent-child-bar__select" aria-label="${escape(
            t('parent.selectChild'),
          )}">
            ${siblings
              .map(function (kid) {
                const selected = kid.id === childId ? ' selected' : '';
                return `<option value="${escape(kid.id)}"${selected}>${escape(kid.name)}</option>`;
              })
              .join('')}
          </select>
        </label>
        <p class="parent-child-bar__active muted">${escape(t('parent.activeChild'))}: <strong>${escape(
            child ? child.name : '',
          )}</strong></p>
      </div>
    `
        : '';

    const myChildrenHtml =
      siblings.length > 1
        ? `
      <section class="parent-kids" aria-label="${escape(t('parent.myChildren'))}">
        <h3 class="parent-kids__title">${escape(t('parent.myChildren'))}</h3>
        <div class="parent-kids__grid">
          ${siblings
            .map(function (kid) {
              const isActive = kid.id === childId;
              const group = FA.getGroupById(kid.groupId);
              return `
              <button type="button" class="parent-kid-card${isActive ? ' is-active' : ''}" data-select-child="${escape(
                kid.id,
              )}">
                <span class="parent-kid-card__photo child-card__photo">${childPhotoHtml(kid)}</span>
                <span class="parent-kid-card__body">
                  <strong class="parent-kid-card__name">${escape(kid.name)}</strong>
                  <span class="parent-kid-card__meta">${escape(group ? group.name : FA.getGroupName(kid.groupId))}</span>
                  <span class="parent-kid-card__status">${escape(childStatusLabel(kid))}</span>
                </span>
              </button>
            `;
            })
            .join('')}
        </div>
      </section>
    `
        : '';

    switch (pageId) {
      case 'dashboard':
        return `
          ${FA.ui.pageHeader(
            FA.dashboardTitle(user.role),
            child ? t('parent.dash.child') + ' ' + child.name : '',
          )}
          ${switcherHtml}
          ${myChildrenHtml}
          ${FA.ui.statGrid([
            { label: t('parent.dash.childrenCount'), value: siblings.length },
            { label: t('parent.dash.groupsCount'), value: groupsCount },
            {
              label: t('parent.dash.upcoming'),
              value: upcomingSessions.length,
              hint: today,
            },
            { label: t('parent.dash.attendanceCount'), value: childAttendance.length },
            {
              label: t('parent.dash.sub'),
              value: sub ? FA.statusLabel(sub.status) : '—',
              hint: sub ? sub.plan || sub.name : undefined,
            },
            { label: t('parent.dash.remaining'), value: sub ? sub.remainingTrainings : '—' },
            {
              label: t('parent.dash.paid'),
              value: pay ? FA.formatMoney(pay.paid) : '—',
            },
            {
              label: t('parent.dash.debt'),
              value: pay ? FA.formatMoney(pay.debt) : '—',
            },
            {
              label: t('parent.dash.avgProgress'),
              value: avgProgressValue(),
            },
          ])}
          ${FA.ui.panel(
            t('parent.dash.recent'),
            childResults.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('col.topic'), t('col.result')],
                  childResults.map((r) => [r.date, r.topic, r.result]),
                )
              : emptyNote('parent.empty.progress'),
          )}
        `;
      case 'profile':
        return `
          ${FA.ui.pageHeader(t('parent.profile.title'))}
          ${switcherHtml}
          ${
            child
              ? `
                <div class="parent-profile-hero">
                  <div class="child-card__photo">${childPhotoHtml(child)}</div>
                  <div>
                    <h3 class="parent-profile-hero__name">${escape(child.name)}</h3>
                    <p class="muted">${escape(FA.getGroupName(child.groupId))}</p>
                  </div>
                </div>
                ${FA.ui.dataTable(
                  [t('common.field'), t('common.value')],
                  [
                    [t('col.name'), FA.ui.entityLink('child', child.id, child.name)],
                    [t('owner.children.birthDate'), child.birthDate || '—'],
                    [t('col.age'), String(child.age != null ? child.age : '—')],
                    [t('col.group'), FA.ui.entityLink('group', child.groupId, FA.getGroupName(child.groupId))],
                    [t('col.coach'), FA.ui.entityLink('coach', child.coachId, FA.getCoachName(child.coachId))],
                  ],
                )}
                ${FA.ui.panel(
                  t('parent.sub.title'),
                  sub
                    ? FA.ui.dataTable(
                        [t('common.field'), t('common.value')],
                        [
                          [t('col.plan'), sub.plan || sub.name || FA.subscriptionSessionsLabel(sub)],
                          [t('pay.price'), FA.formatMoney(pay ? pay.price : sub.price)],
                          [t('modal.child.subStart'), sub.startDate || '—'],
                          [t('parent.sub.until'), sub.validUntil || sub.endDate || '—'],
                          [t('col.status'), FA.statusLabel(sub.status)],
                          [t('pay.paidAmount'), FA.formatMoney(pay ? pay.paid : 0)],
                          [t('pay.debt'), FA.formatMoney(pay ? pay.debt : 0)],
                          [t('modal.child.totalTrainings'), String(sub.totalTrainings != null ? sub.totalTrainings : '—')],
                          [
                            t('modal.child.attended'),
                            String(sub.usedTrainings != null ? sub.usedTrainings : sub.attended || 0),
                          ],
                          [t('parent.sub.remaining'), String(sub.remainingTrainings != null ? sub.remainingTrainings : '—')],
                        ],
                      )
                    : emptyNote('parent.sub.missing'),
                )}
              `
              : '<p>' + escape(t('parent.profile.missing')) + '</p>'
          }
        `;
      case 'progress':
        return `
          ${FA.ui.pageHeader(t('parent.progress.title'))}
          ${switcherHtml}
          ${
            childProgress.length
              ? FA.ui.dataTable(
                  [
                    t('col.date'),
                    t('col.technique'),
                    t('col.game'),
                    t('col.phys'),
                    t('col.discipline'),
                    t('col.comment'),
                  ],
                  childProgress.map(function (p) {
                    if (p._source === 'api' || p.technique != null || p.game != null || p.comment) {
                      return [
                        p.date || '—',
                        p.technique != null ? String(p.technique) : '—',
                        p.game != null ? String(p.game) : '—',
                        p.phys != null || p.physical != null
                          ? String(p.phys != null ? p.phys : p.physical)
                          : '—',
                        p.discipline != null ? String(p.discipline) : '—',
                        p.comment || '—',
                      ];
                    }
                    return [p.date || '—', FA.skillLabel(p.skill), String(p.score), '—', '—', p.comment || '—'];
                  }),
                )
              : emptyNote('parent.empty.progress')
          }
        `;
      case 'attendance':
        return `
          ${FA.ui.pageHeader(t('parent.attendance.title'))}
          ${switcherHtml}
          ${
            childAttendance.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('col.session'), t('col.status')],
                  childAttendance.map((a) => [
                    a.date || '—',
                    FA.ui.entityLink('session', a.sessionId, String(a.sessionId).slice(0, 8)),
                    FA.ui.attendanceLabel(a.status),
                  ]),
                )
              : emptyNote('parent.empty.attendance')
          }
        `;
      case 'subscription': {
        return `
          ${FA.ui.pageHeader(t('parent.sub.title'))}
          ${switcherHtml}
          ${
            sub
              ? FA.ui.dataTable(
                  [t('common.field'), t('common.value')],
                  [
                    [t('col.plan'), sub.plan || sub.name || FA.subscriptionSessionsLabel(sub)],
                    [t('modal.child.subStart'), sub.startDate || '—'],
                    [t('parent.sub.until'), sub.validUntil || sub.endDate || '—'],
                    [t('col.status'), FA.statusLabel(sub.status)],
                    [t('modal.child.totalTrainings'), String(sub.totalTrainings)],
                    [
                      t('modal.child.attended'),
                      String(sub.usedTrainings != null ? sub.usedTrainings : sub.attended || 0),
                    ],
                    [t('parent.sub.remaining'), String(sub.remainingTrainings)],
                    [t('pay.price'), FA.formatMoney(pay.price)],
                    [t('pay.paidAmount'), FA.formatMoney(pay.paid)],
                    [t('pay.debt'), FA.formatMoney(pay.debt)],
                    [t('pay.status'), FA.payStatusLabel(pay.status)],
                  ],
                )
              : emptyNote('parent.sub.missing')
          }
          ${FA.ui.panel(
            t('parent.payments.title'),
            childPayments.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('col.amount'), t('col.payMethod'), t('col.status'), t('col.comment')],
                  childPayments.map(function (p) {
                    return [
                      p.date || '—',
                      FA.formatMoney(p.amount),
                      FA.payMethodLabel(p.method),
                      FA.paymentRecordStatusLabel
                        ? FA.paymentRecordStatusLabel(p.status)
                        : FA.payStatusLabel(p.status),
                      p.comment || '—',
                    ];
                  }),
                )
              : emptyNote('parent.empty.payments'),
          )}
        `;
      }
      case 'schedule':
        return `
          ${FA.ui.pageHeader(t('parent.schedule.title'), child ? FA.getGroupName(child.groupId) : '')}
          ${switcherHtml}
          ${FA.ui.panel(
            t('parent.schedule.today') + ' · ' + today,
            todaySessions.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('schedule.weekday'), t('col.time'), t('col.format'), t('col.status'), t('col.topic')],
                  sessionRows(todaySessions),
                )
              : emptyNote('parent.empty.today'),
          )}
          ${FA.ui.panel(
            t('parent.schedule.upcoming'),
            upcomingSessions.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('schedule.weekday'), t('col.time'), t('col.format'), t('col.status'), t('col.topic')],
                  sessionRows(upcomingSessions),
                )
              : emptyNote('parent.empty.sessions'),
          )}
          ${FA.ui.panel(
            t('parent.schedule.past'),
            pastSessions.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('schedule.weekday'), t('col.time'), t('col.format'), t('col.status'), t('col.topic')],
                  sessionRows(pastSessions.slice().reverse()),
                )
              : emptyNote('parent.empty.sessions'),
          )}
        `;
      case 'results':
        return `
          ${FA.ui.pageHeader(t('parent.results.title'))}
          ${switcherHtml}
          ${
            childResults.length
              ? FA.ui.dataTable(
                  [t('col.date'), t('col.topic'), t('col.result'), t('col.coachComment')],
                  childResults.map((r) => [r.date, r.topic, r.result, r.coachComment]),
                )
              : emptyNote('parent.empty.progress')
          }
        `;
      case 'goals':
        return `
          ${FA.ui.pageHeader(t('parent.goals.title'))}
          ${switcherHtml}
          ${
            childGoals.length
              ? FA.ui.panel(t('parent.goals.panel'), FA.ui.bulletList(childGoals))
              : emptyNote('parent.empty.goals')
          }
        `;
      case 'comments':
        return `
          ${FA.ui.pageHeader(t('parent.comments.title'))}
          ${switcherHtml}
          ${
            childComments.length
              ? FA.ui.panel(t('parent.comments.panel'), FA.ui.bulletList(childComments))
              : emptyNote('parent.empty.comments')
          }
        `;
      default:
        return FA.ui.pageHeader(t('common.notFound'));
    }
  };
})(window.FootballAcademy);
