/* global FootballAcademy */
/**
 * Demo academy CRUD + status (active / suspended / archived). No physical delete.
 */
(function (FA) {
  FA.ACADEMY_STATUSES = Object.freeze(['active', 'suspended', 'archived']);

  FA.canManageAcademies = function (user) {
    if (!user) return false;
    return user.role === 'owner' || user.role === 'co_owner';
  };

  FA.canManageAcademy = function (user, academyId) {
    if (!FA.canManageAcademies(user)) return false;
    if (user.role === 'owner') return true;
    return FA.userHasAcademyAccess(user, academyId);
  };

  FA.academyStatusBadgeHtml = function (status) {
    const code = status === 'paused' ? 'suspended' : status || 'active';
    const escape = FA.ui.escapeHtml;
    const dot = code === 'active' ? '🟢' : code === 'suspended' ? '⏸' : '📦';
    return `<span class="acad-badge acad-badge--${escape(code)}"><span aria-hidden="true">${dot}</span> ${escape(
      FA.academyStatusLabel(code),
    )}</span>`;
  };

  FA.academyOptionLabel = function (academyId) {
    const a = FA.getAcademyById(academyId);
    if (!a) return academyId || '—';
    const mark = a.status === 'suspended' ? ' ⏸' : a.status === 'archived' ? ' 📦' : '';
    return a.name + mark;
  };

  FA.isAcademyActive = function (academyId) {
    const a = FA.getAcademyById(academyId);
    return !!(a && a.status === 'active');
  };

  /** New operational writes (children, payments, apps, schedule changes, expenses). */
  FA.canOperateInAcademy = function (user, academyId) {
    if (!user || !academyId) return false;
    if (!FA.isAcademyActive(academyId)) return false;
    if (user.role === 'owner') return true;
    return FA.userHasAcademyAccess(user, academyId);
  };

  FA.assertAcademyOperational = function (academyId) {
    if (FA.isAcademyActive(academyId)) return { ok: true };
    return { ok: false, errorKey: 'owner.academies.suspendedToast' };
  };

  FA.countAcademyStaff = function (academyId) {
    return FA.countStaffUsers ? FA.countStaffUsers(academyId) : 0;
  };

  FA.countAcademyChildren = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    if (
      FA.liveStore &&
      FA.liveStore.lastChildrenQuery != null &&
      Array.isArray(FA.liveStore.childrenList)
    ) {
      return FA.liveStore.childrenList.filter(function (c) {
        return c.academyId === academyId || (orgId && c.organizationId === orgId);
      }).length;
    }
    if (apiSession) return 0;
    return (FA.mockData.children || []).filter(function (c) {
      return c.academyId === academyId;
    }).length;
  };

  FA.countAcademyGroups = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    if (
      FA.liveStore &&
      FA.liveStore.lastGroupsQuery != null &&
      Array.isArray(FA.liveStore.groupsList)
    ) {
      return FA.liveStore.groupsList.filter(function (g) {
        return g.academyId === academyId || (orgId && g.organizationId === orgId);
      }).length;
    }
    if (apiSession) return 0;
    return (FA.mockData.groups || []).filter(function (g) {
      return g.academyId === academyId;
    }).length;
  };

  FA.countAcademyApplications = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      if (
        !FA.liveStore ||
        FA.liveStore.lastApplicationsQuery == null ||
        !Array.isArray(FA.liveStore.applicationsList)
      ) {
        return 0;
      }
      const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
      return FA.liveStore.applicationsList.filter(function (a) {
        return a.academyId === academyId || (orgId && a.organizationId === orgId);
      }).length;
    }
    return (FA.mockData.applications || []).filter(function (a) {
      return a.academyId === academyId;
    }).length;
  };

  FA.countAcademyPayments = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const live =
      FA.liveStore &&
      FA.liveStore.lastPaymentsQuery != null &&
      Array.isArray(FA.liveStore.paymentsList)
        ? FA.liveStore.paymentsList
        : null;
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    if (live) {
      return live.filter(function (p) {
        if (p.status !== 'confirmed') return false;
        return p.academyId === academyId || (orgId && p.organizationId === orgId);
      }).length;
    }
    if (apiSession) return 0;
    return (FA.mockData.payments || []).filter(function (p) {
      return p.academyId === academyId && p.status === 'confirmed';
    }).length;
  };

  FA.sumAcademyExpenses = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const live =
      FA.liveStore &&
      FA.liveStore.lastExpensesQuery != null &&
      Array.isArray(FA.liveStore.expensesList)
        ? FA.liveStore.expensesList
        : null;
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    const rows = live
      ? live.filter(function (e) {
          if ((e.status || 'active') === 'cancelled') return false;
          return e.academyId === academyId || (orgId && e.organizationId === orgId);
        })
      : apiSession
        ? []
        : (FA.mockData.expenses || []).filter(function (e) {
            return e.academyId === academyId && (e.status || 'active') !== 'cancelled';
          });
    return rows.reduce(function (sum, e) {
      return sum + (Number(e.amount) || 0);
    }, 0);
  };

  FA.getAcademiesForUser = function (user) {
    if (!user) return [];
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) {
      return (Array.isArray(user.organizations) ? user.organizations : []).map(function (o) {
        return {
          id: FA.toAcademyId ? FA.toAcademyId(o.id) : o.id,
          name: o.name,
          status: o.status || 'active',
          city: o.city || '',
          address: o.address || '',
          phone: o.phone || '',
          description: o.description || '',
          organizationId: o.id,
          createdAt: o.createdAt || '',
          _source: 'api',
        };
      });
    }
    const all = FA.mockData.academies || [];
    if (user.role === 'owner') return all.slice();
    const allowed = FA.getUserAcademyIds(user);
    return all.filter(function (a) {
      return allowed.indexOf(a.id) !== -1;
    });
  };

  /** Academies available for staff assignment checkboxes. */
  FA.getAssignableAcademies = function (actor) {
    const list = FA.getAcademiesForUser(actor);
    return list.filter(function (a) {
      return a.status !== 'archived';
    });
  };

  function syncCreatorAccess(actor, academyId) {
    if (!actor || !academyId) return;
    if (actor.role === 'owner') return;
    if (!Array.isArray(actor.academyIds)) actor.academyIds = [];
    if (actor.academyIds.indexOf(academyId) === -1) actor.academyIds.push(academyId);
    const emp = (FA.mockData.employees || []).find(function (e) {
      return e.email && actor.email && e.email.toLowerCase() === actor.email.toLowerCase();
    });
    if (emp) {
      emp.academyIds = emp.academyIds || [];
      if (emp.academyIds.indexOf(academyId) === -1) emp.academyIds.push(academyId);
      if (FA.syncEmployeeToAuthAccount) FA.syncEmployeeToAuthAccount(emp);
    }
    const acc = (FA.DEMO_ACCOUNTS || []).find(function (a) {
      return a.id === actor.id;
    });
    if (acc) {
      acc.academyIds = acc.academyIds || [];
      if (acc.academyIds.indexOf(academyId) === -1) acc.academyIds.push(academyId);
    }
  }

  FA.addAcademy = function (payload) {
    const session = FA.demoAuth.getSession();
    const actor = session && session.user;
    if (!actor || !FA.canManageAcademies(actor)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    const name = String((payload && payload.name) || '').trim();
    const city = String((payload && payload.city) || '').trim();
    const address = String((payload && payload.address) || '').trim();
    const phone = String((payload && payload.phone) || '').trim();
    const description = String((payload && payload.description) || '').trim();
    if (!name || !city || !address || !phone) {
      return { ok: false, errorKey: 'owner.academies.required' };
    }
    const item = {
      id: 'acad-' + Date.now(),
      name: name,
      city: city,
      address: address,
      phone: phone,
      description: description,
      status: 'active',
      createdAt: FA.DEMO_TODAY || '2026-08-12',
    };
    FA.mockData.academies.push(item);
    syncCreatorAccess(actor, item.id);
    return { ok: true, academy: item };
  };

  FA.updateAcademy = function (academyId, payload) {
    const session = FA.demoAuth.getSession();
    const actor = session && session.user;
    const academy = FA.getAcademyById(academyId);
    if (!academy) return { ok: false, errorKey: 'owner.academies.missing' };
    if (!actor || !FA.canManageAcademy(actor, academyId)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    const name = String((payload && payload.name) || '').trim();
    const city = String((payload && payload.city) || '').trim();
    const address = String((payload && payload.address) || '').trim();
    const phone = String((payload && payload.phone) || '').trim();
    const description = String((payload && payload.description) || '').trim();
    if (!name || !city || !address || !phone) {
      return { ok: false, errorKey: 'owner.academies.required' };
    }
    academy.name = name;
    academy.city = city;
    academy.address = address;
    academy.phone = phone;
    academy.description = description;
    return { ok: true, academy: academy };
  };

  /**
   * Demo: sync in-memory. API-login: returns a Promise → PATCH /api/organizations/:id.
   * @returns {{ ok:boolean, academy?:object, errorKey?:string }|Promise}
   */
  FA.setAcademyStatus = function (academyId, nextStatus) {
    const status = nextStatus === 'paused' ? 'suspended' : nextStatus;
    if (FA.ACADEMY_STATUSES.indexOf(status) === -1) {
      return { ok: false, errorKey: 'owner.academies.badStatus' };
    }

    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();

    if (apiSession) {
      const academy = FA.getAcademyById(academyId);
      if (!academy) return Promise.resolve({ ok: false, errorKey: 'owner.academies.missing' });
      const orgId =
        academy.organizationId ||
        (FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId);
      if (!orgId || !FA.organizationsApi || !FA.organizationsApi.setStatus) {
        return Promise.resolve({ ok: false, errorKey: 'api.error' });
      }
      return FA.organizationsApi
        .setStatus(orgId, status)
        .then(function (org) {
          return {
            ok: true,
            academy: {
              id: FA.toAcademyId ? FA.toAcademyId(org.id) : org.id,
              organizationId: org.id,
              name: org.name,
              city: org.city || '',
              address: org.address || '',
              phone: org.phone || '',
              description: org.description || '',
              status: org.status || status,
              createdAt: org.createdAt || (academy && academy.createdAt) || '',
              _source: 'api',
            },
          };
        })
        .catch(function (err) {
          return {
            ok: false,
            errorKey: (err && err.errorKey) || 'denied.noAccess',
            error: err,
          };
        });
    }

    const session = FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession();
    const actor = session && session.user;
    const academy = FA.getAcademyById(academyId);
    if (!academy) return { ok: false, errorKey: 'owner.academies.missing' };
    if (!actor || !FA.canManageAcademy(actor, academyId)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    academy.status = status;
    return { ok: true, academy: academy };
  };

  // Migrate legacy paused → suspended; ensure createdAt.
  (function migrateAcademies() {
    (FA.mockData.academies || []).forEach(function (a) {
      if (a.status === 'paused') a.status = 'suspended';
      if (!a.createdAt) a.createdAt = '2026-01-15';
      if (a.description == null) a.description = '';
    });
  })();

  // Wrap payment gate after academies helpers exist.
  if (typeof FA.canReceivePayment === 'function') {
    const _canReceivePayment = FA.canReceivePayment;
    FA.canReceivePayment = function (user, academyId) {
      if (academyId && !FA.isAcademyActive(academyId)) return false;
      return _canReceivePayment(user, academyId);
    };
  }
})(window.FootballAcademy);
