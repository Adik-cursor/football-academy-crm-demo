/* global FootballAcademy */
/**
 * Unified demo pipeline: application / add-child → Parent + Child + links + optional Subscription.
 * Phone is search-only — never auto-merges families.
 */
(function (FA) {
  FA.findParentsByPhone = function (phone) {
    const normalized = String(phone || '').trim();
    if (!normalized) return [];
    return (FA.mockData.parents || []).filter(function (p) {
      return String(p.phone || '').trim() === normalized;
    });
  };

  /** Always creates a new parent record (no phone merge). */
  FA.createParentRecord = function (payload) {
    const p = payload || {};
    const parent = {
      id: 'par-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      userId: null,
      name: String(p.name || '').trim() || '—',
      phone: String(p.phone || '').trim() || '—',
      email: String(p.email || '').trim(),
      childIds: [],
      academyIds: Array.isArray(p.academyIds) ? p.academyIds.slice() : p.academyId ? [p.academyId] : [],
      status: p.status || 'invited',
      inviteSentAt: p.inviteSentAt || FA.DEMO_TODAY || '2026-08-12',
    };
    FA.mockData.parents.unshift(parent);
    if (FA.syncParentToAuthAccount) FA.syncParentToAuthAccount(parent);
    return parent;
  };

  FA.getGroupChildrenCount = function (groupId) {
    if (!groupId) return 0;
    const live = FA.getLiveGroupById ? FA.getLiveGroupById(groupId) : null;
    if (live) {
      if (live.memberCount != null) return Number(live.memberCount);
      if (live.childrenCount != null) return Number(live.childrenCount);
      if (Array.isArray(live.members)) return live.members.length;
    }
    if (FA.liveStore && Array.isArray(FA.liveStore.childrenList) && FA.liveStore.childrenList.length) {
      return FA.liveStore.childrenList.filter(function (c) {
        return c.groupId === groupId;
      }).length;
    }
    return (FA.mockData.children || []).filter(function (c) {
      return c.groupId === groupId;
    }).length;
  };

  FA.refreshGroupChildrenCounts = function (groupId) {
    const groups = FA.mockData.groups || [];
    groups.forEach(function (g) {
      if (groupId && g.id !== groupId) return;
      g.childrenCount = FA.getGroupChildrenCount(g.id);
    });
  };

  FA.createSubscriptionForChild = function (child, payload) {
    const p = payload || {};
    const totalTrainings = Math.max(1, Number(p.totalTrainings) || 12);
    const price = Math.max(0, Math.round(Number(p.price) || 30000));
    const startDate = String(p.startDate || FA.DEMO_TODAY || '2026-08-12').trim();
    const validUntil = String(p.validUntil || '').trim() || startDate;
    const used = FA.countUsedTrainingsForChild ? FA.countUsedTrainingsForChild(child.id) : 0;
    const subscription = {
      id: 'sub-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      childId: child.id,
      academyId: child.academyId || p.academyId || null,
      plan: String(p.plan || '12 тренировок / месяц').trim(),
      price: price,
      status: 'active',
      startDate: startDate,
      validUntil: validUntil,
      totalTrainings: totalTrainings,
      attended: used,
      remainingTrainings: Math.max(0, totalTrainings - used),
      priceHistory: [
        {
          id: 'sph-' + Date.now(),
          date: FA.DEMO_TODAY || startDate,
          type: 'created',
          oldPrice: null,
          newPrice: price,
          changedBy:
            FA.demoAuth.getSession() && FA.demoAuth.getSession().user
              ? FA.demoAuth.getSession().user.id
              : 'u-owner-1',
          comment: p.comment || '',
        },
      ],
    };
    FA.mockData.subscriptions.push(subscription);
    if (FA.syncSubscriptionAttendance) FA.syncSubscriptionAttendance(child.id);
    return subscription;
  };

  /**
   * Resolve parent without auto-merge.
   * @returns {{ ok:boolean, parent?:object, needsParentChoice?:boolean, matches?:object[], errorKey?:string }}
   */
  FA.resolveParentForClient = function (options) {
    const o = options || {};
    const phone = String(o.parentPhone || '').trim();
    const name = String(o.parentName || '').trim();
    const academyId = o.academyId || null;
    const matches = FA.findParentsByPhone(phone);

    if (o.parentMode === 'existing') {
      const parent = FA.getParentById(o.parentId);
      if (!parent) return { ok: false, errorKey: 'owner.users.missingParent' };
      return { ok: true, parent: parent };
    }

    if (o.parentMode === 'new') {
      const parent = FA.createParentRecord({
        name: name,
        phone: phone,
        email: o.parentEmail || '',
        academyId: academyId,
        status: 'invited',
      });
      return { ok: true, parent: parent };
    }

    // No explicit mode yet
    if (matches.length > 0) {
      return { ok: false, needsParentChoice: true, matches: matches };
    }

    const parent = FA.createParentRecord({
      name: name,
      phone: phone,
      email: o.parentEmail || '',
      academyId: academyId,
      status: 'invited',
    });
    return { ok: true, parent: parent };
  };

  /**
   * Unified Application → Client pipeline.
   *
   * @param {string} appId
   * @param {object} [options]
   * @returns {{ ok:boolean, child?:object, parent?:object, subscription?:object, application?:object, alreadyLinked?:boolean, needsParentChoice?:boolean, matches?:object[], error?:string, errorKey?:string }}
   */
  FA.convertApplicationToClient = function (appId, options) {
    const app = FA.getApplicationById(appId);
    if (!app) return { ok: false, error: 'missing', errorKey: 'modal.app.missing' };
    if (app.childId) {
      return {
        ok: true,
        child: FA.getChildById(app.childId),
        parent: app.parentId ? FA.getParentById(app.parentId) : null,
        alreadyLinked: true,
        application: app,
      };
    }

    const o = options || {};
    const firstName = String(o.childFirstName || app.childFirstName || '').trim();
    const lastName = String(o.childLastName || app.childLastName || '').trim();
    const parentName = String(o.parentName || app.parentName || '').trim();
    const parentPhone = String(o.parentPhone || app.parentPhone || '').trim();
    const groupId = o.desiredGroupId || o.groupId || app.desiredGroupId || '';
    const group = groupId ? FA.getGroupById(groupId) : null;
    const academyId =
      o.academyId || app.academyId || (group && group.academyId) || null;

    if (academyId && FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
      return { ok: false, error: 'owner.academies.suspendedToast', errorKey: 'owner.academies.suspendedToast' };
    }

    if (FA.findDuplicateChild) {
      const dup = FA.findDuplicateChild({
        firstName: firstName,
        lastName: lastName,
        birthDate: o.birthDate || '',
        academyId: academyId,
      });
      if (dup) {
        return { ok: false, error: 'owner.children.duplicate', errorKey: 'owner.children.duplicate', child: dup };
      }
    }

    const parentResult = FA.resolveParentForClient({
      parentMode: o.parentMode,
      parentId: o.parentId,
      parentName: parentName,
      parentPhone: parentPhone,
      parentEmail: o.parentEmail || '',
      academyId: academyId,
    });
    if (parentResult.needsParentChoice) {
      return {
        ok: false,
        needsParentChoice: true,
        matches: parentResult.matches,
        errorKey: 'owner.users.parentFound',
      };
    }
    if (!parentResult.ok || !parentResult.parent) {
      return {
        ok: false,
        error: parentResult.errorKey || 'owner.users.missingParent',
        errorKey: parentResult.errorKey || 'owner.users.missingParent',
      };
    }
    const parent = parentResult.parent;

    const child = {
      id: 'child-' + Date.now(),
      name: [firstName, lastName].filter(Boolean).join(' '),
      firstName: firstName,
      lastName: lastName,
      age: Number(o.age != null ? o.age : app.age) || 0,
      birthDate: o.birthDate || null,
      groupId: groupId || (group && group.id) || null,
      academyId: academyId,
      parentId: parent.id,
      parentName: parent.name,
      parentPhone: parent.phone,
      coachId: (group && group.coachId) || o.coachId || 'coach-1',
      startDate: FA.DEMO_TODAY || '2026-08-12',
      photoUrl: null,
      goals: [],
      coachComment: '',
      lastAssessmentDate: FA.DEMO_TODAY || '2026-08-12',
      applicationId: app.id,
    };

    FA.mockData.children.push(child);
    FA.linkChildToParent(parent.id, child.id);
    FA.refreshGroupChildrenCounts(child.groupId);

    app.childId = child.id;
    app.parentId = parent.id;
    if (app.status !== 'client') {
      FA.updateApplicationStatus(appId, 'client');
    }

    let subscription = null;
    const wantSub = o.createSubscription !== false;
    if (wantSub) {
      subscription = FA.createSubscriptionForChild(child, o.subscription || {
        plan: '12 тренировок / месяц',
        totalTrainings: 12,
        price: 30000,
        startDate: FA.DEMO_TODAY,
        validUntil: '2026-09-12',
        comment: 'После конвертации заявки',
      });
    }

    if (parent.status !== 'active' && parent.status !== 'blocked') {
      parent.status = 'invited';
      parent.inviteSentAt = parent.inviteSentAt || FA.DEMO_TODAY || '2026-08-12';
    }
    if (FA.syncParentToAuthAccount) FA.syncParentToAuthAccount(parent);

    return {
      ok: true,
      child: child,
      parent: parent,
      subscription: subscription,
      application: app,
      alreadyLinked: false,
    };
  };

  /** Backward-compatible wrapper used by older UI calls. */
  FA.createChildFromApplication = function (appId, overrides) {
    const result = FA.convertApplicationToClient(appId, overrides || {});
    if (result.needsParentChoice) {
      return {
        error: 'owner.users.parentFound',
        needsParentChoice: true,
        matches: result.matches,
      };
    }
    if (!result.ok) {
      return { error: result.error || result.errorKey || 'missing', child: result.child };
    }
    return {
      child: result.child,
      parent: result.parent,
      subscription: result.subscription,
      alreadyLinked: !!result.alreadyLinked,
    };
  };

  // Seed: childrenCount from real children links.
  FA.refreshGroupChildrenCounts();
})(window.FootballAcademy);
