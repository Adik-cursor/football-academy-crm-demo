/* global FootballAcademy */
/**
 * Demo subscriptions ↔ payments (in-memory). Attendance remains independent of payment status.
 */
(function (FA) {
  FA.PAYMENT_METHODS = Object.freeze(['kaspi', 'cash', 'card', 'transfer', 'other']);
  FA.PAYMENT_RECORD_STATUSES = Object.freeze(['confirmed', 'refund', 'cancelled']);
  FA.SUB_PAYMENT_STATUSES = Object.freeze(['unpaid', 'partial', 'paid', 'refund']);

  FA.payMethodLabel = function (code) {
    if (code === 'bank_transfer') return FA.t('payMethod.transfer');
    return FA.t('payMethod.' + code);
  };

  FA.payStatusLabel = function (code) {
    if (code === 'refunded') return FA.t('payStatus.refund');
    if (code === 'cancelled') return FA.t('payRecord.cancelled') || FA.t('payStatus.refund');
    return FA.t('payStatus.' + code);
  };

  FA.paymentRecordStatusLabel = function (status) {
    if (status === 'refund' || status === 'refunded') return FA.payStatusLabel('refund');
    if (status === 'cancelled') return FA.t('payRecord.cancelled') || status;
    return FA.t('payRecord.confirmed');
  };

  FA.formatMoney = function (amount) {
    const n = Number(amount) || 0;
    return n.toLocaleString('ru-RU') + ' ₸';
  };

  FA.subscriptionSessionsLabel = function (sub) {
    const n = Number(sub && sub.totalTrainings) || 0;
    return n + ' ' + FA.t('pay.sessionsUnit');
  };

  FA.getSubscriptionById = function (id) {
    if (!id) return null;
    if (FA.getLiveSubscriptionById) {
      const live = FA.getLiveSubscriptionById(id);
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (
      (FA.mockData.subscriptions || []).find(function (s) {
        return s.id === id;
      }) || null
    );
  };

  FA.getPaymentById = function (id) {
    if (!id) return null;
    if (FA.getLivePaymentById) {
      const live = FA.getLivePaymentById(id);
      if (live) return live;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return null;
    return (
      (FA.mockData.payments || []).find(function (p) {
        return p.id === id;
      }) || null
    );
  };

  FA.getActiveSubscriptionForChild = function (childId) {
    if (!childId) return null;
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (FA.liveStore && FA.liveStore.lastSubscriptionsQuery != null && Array.isArray(FA.liveStore.subscriptionsList)) {
      const list = FA.liveStore.subscriptionsList.filter(function (s) {
        return s.childId === childId;
      });
      if (list.length) {
        const active = list.find(function (s) {
          return s.status === 'active' || s.status === 'expiring';
        });
        return active || list[0];
      }
      return null;
    }
    if (apiSession) return null;
    const list = (FA.mockData.subscriptions || []).filter(function (s) {
      return s.childId === childId;
    });
    if (!list.length) return null;
    const active = list.find(function (s) {
      return s.status === 'active' || s.status === 'expiring';
    });
    return active || list[0];
  };

  FA.getPaymentsForSubscription = function (subscriptionId) {
    const hasLive =
      FA.liveStore &&
      Array.isArray(FA.liveStore.paymentsList) &&
      (FA.liveStore.lastPaymentsQuery != null || FA.liveStore.paymentsList.length > 0);
    if (hasLive) {
      return FA.liveStore.paymentsList
        .filter(function (p) {
          return p.subscriptionId === subscriptionId;
        })
        .slice()
        .sort(function (a, b) {
          return String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id));
        });
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return [];
    return (FA.mockData.payments || [])
      .filter(function (p) {
        return p.subscriptionId === subscriptionId;
      })
      .slice()
      .sort(function (a, b) {
        return String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id));
      });
  };

  FA.getPaymentsForChild = function (childId) {
    const hasLive =
      FA.liveStore &&
      Array.isArray(FA.liveStore.paymentsList) &&
      (FA.liveStore.lastPaymentsQuery != null || FA.liveStore.paymentsList.length > 0);
    if (hasLive) {
      return FA.liveStore.paymentsList
        .filter(function (p) {
          return p.childId === childId;
        })
        .slice()
        .sort(function (a, b) {
          return String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id));
        });
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return [];
    return (FA.mockData.payments || [])
      .filter(function (p) {
        return p.childId === childId;
      })
      .slice()
      .sort(function (a, b) {
        return String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id));
      });
  };

  FA.getReceiverName = function (userId) {
    if (!userId) return '—';
    if (FA.liveStore && FA.liveStore.paymentsById) {
      var keys = Object.keys(FA.liveStore.paymentsById);
      for (var i = 0; i < keys.length; i++) {
        var row = FA.liveStore.paymentsById[keys[i]];
        if (row && row.receivedBy === userId && row.receivedByName) return row.receivedByName;
      }
    }
    if (FA.liveStore && FA.liveStore.employeesById && FA.liveStore.employeesById[userId]) {
      return FA.liveStore.employeesById[userId].name || userId;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    if (apiSession) return userId;
    const acc = (FA.DEMO_ACCOUNTS || []).find(function (a) {
      return a.id === userId;
    });
    if (acc) return acc.name;
    const emp = (FA.mockData.employees || []).find(function (e) {
      return e.id === userId || e.userId === userId;
    });
    if (emp) return emp.name;
    return userId;
  };

  FA.canReceivePayment = function (user, academyId) {
    if (!user) return false;
    if (user.role === 'coach' || user.role === 'parent') return false;
    return FA.can(user, 'payments', academyId);
  };

  /** Owner / Co-owner only (ТЗ: Admin/Coach/Parent не меняют стоимость). */
  FA.canEditSubscriptionPrice = function (user, academyId) {
    if (!user) return false;
    if (user.role === 'coach' || user.role === 'parent' || user.role === 'admin') return false;
    if (user.role === 'owner' || user.role === 'co_owner') {
      return !academyId || FA.userHasAcademyAccess(user, academyId) || user.role === 'owner';
    }
    return false;
  };

  /**
   * @returns {{ price:number, paid:number, debt:number, status:string, hasRefund:boolean }}
   */
  FA.getSubscriptionPaymentSummary = function (subscription) {
    const sub = typeof subscription === 'string' ? FA.getSubscriptionById(subscription) : subscription;
    if (!sub) {
      return { price: 0, paid: 0, debt: 0, status: 'unpaid', hasRefund: false };
    }
    if (sub._source === 'api' || (sub.paid != null && sub.debt != null && sub.usedTrainings != null)) {
      const price = Math.max(0, Number(sub.price) || 0);
      const paid = Math.max(0, Number(sub.paid != null ? sub.paid : sub.paidAmount) || 0);
      const debt =
        sub.debt != null ? Math.max(0, Number(sub.debt) || 0) : Math.max(0, price - paid);
      const overpay = Math.max(0, paid - price);
      let status = 'unpaid';
      if (paid <= 0) status = 'unpaid';
      else if (paid < price) status = 'partial';
      else status = 'paid';
      return {
        price: price,
        paid: paid,
        debt: debt,
        overpay: overpay,
        status: status,
        hasRefund: false,
      };
    }
    const price = Math.max(0, Number(sub.price) || 0);
    const rows = FA.getPaymentsForSubscription(sub.id);
    let paid = 0;
    let hasRefund = false;
    rows.forEach(function (p) {
      if (p.status === 'refund') {
        hasRefund = true;
        return;
      }
      if (p.status === 'confirmed') paid += Number(p.amount) || 0;
    });
    const debt = Math.max(0, price - paid);
    let status = 'unpaid';
    if (paid <= 0 && hasRefund) status = 'refund';
    else if (paid <= 0) status = 'unpaid';
    else if (paid < price) status = 'partial';
    else status = 'paid';
    return { price: price, paid: paid, debt: debt, status: status, hasRefund: hasRefund };
  };

  FA.getChildPaymentSummary = function (childId) {
    const sub = FA.getActiveSubscriptionForChild(childId);
    if (!sub) {
      return { subscription: null, price: 0, paid: 0, debt: 0, status: 'unpaid', hasRefund: false };
    }
    const summary = FA.getSubscriptionPaymentSummary(sub);
    summary.subscription = sub;
    return summary;
  };

  FA.paymentStatusBadgeHtml = function (status, debt) {
    const escape = FA.ui.escapeHtml;
    const label = FA.payStatusLabel(status);
    let text = label;
    if (status === 'partial' && debt > 0) {
      text = FA.t('payStatus.debtShort') + ' ' + FA.formatMoney(debt);
    }
    const dot =
      status === 'paid'
        ? '🟢'
        : status === 'partial'
          ? '🟡'
          : status === 'refund'
            ? '🔵'
            : '🔴';
    return `<span class="pay-badge pay-badge--${escape(status)}"><span class="pay-badge__dot" aria-hidden="true">${dot}</span> ${escape(text)}</span>`;
  };

  /** Compact price / paid / debt block for cards. */
  FA.paymentAmountsBlockHtml = function (summary) {
    const escape = FA.ui.escapeHtml;
    const s = summary || { price: 0, paid: 0, debt: 0, status: 'unpaid' };
    return `
      <div class="pay-amounts">
        <div class="pay-amounts__item">
          <span class="pay-amounts__label">${escape(FA.t('pay.price'))}</span>
          <strong class="pay-amounts__value">${escape(FA.formatMoney(s.price))}</strong>
        </div>
        <div class="pay-amounts__item">
          <span class="pay-amounts__label">${escape(FA.t('pay.paidAmount'))}</span>
          <strong class="pay-amounts__value">${escape(FA.formatMoney(s.paid))}</strong>
        </div>
        <div class="pay-amounts__item pay-amounts__item--debt">
          <span class="pay-amounts__label">${escape(FA.t('pay.debt'))}</span>
          <strong class="pay-amounts__value">${escape(FA.formatMoney(s.debt))}</strong>
        </div>
      </div>
      <p class="pay-inline-badge">${FA.paymentStatusBadgeHtml(s.status, s.debt)}</p>
    `;
  };

  FA.ensureSubscriptionPriceHistory = function (sub) {
    if (!sub) return;
    if (!Array.isArray(sub.priceHistory)) {
      sub.priceHistory = [
        {
          id: 'sph-' + sub.id + '-0',
          date: sub.startDate || FA.DEMO_TODAY || '2026-08-01',
          type: 'created',
          oldPrice: null,
          newPrice: Number(sub.price) || 0,
          changedBy: 'u-owner-1',
          comment: '',
        },
      ];
    }
  };

  FA.getFinanceDashboardStats = function (academyId) {
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const liveSubs =
      FA.liveStore &&
      FA.liveStore.lastSubscriptionsQuery != null &&
      Array.isArray(FA.liveStore.subscriptionsList)
        ? FA.liveStore.subscriptionsList
        : null;
    const livePays =
      FA.liveStore &&
      FA.liveStore.lastPaymentsQuery != null &&
      Array.isArray(FA.liveStore.paymentsList)
        ? FA.liveStore.paymentsList
        : null;
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    function inAcademy(row) {
      if (!academyId) return true;
      return row.academyId === academyId || (orgId && row.organizationId === orgId);
    }
    // API login must never fall back to mockData — that caused Dashboard A↔B flips
    // (mock paid 85 000 vs live ~75 500) when lastPaymentsQuery was still null.
    const subs = liveSubs
      ? liveSubs.filter(inAcademy)
      : apiSession
        ? []
        : FA.filterByAcademy(FA.mockData.subscriptions || [], academyId);
    const pays = livePays
      ? livePays.filter(inAcademy)
      : apiSession
        ? []
        : FA.filterByAcademy(FA.mockData.payments || [], academyId);
    let paidTotal = 0;
    pays.forEach(function (p) {
      if (p.status === 'confirmed') paidTotal += Number(p.amount) || 0;
    });
    let awaiting = 0;
    let debts = 0;
    subs.forEach(function (s) {
      const sum = FA.getSubscriptionPaymentSummary(s);
      if (sum.status === 'unpaid') awaiting += sum.price;
      if (sum.debt > 0) debts += sum.debt;
    });
    return { paid: paidTotal, awaiting: awaiting, debts: debts };
  };

  FA.filterSubscriptionPayRows = function (filters, academyId) {
    const f = filters || {};
    const q = String(f.q || '')
      .trim()
      .toLowerCase();
    const status = f.status || 'all';
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const liveSubs =
      FA.liveStore &&
      FA.liveStore.lastSubscriptionsQuery != null &&
      Array.isArray(FA.liveStore.subscriptionsList)
        ? FA.liveStore.subscriptionsList
        : null;
    const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
    let list = liveSubs
      ? liveSubs.filter(function (s) {
          if (!academyId) return true;
          return s.academyId === academyId || (orgId && s.organizationId === orgId);
        })
      : apiSession
        ? []
        : FA.filterByAcademy(FA.mockData.subscriptions || [], academyId);
    return list.filter(function (s) {
      const summary = FA.getSubscriptionPaymentSummary(s);
      if (status !== 'all' && summary.status !== status) return false;
      if (!q) return true;
      const child = FA.getChildById(s.childId);
      const hay = [
        child ? child.name : '',
        s.childName || '',
        s.plan || s.name || '',
        FA.subscriptionSessionsLabel(s),
        String(s.price || ''),
      ]
        .join(' ')
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  };

  FA.filterPayments = function (filters, baseList) {
    const f = filters || {};
    const q = String(f.q || '')
      .trim()
      .toLowerCase();
    const method = f.method || 'all';
    const apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    const livePays =
      !baseList &&
      FA.liveStore &&
      FA.liveStore.lastPaymentsQuery != null &&
      Array.isArray(FA.liveStore.paymentsList)
        ? FA.liveStore.paymentsList
        : null;
    const list = baseList
      ? baseList
      : livePays
        ? livePays
        : apiSession
          ? []
          : FA.mockData.payments || [];
    return list.filter(function (p) {
      if (method !== 'all' && p.method !== method && !(method === 'transfer' && p.method === 'bank_transfer')) {
        return false;
      }
      if (!q) return true;
      const child = FA.getChildById(p.childId);
      const parent = child ? child.parentName : p.parentName || '';
      const receiver = FA.getReceiverName(p.receivedBy);
      const hay = [
        child ? child.name : '',
        p.childName || '',
        parent,
        receiver,
        FA.payMethodLabel(p.method),
        String(p.amount || ''),
        p.comment || '',
        p.date || '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  };

  /**
   * @returns {{ ok:boolean, payment?:object, errorKey?:string, debt?:number, over?:number }}
   */
  FA.acceptPayment = function (payload) {
    const p = payload || {};
    const auth =
      (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
      (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
    const actor = auth && auth.user;
    const subscriptionId = String(p.subscriptionId || '').trim();
    const sub = FA.getSubscriptionById(subscriptionId);
    if (!sub) return { ok: false, errorKey: 'pay.missingSub' };
    const child = FA.getChildById(sub.childId);
    const academyId = sub.academyId || (child && child.academyId) || '';
    if (!actor || !FA.canReceivePayment(actor, academyId)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    if (sub._source === 'api') {
      return { ok: false, errorKey: 'api.error', useApi: true };
    }
    const ops = FA.assertAcademyOperational(academyId);
    if (!ops.ok) return { ok: false, errorKey: ops.errorKey };

    const amount = Number(p.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, errorKey: 'pay.badAmount' };
    }

    const method = String(p.method || '').trim();
    if (FA.PAYMENT_METHODS.indexOf(method) === -1) {
      return { ok: false, errorKey: 'pay.badMethod' };
    }

    const date = String(p.date || FA.DEMO_TODAY || '').trim();
    if (!date) return { ok: false, errorKey: 'pay.required' };

    const summary = FA.getSubscriptionPaymentSummary(sub);
    if (summary.debt <= 0) {
      return { ok: false, errorKey: 'pay.alreadyPaid' };
    }
    if (amount > summary.debt) {
      return {
        ok: false,
        errorKey: 'pay.overDebtExact',
        debt: summary.debt,
        over: amount - summary.debt,
      };
    }

    const payment = {
      id: 'pay-' + Date.now(),
      childId: sub.childId,
      childName: child ? child.name : '',
      parentName: child ? child.parentName : '',
      subscriptionId: sub.id,
      academyId: academyId,
      amount: Math.round(amount),
      date: date,
      method: method,
      receivedBy: actor.id,
      status: 'confirmed',
      comment: String(p.comment || '').trim(),
    };
    FA.mockData.payments.unshift(payment);
    return { ok: true, payment: payment };
  };

  FA.refundPayment = function (paymentId, comment) {
    const auth =
      (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
      (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
    const actor = auth && auth.user;
    const payment = FA.getPaymentById(paymentId);
    if (!payment) return { ok: false, errorKey: 'pay.missingPayment' };
    if (!actor || !FA.canReceivePayment(actor, payment.academyId)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    if (payment._source === 'api') {
      return { ok: false, errorKey: 'api.error', useApi: true };
    }
    if (payment.status === 'refund' || payment.status === 'refunded') {
      return { ok: false, errorKey: 'pay.alreadyRefund' };
    }
    payment.status = 'refund';
    payment.refundedAt = FA.DEMO_TODAY || payment.date;
    payment.refundedBy = actor.id;
    const note = String(comment || '').trim();
    if (note) {
      payment.comment = (payment.comment ? payment.comment + ' · ' : '') + note;
    }
    return { ok: true, payment: payment };
  };

  /**
   * @returns {{ ok:boolean, subscription?:object, errorKey?:string }}
   */
  FA.updateSubscriptionPrice = function (subscriptionId, newPrice, comment) {
    const auth =
      (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
      (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
    const actor = auth && auth.user;
    const sub = FA.getSubscriptionById(subscriptionId);
    if (!sub) return { ok: false, errorKey: 'pay.missingSub' };
    const child = FA.getChildById(sub.childId);
    const academyId = sub.academyId || (child && child.academyId) || '';
    if (!actor || !FA.canEditSubscriptionPrice(actor, academyId)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    if (newPrice === '' || newPrice == null) {
      return { ok: false, errorKey: 'pay.priceRequired' };
    }
    const price = Number(newPrice);
    if (!Number.isFinite(price) || price < 0) {
      return { ok: false, errorKey: 'pay.priceInvalid' };
    }
    const rounded = Math.round(price);
    const oldPrice = Number(sub.price) || 0;
    if (rounded === oldPrice) {
      return { ok: true, subscription: sub, unchanged: true };
    }
    if (sub._source === 'api') {
      return { ok: false, errorKey: 'api.error', useApi: true, price: rounded, comment: comment };
    }
    FA.ensureSubscriptionPriceHistory(sub);
    sub.priceHistory.push({
      id: 'sph-' + Date.now(),
      date: FA.DEMO_TODAY || '2026-08-12',
      type: 'price_change',
      oldPrice: oldPrice,
      newPrice: rounded,
      changedBy: actor.id,
      comment: String(comment || '').trim(),
    });
    sub.price = rounded;
    return { ok: true, subscription: sub };
  };
})(window.FootballAcademy);
