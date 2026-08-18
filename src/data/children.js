/* global FootballAcademy */
/**
 * Demo child create/update helpers (in-memory mockData only).
 */
(function (FA) {
  FA.ageFromBirthDate = function (isoDate, todayIso) {
    const raw = String(isoDate || '').trim();
    if (!raw) return 0;
    const birth = new Date(raw + 'T00:00:00');
    if (Number.isNaN(birth.getTime())) return 0;
    const today = new Date(String(todayIso || FA.DEMO_TODAY || '2026-08-12') + 'T00:00:00');
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1;
    return Math.max(0, age);
  };

  FA.findDuplicateChild = function (payload) {
    const firstName = String((payload && payload.firstName) || '').trim().toLowerCase();
    const lastName = String((payload && payload.lastName) || '').trim().toLowerCase();
    const birthDate = String((payload && payload.birthDate) || '').trim();
    const academyId = (payload && payload.academyId) || '';
    const fullName = [firstName, lastName].filter(Boolean).join(' ');
    if (!fullName) return null;
    return (
      (FA.mockData.children || []).find(function (c) {
        const sameName = String(c.name || '')
          .trim()
          .toLowerCase() === fullName;
        if (!sameName) return false;
        if (birthDate && c.birthDate && c.birthDate === birthDate) return true;
        if (academyId && c.academyId && c.academyId !== academyId) return false;
        if (birthDate && !c.birthDate) {
          const age = FA.ageFromBirthDate(birthDate);
          return Number(c.age) === age;
        }
        return !birthDate;
      }) || null
    );
  };

  /**
   * @param {object} payload
   * @returns {{ ok:boolean, child?:object, parent?:object, subscription?:object, errorKey?:string, duplicate?:object }}
   */
  FA.addChild = function (payload) {
    const p = payload || {};
    const session = FA.demoAuth.getSession();
    const actor = session && session.user;
    const academyId = String(p.academyId || '').trim();
    if (!actor || !FA.canAddChild(actor, academyId)) {
      return { ok: false, errorKey: 'denied.noAccess' };
    }
    if (FA.assertAcademyOperational) {
      const ops = FA.assertAcademyOperational(academyId);
      if (!ops.ok) return { ok: false, errorKey: ops.errorKey };
    }

    const firstName = String(p.firstName || '').trim();
    const lastName = String(p.lastName || '').trim();
    const birthDate = String(p.birthDate || '').trim();
    const gender = String(p.gender || '').trim();
    const groupId = String(p.groupId || '').trim();
    const coachId = String(p.coachId || '').trim();
    const startDate = String(p.startDate || FA.DEMO_TODAY || '').trim();
    const photoUrl = p.photoUrl || null;

    if (!firstName || !lastName || !birthDate || !academyId || !groupId || !coachId || !startDate) {
      return { ok: false, errorKey: 'owner.children.required' };
    }

    const duplicate = FA.findDuplicateChild({
      firstName: firstName,
      lastName: lastName,
      birthDate: birthDate,
      academyId: academyId,
    });
    if (duplicate) {
      return { ok: false, errorKey: 'owner.children.duplicate', duplicate: duplicate };
    }

    const group = FA.getGroupById(groupId);
    if (!group || (group.academyId && group.academyId !== academyId)) {
      return { ok: false, errorKey: 'owner.children.badGroup' };
    }

    let parent = null;
    if (p.parentMode === 'existing') {
      parent = FA.getParentById(p.parentId);
      if (!parent) return { ok: false, errorKey: 'owner.users.missingParent' };
    } else {
      const parentName = String(p.parentName || '').trim();
      const parentPhone = String(p.parentPhone || '').trim();
      const parentEmail = String(p.parentEmail || '').trim();
      if (!parentName || !parentPhone) {
        return { ok: false, errorKey: 'owner.children.parentRequired' };
      }
      // Never auto-merge by phone: "new" always creates a new parent record.
      if (p.confirmCreateDespitePhoneMatch !== true) {
        const phoneMatches = FA.findParentsByPhone ? FA.findParentsByPhone(parentPhone) : [];
        if (phoneMatches.length) {
          return {
            ok: false,
            errorKey: 'owner.users.parentFound',
            needsParentChoice: true,
            matches: phoneMatches,
          };
        }
      }
      parent = FA.createParentRecord
        ? FA.createParentRecord({
            name: parentName,
            phone: parentPhone,
            email: parentEmail,
            academyId: academyId,
            status: 'invited',
          })
        : null;
      if (!parent) {
        parent = {
          id: 'par-' + Date.now(),
          userId: null,
          name: parentName,
          phone: parentPhone,
          email: parentEmail,
          childIds: [],
          academyIds: [academyId],
          status: 'invited',
          inviteSentAt: FA.DEMO_TODAY || '2026-08-12',
        };
        FA.mockData.parents.unshift(parent);
      }
    }

    const plan = String(p.subPlan || '').trim();
    const totalTrainings = Number(p.subSessions);
    const subStart = String(p.subStart || '').trim();
    const subEnd = String(p.subEnd || '').trim();
    const price = Number(p.subPrice);
    if (!plan || !Number.isFinite(totalTrainings) || totalTrainings <= 0 || !subStart || !subEnd) {
      return { ok: false, errorKey: 'owner.children.subRequired' };
    }
    if (!Number.isFinite(price) || price < 0) {
      return { ok: false, errorKey: 'owner.children.priceRequired' };
    }

    const child = {
      id: 'child-' + Date.now(),
      name: [firstName, lastName].filter(Boolean).join(' '),
      firstName: firstName,
      lastName: lastName,
      birthDate: birthDate,
      gender: gender || null,
      age: FA.ageFromBirthDate(birthDate),
      groupId: groupId,
      academyId: academyId,
      parentId: parent.id,
      parentName: parent.name,
      parentPhone: parent.phone,
      coachId: coachId || (group && group.coachId) || 'coach-1',
      startDate: startDate,
      photoUrl: photoUrl,
      goals: [],
      coachComment: '',
      lastAssessmentDate: FA.DEMO_TODAY || startDate,
    };

    FA.mockData.children.push(child);
    FA.linkChildToParent(parent.id, child.id);
    if (FA.refreshGroupChildrenCounts) FA.refreshGroupChildrenCounts(groupId);

    const subscription = FA.createSubscriptionForChild
      ? FA.createSubscriptionForChild(child, {
          plan: plan,
          totalTrainings: totalTrainings,
          price: Math.round(price),
          startDate: subStart,
          validUntil: subEnd,
        })
      : null;

    if (!subscription) {
      const used = FA.countUsedTrainingsForChild ? FA.countUsedTrainingsForChild(child.id) : 0;
      const fallbackSub = {
        id: 'sub-' + Date.now(),
        childId: child.id,
        academyId: academyId,
        plan: plan,
        price: Math.round(price),
        status: 'active',
        startDate: subStart,
        validUntil: subEnd,
        totalTrainings: totalTrainings,
        attended: used,
        remainingTrainings: Math.max(0, totalTrainings - used),
        priceHistory: [],
      };
      FA.mockData.subscriptions.push(fallbackSub);
      return { ok: true, child: child, parent: parent, subscription: fallbackSub };
    }

    return { ok: true, child: child, parent: parent, subscription: subscription };
  };

  FA._childFilters = FA._childFilters || {
    q: '',
    groupId: 'all',
    coachId: 'all',
    status: 'active',
    hasSub: 'all',
  };

  FA.filterChildren = function (filters, list) {
    const f = filters || FA._childFilters || {};
    const q = String(f.q || '')
      .trim()
      .toLowerCase();
    const groupId = f.groupId || 'all';
    const coachId = f.coachId || 'all';
    const status = f.status || 'all';
    const hasSub = f.hasSub || 'all';
    return (list || []).filter(function (c) {
      if (!c) return false;
      if (q) {
        const name = String(c.name || '').toLowerCase();
        const first = String(c.firstName || '').toLowerCase();
        const last = String(c.lastName || '').toLowerCase();
        if (name.indexOf(q) === -1 && first.indexOf(q) === -1 && last.indexOf(q) === -1) {
          return false;
        }
      }
      if (groupId === 'none') {
        if (c.groupId) return false;
      } else if (groupId !== 'all' && c.groupId !== groupId) {
        return false;
      }
      if (coachId === 'none') {
        if (c.coachId) return false;
      } else if (coachId !== 'all' && c.coachId !== coachId) {
        return false;
      }
      if (status !== 'all' && String(c.status || 'active') !== status) return false;
      if (hasSub !== 'all') {
        const sub = FA.getActiveSubscriptionForChild
          ? FA.getActiveSubscriptionForChild(c.id)
          : null;
        const active = !!(sub && (sub.status === 'active' || sub.status === 'expiring'));
        if (hasSub === 'yes' && !active) return false;
        if (hasSub === 'no' && active) return false;
      }
      return true;
    });
  };
})(window.FootballAcademy);
