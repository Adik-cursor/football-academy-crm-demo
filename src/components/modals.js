/* global FootballAcademy */
(function (FA) {
  const escapeHtml = function (value) {
    return FA.ui.escapeHtml(value);
  };

  function formTodayIso(apiSession) {
    if (apiSession) {
      if (FA.getCalendarTodayIso) return FA.getCalendarTodayIso();
      if (FA.getLocalTodayIso) return FA.getLocalTodayIso();
      return new Date().toISOString().slice(0, 10);
    }
    return (
      (FA.DEMO_TODAY && String(FA.DEMO_TODAY).slice(0, 10)) ||
      (FA.getCalendarTodayIso && FA.getCalendarTodayIso()) ||
      '2026-08-12'
    );
  }

  function addMonthsIso(iso, months) {
    var parts = String(iso || '').slice(0, 10).split('-');
    if (parts.length !== 3) return iso;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setMonth(d.getMonth() + (months || 1));
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function kvGrid(rows) {
    return `
      <dl class="kv-grid">
        ${rows
          .map(function (pair) {
            var k = pair[0];
            var v = pair[1];
            var dd =
              v && typeof v === 'object' && v.html != null
                ? v.html
                : escapeHtml(v == null ? '—' : String(v));
            return `
          <div class="kv-grid__item">
            <dt>${escapeHtml(k)}</dt>
            <dd>${dd}</dd>
          </div>
        `;
          })
          .join('')}
      </dl>
    `;
  }

  function entityDd(type, id, label, emptyLabel) {
    var text = label || emptyLabel || '—';
    if (!id) return { html: escapeHtml(emptyLabel || text || '—') };
    return FA.ui.entityLink(type, id, text);
  }

  function scoreBar(label, score) {
    const safe = Math.max(0, Math.min(10, Number(score) || 0));
    return `
      <div class="score-row">
        <div class="score-row__top">
          <span>${escapeHtml(label)}</span>
          <strong>${safe}/10</strong>
        </div>
        <div class="score-row__track" aria-hidden="true">
          <span class="score-row__fill" style="width:${safe * 10}%"></span>
        </div>
      </div>
    `;
  }

  FA.modals = {
    _toastTimer: 0,
    _escBound: false,

    mountHost() {
      let host = document.getElementById('modal-host');
      if (!host) {
        host = document.createElement('div');
        host.id = 'modal-host';
        document.body.appendChild(host);
      }
      return host;
    },

    close() {
      const host = document.getElementById('modal-host');
      const onClose = this._onClose;
      this._onClose = null;
      if (host) host.innerHTML = '';
      document.body.classList.remove('modal-open');
      if (typeof onClose === 'function') {
        try {
          onClose();
        } catch (e) {
          /* ignore */
        }
      }
    },

    open(title, bodyHtml, options) {
      const opts = options || {};
      this._onClose = typeof opts.onClose === 'function' ? opts.onClose : null;
      const host = this.mountHost();
      host.innerHTML = `
        <div class="modal-backdrop" data-modal-close="1">
          <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
            <header class="modal__header">
              <h2 class="modal__title">${escapeHtml(title)}</h2>
              <button type="button" class="modal__close" data-modal-close="1" aria-label="${escapeHtml(FA.t('common.close'))}">×</button>
            </header>
            <div class="modal__body">${bodyHtml}</div>
            ${opts.footerHtml ? `<footer class="modal__footer">${opts.footerHtml}</footer>` : ''}
          </div>
        </div>
      `;
      document.body.classList.add('modal-open');

      if (!this._escBound) {
        this._escBound = true;
        document.addEventListener('keydown', function (event) {
          if (event.key === 'Escape') FA.modals.close();
        });
      }

      host.querySelectorAll('[data-modal-close]').forEach((el) => {
        el.addEventListener('click', function (event) {
          if (el.classList.contains('modal-backdrop') && event.target !== el) return;
          FA.modals.close();
        });
      });

      const dialog = host.querySelector('.modal');
      if (dialog) {
        dialog.addEventListener('click', function (event) {
          event.stopPropagation();
        });
      }

      if (opts.onBind) opts.onBind(host);
    },

    toast(message) {
      let toast = document.getElementById('demo-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'demo-toast';
        toast.className = 'demo-toast';
        document.body.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add('is-visible');
      window.clearTimeout(FA.modals._toastTimer);
      FA.modals._toastTimer = window.setTimeout(function () {
        toast.classList.remove('is-visible');
      }, 2200);
    },

    openChild(childId) {
      const t = FA.t;
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const viewer = session && session.user;

      const renderCard = function (child) {
        if (!child) {
          FA.modals.toast(t('api.notFound'));
          return;
        }
        if (viewer && FA.canViewChild && !FA.canViewChild(viewer, child.id)) {
          FA.modals.toast(t('denied.noAccess'));
          return;
        }

        const sub = FA.getActiveSubscriptionForChild
          ? FA.getActiveSubscriptionForChild(child.id)
          : null;
        if (FA.syncSubscriptionAttendance && sub) FA.syncSubscriptionAttendance(child.id);
        const attendance = FA.getChildAttendanceStats
          ? FA.getChildAttendanceStats(child.id)
          : { present: 0, absent: 0, percent: 0 };
        const progress = FA.getChildProgressMap
          ? FA.getChildProgressMap(child.id)
          : { technique: 0, game: 0, phys: 0, discipline: 0 };
        const progressRows = FA.getLiveProgressForChild
          ? FA.getLiveProgressForChild(child.id)
          : [];
        const progressGoals = FA.getChildProgressGoals
          ? FA.getChildProgressGoals(child.id)
          : [];
        const progressComments = FA.getChildProgressComments
          ? FA.getChildProgressComments(child.id)
          : [];
        const paySummary = sub ? FA.getSubscriptionPaymentSummary(sub) : null;
        const payHistory = FA.getPaymentsForChild ? FA.getPaymentsForChild(child.id) : [];
        const canPay =
          viewer && sub && FA.canReceivePayment(viewer, child.academyId || (sub && sub.academyId));
        const academyForChild = child.academyId || (sub && sub.academyId);
        const canSeeFinance =
          viewer &&
          viewer.role !== 'coach' &&
          (viewer.role === 'owner' ||
            viewer.role === 'co_owner' ||
            viewer.role === 'parent' ||
            FA.can(viewer, 'payments', academyForChild) ||
            FA.can(viewer, 'subscriptions', academyForChild));
        const canEdit =
          viewer &&
          viewer.role !== 'parent' &&
          viewer.role !== 'coach' &&
          FA.canAddChild
            ? FA.can(viewer, 'children', academyForChild) ||
              viewer.role === 'owner' ||
              viewer.role === 'co_owner'
            : false;
        const canManageProgress = FA.canManageChildProgress
          ? FA.canManageChildProgress(viewer, academyForChild)
          : viewer &&
            viewer.role !== 'parent' &&
            (viewer.role === 'owner' ||
              viewer.role === 'co_owner' ||
              viewer.role === 'coach' ||
              FA.can(viewer, 'progress', academyForChild));

        const age =
          child.age != null
            ? child.age
            : FA.ageFromBirthDate
              ? FA.ageFromBirthDate(child.birthDate)
              : '—';
        const groupLabel = child.groupName || FA.getGroupName(child.groupId);
        const coachLabel = child.coachName || FA.getCoachName(child.coachId);
        const latestComment =
          (progress && progress.comment) ||
          (progressComments[0] && progressComments[0].comment) ||
          null;
        const latestCoach =
          (progress && progress.coachName) ||
          (progressComments[0] && progressComments[0].author) ||
          coachLabel ||
          '—';
        const latestDate =
          (progress && progress.date) ||
          (progressComments[0] && progressComments[0].date) ||
          (progressRows[0] && progressRows[0].date) ||
          null;
        const parents = Array.isArray(child.parents) ? child.parents : [];
        const parentsLabel = parents
          .map(function (p) {
            return p.name || '';
          })
          .filter(Boolean)
          .join(', ');
        const parentsHtml =
          parents.length > 0
            ? {
                html: parents
                  .map(function (p) {
                    const bits = [p.name || '—'];
                    if (p.email) bits.push(p.email);
                    if (p.phone) bits.push(p.phone);
                    const rel = p.relation || p.relationship || '';
                    const label = bits.join(' · ') + (rel ? ' (' + rel + ')' : '');
                    return p.id
                      ? FA.ui.entityLink('parent', p.id, label).html
                      : escapeHtml(label);
                  })
                  .join('<br>'),
              }
            : child.parentId
              ? FA.ui.entityLink(
                  'parent',
                  child.parentId,
                  [child.parentName, child.parentPhone, child.parentEmail]
                    .filter(Boolean)
                    .join(' · ') ||
                    child.parentName ||
                    '—',
                )
              : parentsLabel || child.parentName || '—';

        const childSessions = FA.getSessionsForChild
          ? FA.getSessionsForChild(child.id)
          : [];
        const todayIso =
          (FA.getLocalTodayIso && FA.getLocalTodayIso()) ||
          new Date().toISOString().slice(0, 10);
        const upcomingSessions = childSessions
          .filter(function (s) {
            return String(s.date || '') >= todayIso;
          })
          .sort(function (a, b) {
            return String(a.date).localeCompare(String(b.date));
          });
        const pastAll = childSessions.filter(function (s) {
          return String(s.date || '') < todayIso;
        });
        const pastSessions = pastAll.slice(0, 5);
        const nextSession = upcomingSessions[0] || null;
        const conductedCount = pastAll.length;
        const appRow = FA.getApplicationForChild
          ? FA.getApplicationForChild(child.id)
          : null;

        const payHistoryHtml = !canSeeFinance
          ? ''
          : payHistory.length === 0
            ? `<p class="muted">${escapeHtml(t('pay.historyEmpty'))}</p>`
            : FA.ui.dataTable(
                [
                  t('col.date'),
                  t('col.amount') || t('pay.paidAmount'),
                  t('col.payMethod'),
                  t('col.status'),
                  t('col.receivedBy'),
                ],
                payHistory.map(function (p) {
                  return [
                    {
                      html: `<button type="button" class="entity-link" data-open="payment" data-id="${escapeHtml(
                        p.id,
                      )}">${escapeHtml(p.date)}</button>`,
                    },
                    FA.formatMoney(p.amount),
                    FA.payMethodLabel(p.method),
                    FA.t('payRecord.' + (p.status || 'confirmed')) || p.status || '—',
                    p.receivedByName || p.receivedBy || '—',
                  ];
                }),
              );

        const subBlock = !sub
          ? '<p class="muted">' + escapeHtml(t('modal.child.subMissing')) + '</p>'
          : `
            ${kvGrid(
              [
                [t('col.plan'), sub.plan || sub.name || FA.subscriptionSessionsLabel(sub)],
                [t('modal.child.totalTrainings'), String(sub.totalTrainings)],
                [
                  t('modal.child.attended'),
                  String(sub.usedTrainings != null ? sub.usedTrainings : sub.attended),
                ],
                [t('modal.child.remaining'), String(sub.remainingTrainings)],
                [t('modal.child.subStart'), sub.startDate || '—'],
                [t('modal.child.subEnd'), sub.validUntil || sub.endDate || '—'],
                [t('col.status'), FA.statusLabel(sub.status)],
              ].concat(
                canSeeFinance && paySummary
                  ? [
                      [t('pay.price'), FA.formatMoney(paySummary.price)],
                      [t('pay.paidAmount'), FA.formatMoney(paySummary.paid)],
                      [t('pay.debt'), FA.formatMoney(paySummary.debt)],
                    ]
                  : [],
              ),
            )}
            ${
              canSeeFinance && paySummary
                ? `<p class="pay-inline-badge">${FA.paymentStatusBadgeHtml(
                    paySummary.status,
                    paySummary.debt,
                  )}</p>`
                : ''
            }
            ${
              canSeeFinance && sub.id
                ? `<p class="child-block__actions"><button type="button" class="btn btn--ghost entity-link" data-open="subscription" data-id="${escapeHtml(
                    sub.id,
                  )}">${escapeHtml(t('modal.child.sub'))}</button>${
                    canPay
                      ? `<button type="button" class="btn" id="child-pay-btn">${escapeHtml(
                          t('pay.accept'),
                        )}</button>`
                      : ''
                  }</p>`
                : ''
            }
          `;

        const attendanceBlock = `
          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.attendance'))}</h4>
            ${kvGrid([
              [t('modal.child.present'), String(attendance.present || 0)],
              [t('modal.child.late') || 'Late', String(attendance.late || 0)],
              [t('modal.child.absent'), String(attendance.absent || 0)],
              [t('modal.child.percent'), String(attendance.percent || 0) + '%'],
            ])}
            <p class="child-block__actions">
              <button type="button" class="btn btn--ghost" id="child-att-history-btn">${escapeHtml(
                t('modal.child.attHistory'),
              )}</button>
            </p>
          </section>
        `;

        const sessionsBlock = `
          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.sessions') || t('nav.trainings') || 'Тренировки')}</h4>
            ${kvGrid([
              [
                t('modal.child.nextSession') || t('owner.dash.upcoming'),
                nextSession
                  ? {
                      html: FA.ui.entityLink(
                        'session',
                        nextSession.id,
                        (nextSession.date || '') +
                          (nextSession.time ? ' ' + nextSession.time : ''),
                      ).html,
                    }
                  : t('modal.child.noNextSession') || '—',
              ],
              [t('modal.child.conducted') || t('modal.child.attended'), String(conductedCount)],
            ])}
            ${
              pastSessions.length
                ? FA.ui.dataTable(
                    [t('col.date'), t('col.time'), t('col.status'), t('col.topic')],
                    pastSessions.map(function (s) {
                      return [
                        FA.ui.entityLink('session', s.id, s.date),
                        s.time || '—',
                        { html: FA.sessionStatusBadgeHtml(s.status) },
                        s.topic || '—',
                      ];
                    }),
                  )
                : `<p class="muted">${escapeHtml(t('modal.child.sessionsEmpty') || t('common.noData'))}</p>`
            }
          </section>
        `;

        const appBlock = appRow
          ? `
          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.application') || t('nav.applications') || 'Заявка')}</h4>
            ${kvGrid([
              [
                t('col.source'),
                FA.sourceLabel ? FA.sourceLabel(appRow.source) : appRow.source || '—',
              ],
              [
                t('col.status'),
                FA.appStatusLabel ? FA.appStatusLabel(appRow.status) : appRow.status || '—',
              ],
              [
                t('col.desiredGroup'),
                appRow.desiredGroupId
                  ? appRow.desiredGroupName || FA.getGroupName(appRow.desiredGroupId)
                  : '—',
              ],
              [
                t('col.date'),
                FA.formatAppDate ? FA.formatAppDate(appRow.createdAt) : appRow.createdAt || '—',
              ],
            ])}
            <p class="child-block__actions">
              <button type="button" class="btn btn--ghost entity-link" data-open="application" data-id="${escapeHtml(
                appRow.id,
              )}">${escapeHtml(t('modal.app.open') || t('modal.child.application'))}</button>
            </p>
          </section>`
          : '';

        const body = `
        <div class="child-card">
          <div class="child-card__hero">
            <div class="child-card__photo" aria-hidden="true">
              ${
                child.photoUrl
                  ? `<img src="${escapeHtml(child.photoUrl)}" alt="">`
                  : `<span>${escapeHtml((child.name || '?').slice(0, 1))}</span>`
              }
            </div>
            <div class="child-card__identity">
              <h3>${escapeHtml(child.name)}</h3>
              <p>${escapeHtml(String(age))} ${escapeHtml(t('common.years'))} · ${escapeHtml(
                groupLabel || t('owner.children.noGroup'),
              )}</p>
              <p class="muted">${escapeHtml(
                FA.statusLabel ? FA.statusLabel(child.status || 'active') : child.status || '',
              )}</p>
            </div>
          </div>

          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.mainInfo') || t('owner.children.sectionChild'))}</h4>
            ${kvGrid(
              [
                [t('modal.child.age'), String(age)],
                [t('owner.children.birthDate'), child.birthDate || '—'],
                [
                  t('col.status'),
                  FA.statusLabel ? FA.statusLabel(child.status || 'active') : child.status || '—',
                ],
                [
                  t('owner.children.academy'),
                  FA.getAcademyName(child.academyId) || '—',
                ],
              ].concat(
                child.gender
                  ? [[t('owner.children.gender'), FA.t('gender.' + child.gender) || child.gender]]
                  : [],
              ),
            )}
          </section>

          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.parent'))}</h4>
            ${kvGrid([
              [t('modal.child.parent'), parentsHtml],
              [t('modal.child.parentPhone'), child.parentPhone || (parents[0] && parents[0].phone) || '—'],
            ])}
          </section>

          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.group'))}</h4>
            ${kvGrid([
              [
                t('modal.child.group'),
                child.groupId
                  ? entityDd('group', child.groupId, groupLabel, t('owner.children.noGroup'))
                  : t('owner.children.noGroup'),
              ],
              [
                t('modal.child.coach'),
                child.coachId
                  ? entityDd('coach', child.coachId, coachLabel, t('modal.child.coachNone'))
                  : t('modal.child.coachNone'),
              ],
              [
                t('modal.child.membership') || t('col.status'),
                child.groupId
                  ? FA.statusLabel
                    ? FA.statusLabel('active')
                    : 'active'
                  : t('owner.children.noGroup'),
              ],
            ])}
          </section>

          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.sub'))}</h4>
            ${subBlock}
          </section>

          ${
            canSeeFinance
              ? `<section class="child-block">
            <h4>${escapeHtml(t('pay.history'))}</h4>
            ${payHistoryHtml}
          </section>`
              : ''
          }

          ${attendanceBlock}
          ${sessionsBlock}
          ${appBlock}

          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.progress'))}</h4>
            <div class="score-block">
              ${scoreBar(t('col.technique'), progress.technique)}
              ${scoreBar(t('col.game'), progress.game)}
              ${scoreBar(t('col.phys'), progress.phys)}
              ${scoreBar(t('col.discipline'), progress.discipline)}
            </div>
            ${kvGrid([
              [t('modal.child.comment'), latestComment || '—'],
              [t('modal.child.coach'), latestCoach],
              [
                t('col.date'),
                FA.formatProgressDate ? FA.formatProgressDate(latestDate) : latestDate || '—',
              ],
            ])}
            ${
              progressRows.length
                ? `<p class="muted">${escapeHtml(t('modal.child.progressHistoryHint'))}</p>` +
                  FA.ui.dataTable(
                    [
                      t('col.date'),
                      t('col.technique'),
                      t('col.game'),
                      t('col.phys'),
                      t('col.discipline'),
                      t('col.comment'),
                    ],
                    progressRows.slice(0, 8).map(function (r) {
                      return [
                        FA.formatProgressDate ? FA.formatProgressDate(r.date) : r.date || '—',
                        r.technique != null ? String(r.technique) : '—',
                        r.game != null ? String(r.game) : '—',
                        r.phys != null || r.physical != null
                          ? String(r.phys != null ? r.phys : r.physical)
                          : '—',
                        r.discipline != null ? String(r.discipline) : '—',
                        r.comment || '—',
                      ];
                    }),
                  )
                : `<p class="muted">${escapeHtml(t('modal.child.progressEmpty'))}</p>`
            }
            <p class="child-block__actions">
              <button type="button" class="btn btn--ghost" id="child-prog-history-btn">${escapeHtml(
                t('modal.child.progHistory'),
              )}</button>
              ${
                canManageProgress
                  ? `<button type="button" class="btn" id="child-add-progress-btn">${escapeHtml(
                      t('modal.child.addProgressBtn'),
                    )}</button>`
                  : ''
              }
            </p>
          </section>

          <section class="child-block">
            <h4>${escapeHtml(t('modal.child.goals'))}</h4>
            ${
              progressGoals.length
                ? `<ul class="pay-history">${progressGoals
                    .map(function (g) {
                      return `<li class="pay-history__item"><strong>${escapeHtml(
                        g.title,
                      )}</strong> <span class="muted">${escapeHtml(g.status || '')}</span></li>`;
                    })
                    .join('')}</ul>`
                : `<p class="muted">—</p>`
            }
          </section>
        </div>
      `;

        const footer = `
        ${
          child.canArchive
            ? `<button type="button" class="btn btn--ghost" id="child-archive-btn">${escapeHtml(
                t('modal.child.archive'),
              )}</button>`
            : ''
        }
        ${
          child.canRestore
            ? `<button type="button" class="btn btn--ghost" id="child-restore-btn">${escapeHtml(
                t('modal.child.restore'),
              )}</button>`
            : ''
        }
        ${
          child.canDelete
            ? `<button type="button" class="btn btn--ghost" id="child-delete-btn">${escapeHtml(
                t('modal.child.delete'),
              )}</button>`
            : ''
        }
        ${
          canEdit && child.status !== 'archived'
            ? `<button type="button" class="btn btn--ghost" id="child-edit-btn">${escapeHtml(t('modal.child.edit'))}</button>`
            : ''
        }
        <button type="button" class="btn" data-modal-close="1">${escapeHtml(t('common.close'))}</button>
      `;

        FA.modals.open(t('modal.child.title'), body, {
          footerHtml: footer,
          onBind: function (host) {
            FA.bindEntityLinks(host);
            const editBtn = host.querySelector('#child-edit-btn');
            if (editBtn) {
              editBtn.addEventListener('click', function () {
                FA.modals.openEditChildForm(child.id);
              });
            }
            const archiveBtn = host.querySelector('#child-archive-btn');
            if (archiveBtn && FA.childrenApi && FA.childrenApi.archive) {
              archiveBtn.addEventListener('click', function () {
                if (!window.confirm(t('modal.child.archiveConfirm'))) return;
                archiveBtn.disabled = true;
                FA.childrenApi
                  .archive(child.id)
                  .then(function (updated) {
                    FA._livePeopleKey = null;
                    FA.modals.toast(t('modal.child.archivedToast'));
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    FA.modals.openChild((updated && updated.id) || child.id);
                  })
                  .catch(function (err) {
                    archiveBtn.disabled = false;
                    FA.modals.toast((err && err.message) || t('api.error'));
                  });
              });
            }
            const restoreBtn = host.querySelector('#child-restore-btn');
            if (restoreBtn && FA.childrenApi && FA.childrenApi.restore) {
              restoreBtn.addEventListener('click', function () {
                if (!window.confirm(t('modal.child.restoreConfirm'))) return;
                restoreBtn.disabled = true;
                FA.childrenApi
                  .restore(child.id)
                  .then(function (updated) {
                    FA._livePeopleKey = null;
                    FA.modals.toast(t('modal.child.restoredToast'));
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    FA.modals.openChild((updated && updated.id) || child.id);
                  })
                  .catch(function (err) {
                    restoreBtn.disabled = false;
                    FA.modals.toast((err && err.message) || t('api.error'));
                  });
              });
            }
            const deleteBtn = host.querySelector('#child-delete-btn');
            if (deleteBtn && FA.childrenApi && FA.childrenApi.remove) {
              deleteBtn.addEventListener('click', function () {
                if (!window.confirm(t('modal.child.deleteConfirm'))) return;
                deleteBtn.disabled = true;
                FA.childrenApi
                  .remove(child.id)
                  .then(function () {
                    FA._livePeopleKey = null;
                    FA.modals.toast(t('modal.child.deletedToast'));
                    FA.modals.close();
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                  })
                  .catch(function (err) {
                    deleteBtn.disabled = false;
                    var code = err && err.code;
                    if (code === 'CHILD_HAS_HISTORY') {
                      FA.modals.toast(t('modal.child.deleteBlocked'));
                    } else {
                      FA.modals.toast((err && err.message) || t('api.error'));
                    }
                  });
              });
            }
            const histBtn = host.querySelector('#child-prog-history-btn');
            if (histBtn) {
              histBtn.addEventListener('click', function () {
                FA.modals.openProgressHistory(child.id);
              });
            }
            const attBtn = host.querySelector('#child-att-history-btn');
            if (attBtn) {
              attBtn.addEventListener('click', function () {
                FA.modals.openAttendanceHistory(child.id);
              });
            }
            const addProgBtn = host.querySelector('#child-add-progress-btn');
            if (addProgBtn) {
              addProgBtn.addEventListener('click', function () {
                FA.modals.openProgressForm(child.id);
              });
            }
            const payBtn = host.querySelector('#child-pay-btn');
            if (payBtn && sub) {
              payBtn.addEventListener('click', function () {
                if (FA.modals.openAcceptPayment) FA.modals.openAcceptPayment(sub.id);
              });
            }
          },
        });
      };

      const loadChildCardData = function (kid) {
        if (!kid) {
          renderCard(kid);
          return;
        }
        const orgId = kid.organizationId || null;
        const tasks = [];
        const soft = function (p) {
          return Promise.resolve(p).catch(function (err) {
            if (err && err.status === 401) throw err;
            return null;
          });
        };

        if (FA.progressApi && FA.progressApi.listForChild) {
          tasks.push(soft(FA.progressApi.listForChild(kid.id)));
        }
        if (viewer && viewer.role !== 'coach' && FA.subscriptionsApi && FA.subscriptionsApi.list) {
          var subQ = { childId: kid.id, limit: 20 };
          if (orgId) subQ.organizationId = orgId;
          tasks.push(soft(FA.subscriptionsApi.list(subQ)));
        }
        if (viewer && viewer.role !== 'coach' && FA.paymentsApi && FA.paymentsApi.list) {
          var payQ = { childId: kid.id, limit: 50 };
          if (orgId) payQ.organizationId = orgId;
          tasks.push(soft(FA.paymentsApi.list(payQ)));
        }
        if (FA.applicationsApi && FA.applicationsApi.list) {
          var appQ = { limit: 100 };
          if (orgId) appQ.organizationId = orgId;
          tasks.push(soft(FA.applicationsApi.list(appQ)));
        }
        if (kid.groupId && FA.sessionsApi && FA.sessionsApi.list) {
          var sessQ = { groupId: kid.groupId, limit: 50 };
          if (orgId) sessQ.organizationId = orgId;
          tasks.push(
            soft(
              FA.sessionsApi.list(sessQ).then(function () {
                var sessions = FA.getSessionsForChild ? FA.getSessionsForChild(kid.id) : [];
                var ids = sessions
                  .slice(0, 30)
                  .map(function (s) {
                    return s.id;
                  })
                  .filter(Boolean);
                if (ids.length && FA.attendanceApi && FA.attendanceApi.loadForSessions) {
                  return FA.attendanceApi.loadForSessions(ids);
                }
                return null;
              }),
            ),
          );
        }

        if (!tasks.length) {
          renderCard(kid);
          return;
        }
        Promise.all(tasks)
          .then(function () {
            renderCard(FA.getChildById(kid.id) || kid);
          })
          .catch(function (err) {
            if (err && err.status === 403) {
              FA.modals.toast(t('denied.noAccess'));
              return;
            }
            renderCard(FA.getChildById(kid.id) || kid);
          });
      };

      const cached = FA.getChildById(childId);
      if (cached && cached._source === 'api') {
        loadChildCardData(cached);
        if (FA.childrenApi && FA.childrenApi.get) {
          FA.childrenApi
            .get(childId)
            .then(function (fresh) {
              loadChildCardData(fresh || FA.getChildById(childId) || cached);
            })
            .catch(function () {});
        }
        return;
      }

      if (FA.childrenApi && FA.childrenApi.get) {
        FA.modals.toast(t('api.loading'));
        FA.childrenApi
          .get(childId)
          .then(loadChildCardData)
          .catch(function (err) {
            if (err && err.status === 404) FA.modals.toast(t('api.notFound'));
            else if (err && err.status === 403) FA.modals.toast(t('denied.noAccess'));
            else FA.modals.toast(t(err && err.errorKey ? err.errorKey : 'api.error'));
          });
        return;
      }

      renderCard(cached);
    },

    openEditChildForm(childId) {
      const t = FA.t;
      const cached = FA.getChildById(childId);
      if (!cached && !(FA.childrenApi && FA.childrenApi.get)) {
        this.toast(t('api.notFound'));
        return;
      }

      const body = `
        <form class="expense-form" id="edit-child-form">
          <p class="muted" id="edit-child-loading">${escapeHtml(t('api.loading'))}</p>
          <div class="form-grid-2">
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.firstName'))}</span>
              <input name="firstName" type="text" required value="" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.lastName'))}</span>
              <input name="lastName" type="text" required value="" />
            </label>
          </div>
          <div class="form-grid-2">
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.birthDate'))}</span>
              <input name="birthDate" type="date" value="" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.gender'))}</span>
              <select name="gender">
                <option value="">${escapeHtml(t('common.select'))}</option>
                <option value="male">${escapeHtml(t('gender.male'))}</option>
                <option value="female">${escapeHtml(t('gender.female'))}</option>
              </select>
            </label>
          </div>
          <label class="form-field">
            <span>${escapeHtml(t('col.status'))}</span>
            <select name="status">
              <option value="active">active</option>
              <option value="inactive">inactive</option>
              <option value="archived">archived</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.children.group'))}</span>
            <select name="groupId" id="edit-child-group">
              <option value="">${escapeHtml(t('owner.children.noGroup') || t('common.select'))}</option>
            </select>
          </label>
          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.children.sectionParent'))}</legend>
            <div class="radio-row">
              <label class="check-row">
                <input type="radio" name="parentMode" value="keep" checked />
                <span>${escapeHtml(t('owner.children.parentKeep') || 'Не менять')}</span>
              </label>
              <label class="check-row">
                <input type="radio" name="parentMode" value="existing" />
                <span>${escapeHtml(t('owner.children.parentExisting'))}</span>
              </label>
              <label class="check-row">
                <input type="radio" name="parentMode" value="new" />
                <span>${escapeHtml(t('owner.children.parentNew'))}</span>
              </label>
            </div>
            <div id="edit-child-parent-existing" hidden>
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.parentSelect'))}</span>
                <select name="parentId" id="edit-child-parent-id">
                  <option value="">${escapeHtml(t('common.select'))}</option>
                </select>
              </label>
            </div>
            <div id="edit-child-parent-new" hidden>
              <div class="form-grid-2">
                <label class="form-field">
                  <span>${escapeHtml(t('owner.children.parentName'))}</span>
                  <input name="parentName" type="text" />
                </label>
                <label class="form-field">
                  <span>${escapeHtml(t('owner.children.parentPhone'))}</span>
                  <input name="parentPhone" type="text" />
                </label>
              </div>
            </div>
          </fieldset>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="edit-child-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;
      this.open(t('modal.child.edit'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#edit-child-form');
          if (!form) return;
          const loading = host.querySelector('#edit-child-loading');
          const groupSelect = host.querySelector('#edit-child-group');
          const parentSelect = host.querySelector('#edit-child-parent-id');
          const existingBlock = host.querySelector('#edit-child-parent-existing');
          const newBlock = host.querySelector('#edit-child-parent-new');
          let currentGroupId = (cached && cached.groupId) || null;
          let formReady = Promise.resolve();

          function syncParentMode() {
            const mode = (form.querySelector('input[name="parentMode"]:checked') || {}).value || 'keep';
            if (existingBlock) existingBlock.hidden = mode !== 'existing';
            if (newBlock) newBlock.hidden = mode !== 'new';
          }
          form.querySelectorAll('input[name="parentMode"]').forEach(function (radio) {
            radio.addEventListener('change', syncParentMode);
          });
          syncParentMode();

          function fillFields(child) {
            if (!child) return;
            const setVal = function (name, value) {
              const el = form.querySelector('[name="' + name + '"]');
              if (el) el.value = value == null ? '' : String(value);
            };
            setVal('firstName', child.firstName || '');
            setVal('lastName', child.lastName || '');
            setVal('birthDate', child.birthDate || '');
            setVal('gender', child.gender || '');
            setVal('status', child.status || 'active');
            currentGroupId = child.groupId || null;
          }

          function fillGroupOptions(groups, selectedId) {
            if (!groupSelect) return;
            const noneLabel = t('owner.children.noGroup') || t('common.select');
            const byId = {};
            const active = (groups || []).filter(function (g) {
              byId[g.id] = g;
              return !g.status || g.status === 'active';
            });
            // Keep current group visible even if archived/inactive.
            if (selectedId && !byId[selectedId]) {
              const live = FA.getGroupById ? FA.getGroupById(selectedId) : null;
              if (live) active.unshift(live);
            }
            groupSelect.innerHTML =
              `<option value="">${escapeHtml(noneLabel)}</option>` +
              active
                .map(function (g) {
                  const sel = g.id === selectedId ? ' selected' : '';
                  return `<option value="${escapeHtml(g.id)}"${sel}>${escapeHtml(g.name)}</option>`;
                })
                .join('');
            groupSelect.value = selectedId || '';
          }

          formReady = (
            FA.childrenApi && FA.childrenApi.get
              ? FA.childrenApi.get(childId).catch(function () {
                  return FA.getChildById(childId) || cached;
                })
              : Promise.resolve(FA.getChildById(childId) || cached)
          ).then(function (child) {
            if (!child) throw new Error('not_found');
            fillFields(child);
            const orgId =
              child.organizationId ||
              (FA.toOrganizationId && child.academyId
                ? FA.toOrganizationId(child.academyId)
                : null);
            const currentParentId =
              child.parentId ||
              (child.parents && child.parents[0] && child.parents[0].id) ||
              '';

            return Promise.all([
              FA.groupsApi && FA.groupsApi.list
                ? FA.groupsApi.list({ organizationId: orgId, limit: 100 })
                : Promise.resolve({ items: [] }),
              FA.parentsApi && FA.parentsApi.list
                ? FA.parentsApi.list({ organizationId: orgId, limit: 100 })
                : Promise.resolve({ items: [] }),
            ]).then(function (results) {
              // Re-read after parents list: sparse parent children must not wipe groupId.
              const fresh = FA.getChildById(childId) || child;
              currentGroupId = fresh.groupId || child.groupId || null;
              fillGroupOptions((results[0] && results[0].items) || [], currentGroupId);
              const parents = (results[1] && results[1].items) || [];
              if (parentSelect) {
                parentSelect.innerHTML =
                  `<option value="">${escapeHtml(t('common.select'))}</option>` +
                  parents
                    .map(function (p) {
                      const sel = p.id === currentParentId ? ' selected' : '';
                      return `<option value="${escapeHtml(p.id)}"${sel}>${escapeHtml(
                        (p.name || '') + (p.phone ? ' · ' + p.phone : ''),
                      )}</option>`;
                    })
                    .join('');
              }
              if (loading) loading.hidden = true;
              return { child: fresh, currentGroupId: currentGroupId };
            });
          });

          formReady.catch(function () {
            if (loading) loading.textContent = t('api.error');
            FA.modals.toast(t('api.error'));
          });

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            formReady
              .then(function () {
                const fd = new FormData(form);
                const parentMode = String(fd.get('parentMode') || 'keep');
                const groupRaw = String(fd.get('groupId') || '').trim();
                const payload = {
                  firstName: String(fd.get('firstName') || '').trim(),
                  lastName: String(fd.get('lastName') || '').trim(),
                  birthDate: String(fd.get('birthDate') || '').trim() || null,
                  gender: String(fd.get('gender') || '').trim() || null,
                  status: String(fd.get('status') || 'active'),
                  groupId: groupRaw || null,
                };
                if (parentMode === 'existing') {
                  payload.parentMode = 'existing';
                  payload.parentId = String(fd.get('parentId') || '').trim() || null;
                  if (!payload.parentId) {
                    FA.modals.toast(t('owner.children.parentRequired'));
                    return;
                  }
                } else if (parentMode === 'new') {
                  payload.parentMode = 'new';
                  payload.parentName = String(fd.get('parentName') || '').trim();
                  payload.parentPhone = String(fd.get('parentPhone') || '').trim() || null;
                  if (!payload.parentName) {
                    FA.modals.toast(t('owner.children.parentRequired'));
                    return;
                  }
                }
                const nextGroupId = payload.groupId || null;
                const prevGroupId = currentGroupId || null;
                if (nextGroupId && prevGroupId && nextGroupId !== prevGroupId) {
                  const other = FA.getGroupById ? FA.getGroupById(prevGroupId) : null;
                  const msg = String(t('modal.group.moveConfirm') || '').replace(
                    '{group}',
                    (other && other.name) || prevGroupId,
                  );
                  if (!window.confirm(msg)) return;
                }
                return FA.childrenApi.update(childId, payload).then(function (updated) {
                  FA._livePeopleKey = null;
                  FA.modals.close();
                  FA.modals.toast(t('owner.children.saved'));
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                  FA.modals.openChild(updated.id);
                });
              })
              .catch(function (err) {
                FA.modals.toast(t((err && err.errorKey) || 'api.error'));
              });
          });
        },
      });
    },

    openAttendanceHistory(childId) {
      const t = FA.t;
      const child = FA.getChildById(childId);
      const rows = FA.getChildAttendanceStats(childId).rows;
      const body = `
        <p class="muted">${escapeHtml(child ? child.name : childId)}</p>
        ${
          rows.length
            ? FA.ui.dataTable(
                [t('col.date'), t('col.group'), t('col.coach'), t('col.status')],
                rows.map(function (r) {
                  return [
                    r.date || '—',
                    r.groupName || '—',
                    r.coachName || '—',
                    FA.ui.attendanceLabel(r.status),
                  ];
                }),
              )
            : `<p class="muted">${escapeHtml(t('common.noData'))}</p>`
        }
      `;
      this.open(t('modal.attHistory.title'), body);
    },

    openProgressHistory(childId) {
      const t = FA.t;
      const child = FA.getChildById(childId);
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const liveRows = FA.getLiveProgressForChild ? FA.getLiveProgressForChild(childId) : [];
      const rows = liveRows && liveRows.length ? liveRows : apiSession ? [] : FA.mockData.progressHistory.filter((p) => p.childId === childId);
      const body = `
        <p class="muted">${escapeHtml(child ? child.name : childId)}</p>
        ${
          rows.length
            ? FA.ui.dataTable(
                [
                  t('col.date'),
                  t('col.technique'),
                  t('col.game'),
                  t('col.phys'),
                  t('col.discipline'),
                  t('col.comment'),
                ],
                rows.map(function (r) {
                  return [
                    FA.formatProgressDate ? FA.formatProgressDate(r.date) : r.date || '—',
                    String(r.technique != null ? r.technique : '—'),
                    String(r.game != null ? r.game : '—'),
                    String(r.phys != null ? r.phys : r.physical != null ? r.physical : '—'),
                    String(r.discipline != null ? r.discipline : '—'),
                    r.comment || '—',
                  ];
                }),
              )
            : `<p class="muted">${escapeHtml(t('modal.child.progressEmpty'))}</p>`
        }
      `;
      this.open(t('modal.progHistory.title'), body);
    },

    openProgressForm(childId) {
      const t = FA.t;
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const viewer = session && session.user;
      if (!viewer || viewer.role === 'parent') {
        this.toast(t('denied.noAccess'));
        return;
      }

      const fixedChild = childId ? FA.getChildById(childId) : null;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const children =
        FA.liveStore && Array.isArray(FA.liveStore.childrenList) && FA.liveStore.childrenList.length
          ? FA.liveStore.childrenList.slice()
          : apiSession
            ? []
            : (FA.mockData.children || []).slice();

      const today = formTodayIso(apiSession);

      const skillOptions = (FA.PROGRESS_SKILLS || ['technique', 'game', 'phys', 'discipline'])
        .map(function (code) {
          return `<option value="${escapeHtml(code)}">${escapeHtml(FA.skillLabel(code))}</option>`;
        })
        .join('');

      const childField = fixedChild
        ? `<label class="form-field">
            <span>${escapeHtml(t('col.child'))}</span>
            <input type="text" value="${escapeHtml(fixedChild.name || '')}" disabled />
            <input type="hidden" name="childId" value="${escapeHtml(fixedChild.id)}" />
          </label>`
        : `<label class="form-field">
            <span>${escapeHtml(t('col.child'))}</span>
            <select name="childId" required>
              <option value="">${escapeHtml(t('common.select'))}</option>
              ${children
                .map(function (c) {
                  return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name || c.id)}</option>`;
                })
                .join('')}
            </select>
          </label>`;

      const body = `
        <form class="expense-form" id="progress-form">
          ${childField}
          <label class="form-field">
            <span>${escapeHtml(t('col.skill'))}</span>
            <select name="skill" required>
              <option value="">${escapeHtml(t('common.select'))}</option>
              ${skillOptions}
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.score'))}</span>
            <input name="score" type="number" min="0" max="10" step="1" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.comment'))}</span>
            <textarea name="comment" rows="3" placeholder="${escapeHtml(
              t('modal.progress.commentPlaceholder'),
            )}"></textarea>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.date'))}</span>
            <input name="date" type="date" value="${escapeHtml(today)}" disabled />
          </label>
          <p class="muted" id="progress-form-error" hidden></p>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(
          t('common.cancel'),
        )}</button>
        <button type="submit" form="progress-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;

      this.open(t('modal.progress.newTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#progress-form');
          const errEl = host.querySelector('#progress-form-error');
          if (!form) return;

          function showError(msg) {
            if (!errEl) {
              FA.modals.toast(msg);
              return;
            }
            errEl.hidden = false;
            errEl.textContent = msg;
          }

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (errEl) {
              errEl.hidden = true;
              errEl.textContent = '';
            }
            const fd = new FormData(form);
            const selectedChildId = String(fd.get('childId') || '').trim();
            const skill = String(fd.get('skill') || '').trim();
            const scoreRaw = String(fd.get('score') || '').trim();
            const comment = String(fd.get('comment') || '').trim();

            if (!selectedChildId) {
              showError(t('modal.progress.childRequired'));
              return;
            }
            if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(selectedChildId)) {
              showError(t('modal.progress.childInvalid'));
              return;
            }
            if (!skill) {
              showError(t('modal.progress.skillRequired'));
              return;
            }
            const field = FA.progressSkillToField ? FA.progressSkillToField(skill) : null;
            if (!field) {
              showError(t('modal.progress.skillRequired'));
              return;
            }
            if (!scoreRaw) {
              showError(t('modal.progress.scoreRequired'));
              return;
            }
            const score = Number(scoreRaw);
            if (!Number.isFinite(score) || score < 0 || score > 10 || Math.floor(score) !== score) {
              showError(t('modal.progress.scoreRange'));
              return;
            }

            // Backend ProgressRecord: technique|game|physical|discipline + comment
            const payload = { comment: comment || null };
            payload[field] = score;

            if (!FA.progressApi || !FA.progressApi.createForChild) {
              showError(t('api.error'));
              return;
            }

            const submitBtn = host.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            FA.progressApi
              .createForChild(selectedChildId, payload)
              .then(function () {
                FA.modals.toast(t('modal.child.progressSaved'));
                FA._livePeopleKey = null;
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
                FA.modals.openChild(selectedChildId);
              })
              .catch(function (err) {
                if (submitBtn) submitBtn.disabled = false;
                if (err && err.status === 403) {
                  showError(t('denied.noAccess'));
                  return;
                }
                showError(
                  FA.formatProgressValidationError
                    ? FA.formatProgressValidationError(err)
                    : t((err && err.errorKey) || 'api.error'),
                );
              });
          });
        },
      });
    },

    openGroup(groupId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const cached = FA.getGroupById(groupId);

      const childDisplayName = function (c) {
        if (!c) return '—';
        if (c.name) return c.name;
        return ((c.firstName || '') + ' ' + (c.lastName || '')).trim() || c.id || '—';
      };

      const enrichKid = function (c) {
        const id = c && c.id;
        const live =
          id && FA.liveStore && FA.liveStore.childrenById
            ? FA.liveStore.childrenById[id]
            : null;
        const merged = Object.assign({}, c || {}, live || {});
        let subLabel = merged.subscriptionName || '—';
        if (
          FA.liveStore &&
          Array.isArray(FA.liveStore.subscriptionsList) &&
          FA.liveStore.lastSubscriptionsQuery != null
        ) {
          const sub = FA.liveStore.subscriptionsList.find(function (s) {
            return s && s.childId === id && (s.status || 'active') === 'active';
          });
          if (sub) subLabel = sub.name || subLabel;
        }
        return {
          id: id,
          name: childDisplayName(merged),
          age:
            merged.age != null
              ? merged.age
              : FA.ageFromBirthDate
                ? FA.ageFromBirthDate(merged.birthDate)
                : '—',
          parentName: merged.parentName || '—',
          subscriptionName: subLabel,
          status: merged.status || 'active',
        };
      };

      const renderCard = function (group, schedules) {
        if (!group) {
          FA.modals.toast(t('modal.group.missing'));
          return;
        }
        const kidsFromMembers =
          Array.isArray(group.members) && group.members.length
            ? group.members
                .map(function (m) {
                  if (!m) return null;
                  if (m.child) return m.child;
                  if (m.childId && FA.liveStore && FA.liveStore.childrenById) {
                    return FA.liveStore.childrenById[m.childId] || { id: m.childId };
                  }
                  return m.childId ? { id: m.childId } : null;
                })
                .filter(Boolean)
            : null;
        let kids = kidsFromMembers;
        if (!kids) {
          if (FA.liveStore && Array.isArray(FA.liveStore.childrenList)) {
            kids = FA.liveStore.childrenList.filter(function (c) {
              return c.groupId === groupId;
            });
          } else if (!apiSession) {
            kids = (FA.mockData.children || []).filter(function (c) {
              return c.groupId === groupId;
            });
          } else {
            kids = [];
          }
        }
        kids = kids.map(enrichKid);
        const count =
          group.memberCount != null
            ? group.memberCount
            : FA.getGroupChildrenCount
              ? FA.getGroupChildrenCount(groupId)
              : kids.length;
        group.childrenCount = count;
        const session =
          (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
          (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession()) ||
          null;
        const user = session && session.user;
        const academyId = (user && FA.getSelectedAcademyId(user)) || group.academyId;
        const canManageSchedule =
          user &&
          (FA.can(user, 'schedule_edit', academyId) ||
            FA.can(user, 'schedule_manage', academyId));
        const canManageGroup = user && FA.canManageGroups && FA.canManageGroups(user, academyId);
        const coachLabel = group.coachName || FA.getCoachName(group.coachId);

        const scheduleRows = (schedules || [])
          .filter(function (s) {
            return s && (s.status || 'active') !== 'inactive';
          })
          .map(function (s) {
            const dayLabel = FA.dayOfWeekLabel
              ? FA.dayOfWeekLabel(s.dayOfWeek)
              : String(s.dayOfWeek);
            const time =
              (s.startTime || '') + (s.endTime ? '–' + s.endTime : '');
            return [
              dayLabel,
              time || '—',
              s.field || s.place || '—',
              s.coachName || FA.getCoachName(s.coachId) || '—',
              s.status || 'active',
            ];
          });

        // Demo-only weekPlan fallback when not API-login.
        const weekPlan =
          !apiSession && Array.isArray(group.weekPlan) ? group.weekPlan : [];
        const weekRows = weekPlan.map(function (slot) {
          return [
            FA.ui.weekdayLabel(slot.day),
            slot.time,
            slot.place || group.place || '—',
            FA.getCoachName(slot.coachId || group.coachId),
            FA.ui.sessionTypeBadge(slot.type),
          ];
        });

        const scheduleSection = apiSession
          ? scheduleRows.length
            ? FA.ui.dataTable(
                [
                  t('col.day'),
                  t('col.time'),
                  t('col.place'),
                  t('col.coach'),
                  t('col.status'),
                ],
                scheduleRows,
              )
            : `<p class="muted">${escapeHtml(t('modal.group.scheduleEmpty'))}</p>`
          : weekRows.length
            ? FA.ui.dataTable(
                [t('col.day'), t('col.time'), t('col.place'), t('col.coach'), t('col.format')],
                weekRows,
              )
            : `<p class="muted">${escapeHtml(group.schedule || t('modal.group.scheduleEmpty'))}</p>`;

        const kidsEmpty = `<p class="muted">${escapeHtml(t('modal.group.kidsEmpty'))}</p>`;
        const kidsTable = kids.length
          ? FA.ui.dataTable(
              canManageGroup
                ? [
                    t('col.name'),
                    t('col.age'),
                    t('col.parent'),
                    t('col.subscription') || t('nav.subscriptions'),
                    t('col.status'),
                    t('col.actions') || '',
                  ]
                : [
                    t('col.name'),
                    t('col.age'),
                    t('col.parent'),
                    t('col.subscription') || t('nav.subscriptions'),
                    t('col.status'),
                  ],
              kids.map(function (c) {
                const row = [
                  FA.ui.entityLink('child', c.id, c.name),
                  String(c.age != null ? c.age : '—'),
                  c.parentName || '—',
                  c.subscriptionName || '—',
                  c.status || 'active',
                ];
                if (canManageGroup) {
                  row.push({
                    html:
                      `<button type="button" class="btn btn--ghost btn--small" data-group-remove-child="${escapeHtml(
                        c.id,
                      )}">${escapeHtml(t('modal.group.removeChild'))}</button>`,
                  });
                }
                return row;
              }),
            )
          : kidsEmpty;

        const body = `
        ${kvGrid([
          [t('modal.group.name'), group.name],
          [t('modal.group.age'), group.ageRange || group.ageCategory || '—'],
          [t('modal.group.status'), group.status || 'active'],
          [t('modal.group.coach'), coachLabel || '—'],
          [t('modal.group.count'), String(count)],
          [t('modal.group.sessionsWeek'), String(group.sessionsPerWeek != null ? group.sessionsPerWeek : '—')],
        ])}
        <section class="child-block">
          <h4>${escapeHtml(t('modal.group.weekPlan'))}</h4>
          ${scheduleSection}
          ${
            canManageGroup || canManageSchedule
              ? `<div class="app-actions">
                  ${
                    canManageGroup
                      ? `<button type="button" class="btn" id="edit-group-btn">${escapeHtml(
                          t('modal.group.edit'),
                        )}</button>`
                      : ''
                  }
                  ${
                    canManageGroup && (group.status || 'active') !== 'archived'
                      ? `<button type="button" class="btn btn--ghost" id="archive-group-btn">${escapeHtml(
                          t('modal.group.archive'),
                        )}</button>`
                      : ''
                  }
                  ${
                    canManageSchedule
                      ? `<button type="button" class="btn btn--ghost" id="edit-group-schedule-btn">${escapeHtml(
                          t('modal.group.editSchedule'),
                        )}</button>`
                      : ''
                  }
                </div>`
              : ''
          }
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('modal.group.kids'))}</h4>
          ${
            canManageGroup
              ? `<div class="app-actions" style="margin-bottom:0.75rem">
                  <button type="button" class="btn" id="group-add-child-btn">${escapeHtml(
                    t('modal.group.addChild'),
                  )}</button>
                </div>`
              : ''
          }
          ${kidsTable}
        </section>
      `;
        FA.modals.open(t('modal.group.title'), body, {
          onBind: function (host) {
            FA.bindEntityLinks(host);
            const editBtn = host.querySelector('#edit-group-btn');
            if (editBtn) {
              editBtn.addEventListener('click', function () {
                FA.modals.openGroupForm(user, groupId);
              });
            }
            const archiveBtn = host.querySelector('#archive-group-btn');
            if (archiveBtn) {
              archiveBtn.addEventListener('click', function () {
                if (!window.confirm(t('modal.group.archiveConfirm'))) return;
                if (!FA.groupsApi || !FA.groupsApi.archive) {
                  FA.modals.toast(t('api.error'));
                  return;
                }
                archiveBtn.disabled = true;
                FA.groupsApi
                  .archive(groupId)
                  .then(function () {
                    FA._livePeopleKey = null;
                    FA.modals.toast(t('modal.group.archived'));
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    FA.modals.openGroup(groupId);
                  })
                  .catch(function (err) {
                    archiveBtn.disabled = false;
                    FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                  });
              });
            }
            const scheduleBtn = host.querySelector('#edit-group-schedule-btn');
            if (scheduleBtn) {
              scheduleBtn.addEventListener('click', function () {
                FA.modals.openGroupSettingsForm(groupId);
              });
            }
            const addChildBtn = host.querySelector('#group-add-child-btn');
            if (addChildBtn) {
              addChildBtn.addEventListener('click', function () {
                FA.modals.openAddGroupMemberForm(groupId);
              });
            }
            host.querySelectorAll('[data-group-remove-child]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                const childId = btn.getAttribute('data-group-remove-child');
                if (!childId) return;
                if (!window.confirm(t('modal.group.removeChildConfirm'))) return;
                if (!FA.groupsApi || !FA.groupsApi.removeMember) {
                  FA.modals.toast(t('api.error'));
                  return;
                }
                btn.disabled = true;
                FA.groupsApi
                  .removeMember(groupId, childId)
                  .then(function () {
                    FA._livePeopleKey = null;
                    FA.modals.toast(t('modal.group.memberRemoved'));
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    FA.modals.openGroup(groupId);
                  })
                  .catch(function (err) {
                    btn.disabled = false;
                    FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                  });
              });
            });
          },
        });
      };

      function loadAndRender(group) {
        if (!apiSession || !FA.schedulesApi || !FA.schedulesApi.list) {
          renderCard(group, []);
          return;
        }
        FA.schedulesApi
          .list({
            groupId: groupId,
            organizationId: group.organizationId || undefined,
            limit: 100,
          })
          .then(function (res) {
            renderCard(group, (res && res.items) || []);
          })
          .catch(function () {
            renderCard(group, []);
          });
      }

      if (cached && cached._source === 'api' && Array.isArray(cached.members)) {
        loadAndRender(cached);
        if (FA.groupsApi && FA.groupsApi.get) {
          FA.groupsApi.get(groupId).then(loadAndRender).catch(function () {});
        }
      } else if (FA.groupsApi && FA.groupsApi.get) {
        if (cached) loadAndRender(cached);
        FA.groupsApi
          .get(groupId)
          .then(loadAndRender)
          .catch(function () {
            if (!cached) FA.modals.toast(t('modal.group.missing'));
          });
      } else if (cached) {
        renderCard(cached, []);
      } else {
        this.toast(t('modal.group.missing'));
      }
    },

    openAddGroupMemberForm(groupId) {
      const t = FA.t;
      const group = FA.getGroupById(groupId);
      if (!group) {
        this.toast(t('modal.group.missing'));
        return;
      }
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) || null;
      const user = session && session.user;
      const academyId = (user && FA.getSelectedAcademyId(user)) || group.academyId;
      if (!user || !(FA.canManageGroups && FA.canManageGroups(user, academyId))) {
        this.toast(t('denied.noAccess'));
        return;
      }
      const orgId =
        group.organizationId ||
        (FA.toOrganizationId && academyId ? FA.toOrganizationId(academyId) : null);
      const memberIds = {};
      (group.members || []).forEach(function (m) {
        if (m && m.childId) memberIds[m.childId] = true;
        if (m && m.child && m.child.id) memberIds[m.child.id] = true;
      });

      const body = `
        <form class="expense-form" id="group-add-member-form">
          <p class="muted" id="group-add-member-loading">${escapeHtml(t('api.loading'))}</p>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.selectChild'))}</span>
            <select name="childId" id="group-add-member-select" required>
              <option value="">${escapeHtml(t('common.select'))}</option>
            </select>
          </label>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="group-add-member-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;
      this.open(t('modal.group.addChildTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#group-add-member-form');
          const select = host.querySelector('#group-add-member-select');
          const loading = host.querySelector('#group-add-member-loading');
          if (!form || !select) return;

          const loadKids =
            FA.childrenApi && FA.childrenApi.list
              ? FA.childrenApi.list({ organizationId: orgId, limit: 100 })
              : Promise.resolve({ items: [] });

          loadKids
            .then(function (res) {
              const items = (res && res.items) || [];
              const available = items.filter(function (c) {
                return c && c.id && !memberIds[c.id];
              });
              if (!available.length) {
                select.innerHTML = `<option value="">${escapeHtml(
                  t('modal.group.noChildrenAvailable'),
                )}</option>`;
                select.disabled = true;
              } else {
                select.innerHTML =
                  `<option value="">${escapeHtml(t('common.select'))}</option>` +
                  available
                    .map(function (c) {
                      const label =
                        (c.name ||
                          ((c.firstName || '') + ' ' + (c.lastName || '')).trim() ||
                          c.id) +
                        (c.groupName ? ' · ' + c.groupName : '');
                      return `<option value="${escapeHtml(c.id)}" data-group-id="${escapeHtml(
                        c.groupId || '',
                      )}" data-group-name="${escapeHtml(c.groupName || '')}">${escapeHtml(
                        label,
                      )}</option>`;
                    })
                    .join('');
              }
              if (loading) loading.hidden = true;
            })
            .catch(function () {
              if (loading) loading.textContent = t('api.error');
            });

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const childId = String((new FormData(form)).get('childId') || '').trim();
            if (!childId) {
              FA.modals.toast(t('modal.group.selectChild'));
              return;
            }
            const opt = select.options[select.selectedIndex];
            const otherGroupId = opt && opt.getAttribute('data-group-id');
            const otherGroupName = opt && opt.getAttribute('data-group-name');
            if (otherGroupId && otherGroupId !== groupId) {
              const msg = String(t('modal.group.moveConfirm') || '').replace(
                '{group}',
                otherGroupName || otherGroupId,
              );
              if (!window.confirm(msg)) return;
            }
            if (!FA.groupsApi || !FA.groupsApi.addMember) {
              FA.modals.toast(t('api.error'));
              return;
            }
            const submitBtn = host.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;
            FA.groupsApi
              .addMember(groupId, childId)
              .then(function () {
                // Refresh previous group card counts if child moved.
                if (otherGroupId && otherGroupId !== groupId && FA.groupsApi.get) {
                  return FA.groupsApi.get(otherGroupId).then(function () {
                    return null;
                  });
                }
                return null;
              })
              .then(function () {
                FA._livePeopleKey = null;
                FA.modals.toast(t('modal.group.memberAdded'));
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
                FA.modals.openGroup(groupId);
              })
              .catch(function (err) {
                if (submitBtn) submitBtn.disabled = false;
                if (err && (err.status === 409 || err.code === 'CONFLICT')) {
                  FA.modals.toast(t('modal.group.alreadyMember'));
                  return;
                }
                FA.modals.toast(t((err && err.errorKey) || 'api.error'));
              });
          });
        },
      });
    },

    openGroupForm(actor, groupId) {
      const t = FA.t;
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) || null;
      const user = actor || (session && session.user);
      const selectedAcademyId = (user && FA.getSelectedAcademyId(user)) || '';
      if (!user || !FA.canManageGroups(user, selectedAcademyId)) {
        const ops =
          selectedAcademyId && FA.assertAcademyOperational
            ? FA.assertAcademyOperational(selectedAcademyId)
            : { ok: true };
        this.toast(t(!ops.ok ? ops.errorKey : 'denied.noAccess'));
        return;
      }

      const existing = groupId ? FA.getGroupById(groupId) : null;
      const isEdit = !!existing;
      const academyOptions = FA.getUserAcademyIds(user)
        .map(function (id) {
          const selected =
            id === (existing && existing.academyId ? existing.academyId : selectedAcademyId)
              ? ' selected'
              : '';
          return `<option value="${escapeHtml(id)}"${selected}>${escapeHtml(FA.getAcademyName(id))}</option>`;
        })
        .join('');

      const body = `
        <form class="expense-form" id="group-form">
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.name'))}</span>
            <input name="name" type="text" required value="${escapeHtml((existing && existing.name) || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.age'))}</span>
            <input name="ageCategory" type="text" value="${escapeHtml(
              (existing && (existing.ageCategory || existing.ageRange)) || '',
            )}" placeholder="8–10" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.children.academy'))}</span>
            <select name="academyId" id="group-academy" ${isEdit ? 'disabled' : 'required'}>${academyOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.coach'))}</span>
            <select name="coachUserId" id="group-coach">
              <option value="">—</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.status'))}</span>
            <select name="status">
              <option value="active"${!existing || existing.status === 'active' ? ' selected' : ''}>active</option>
              <option value="inactive"${existing && existing.status === 'inactive' ? ' selected' : ''}>inactive</option>
              <option value="archived"${existing && existing.status === 'archived' ? ' selected' : ''}>archived</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.sessionsWeek'))}</span>
            <input name="sessionsPerWeek" type="number" min="1" max="21" required value="${
              existing && existing.sessionsPerWeek != null ? existing.sessionsPerWeek : 3
            }" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.trainingCount'))}</span>
            <input name="trainingCount" type="number" min="0" max="21" required value="${
              existing && existing.trainingCount != null ? existing.trainingCount : 2
            }" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.gameCount'))}</span>
            <input name="gameCount" type="number" min="0" max="21" required value="${
              existing && existing.gameCount != null ? existing.gameCount : 1
            }" />
          </label>
          <p class="muted">${escapeHtml(t('owner.groups.countHint'))}</p>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="group-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;

      this.open(isEdit ? t('modal.group.editTitle') : t('modal.group.createTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#group-form');
          const academySelect = host.querySelector('#group-academy');
          const coachSelect = host.querySelector('#group-coach');

          function fillCoaches(orgId, selectedId) {
            if (!coachSelect || !FA.groupsApi || !FA.groupsApi.listCoaches) return Promise.resolve();
            coachSelect.innerHTML = `<option value="">${escapeHtml(t('api.loading'))}</option>`;
            return FA.groupsApi
              .listCoaches(orgId)
              .then(function (rows) {
                const list = Array.isArray(rows) ? rows : [];
                coachSelect.innerHTML =
                  `<option value="">—</option>` +
                  list
                    .map(function (c) {
                      const id = c.id;
                      const sel = id === selectedId ? ' selected' : '';
                      return `<option value="${escapeHtml(id)}"${sel}>${escapeHtml(c.name || id)}</option>`;
                    })
                    .join('');
                if (selectedId) coachSelect.value = selectedId;
              })
              .catch(function () {
                coachSelect.innerHTML = `<option value="">—</option>`;
              });
          }

          function currentOrgId() {
            const academyId = academySelect
              ? academySelect.value
              : (existing && existing.academyId) || selectedAcademyId;
            return FA.toOrganizationId(academyId);
          }

          fillCoaches(
            currentOrgId(),
            (existing && (existing.coachUserId || existing.coachId)) || '',
          );

          if (academySelect && !isEdit) {
            academySelect.addEventListener('change', function () {
              fillCoaches(currentOrgId(), coachSelect ? coachSelect.value : '');
            });
          }

          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const academyId = String(
              isEdit
                ? (existing && existing.academyId) || selectedAcademyId
                : fd.get('academyId') || selectedAcademyId,
            );
            const organizationId = FA.toOrganizationId(academyId);
            const sessionsPerWeek = Number(fd.get('sessionsPerWeek'));
            const trainingCount = Number(fd.get('trainingCount'));
            const gameCount = Number(fd.get('gameCount'));
            const check = FA.validateGroupSessionCounts(sessionsPerWeek, trainingCount, gameCount);
            if (!check.ok) {
              FA.modals.toast(t(check.errorKey));
              return;
            }
            if (!organizationId) {
              FA.modals.toast(t('api.validation'));
              return;
            }
            const coachUserId = String(fd.get('coachUserId') || '').trim();
            const payload = {
              name: String(fd.get('name') || '').trim(),
              ageCategory: String(fd.get('ageCategory') || '').trim() || null,
              sessionsPerWeek: sessionsPerWeek,
              trainingCount: trainingCount,
              gameCount: gameCount,
              status: String(fd.get('status') || 'active'),
              coachUserIds: coachUserId ? [coachUserId] : [],
            };
            if (!payload.name) {
              FA.modals.toast(t('api.validation'));
              return;
            }

            const submitBtn = host.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            const req = isEdit
              ? FA.groupsApi.update(groupId, payload)
              : FA.groupsApi.create(
                  Object.assign({}, payload, { organizationId: organizationId }),
                );

            req
              .then(function (group) {
                FA.modals.toast(t('owner.groups.saved'));
                FA._livePeopleKey = null;
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
                FA.modals.openGroup(group.id);
              })
              .catch(function (err) {
                FA.modals.toast(t((err && err.errorKey) || 'api.error'));
              })
              .finally(function () {
                if (submitBtn) submitBtn.disabled = false;
              });
          });
        },
      });
    },

    openGroupSettingsForm(groupId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const group = FA.getGroupById(groupId);
      if (!group) {
        this.toast(t('modal.group.missing'));
        return;
      }
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession()) ||
        null;
      const user = session && session.user;
      const academyId = (user && FA.getSelectedAcademyId(user)) || group.academyId;
      const canEdit =
        user &&
        (FA.can(user, 'schedule_edit', academyId) ||
          FA.can(user, 'schedule_manage', academyId) ||
          (FA.canManageGroups && FA.canManageGroups(user, academyId)));
      if (!canEdit) {
        this.toast(t('denied.noAccess'));
        return;
      }

      // API-login: TrainingSchedule via /api/schedules (no session auto-generation).
      if (apiSession && FA.schedulesApi) {
        const orgId =
          group.organizationId ||
          (FA.toOrganizationId ? FA.toOrganizationId(academyId) : null);
        const dayOpts = [0, 1, 2, 3, 4, 5, 6]
          .map(function (n) {
            return `<option value="${n}">${escapeHtml(FA.dayOfWeekLabel(n))}</option>`;
          })
          .join('');

        const body = `
          <div id="group-sched-list"><p class="muted">${escapeHtml(t('api.loading'))}</p></div>
          <form class="expense-form" id="group-schedule-add-form" style="margin-top:1rem">
            <h4>${escapeHtml(t('modal.group.addSchedule'))}</h4>
            <label class="form-field">
              <span>${escapeHtml(t('col.day'))}</span>
              <select name="dayOfWeek" required>${dayOpts}</select>
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('col.time'))}</span>
              <input name="startTime" type="time" value="18:00" required />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('modal.group.endTime'))}</span>
              <input name="endTime" type="time" value="19:00" required />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('col.place'))}</span>
              <input name="field" type="text" maxlength="200" placeholder="Field A" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('col.format'))}</span>
              <select name="type">
                <option value="training">${escapeHtml(FA.ui.sessionTypeLabel('training'))}</option>
                <option value="game">${escapeHtml(FA.ui.sessionTypeLabel('game'))}</option>
              </select>
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('col.coach'))}</span>
              <select name="coachId" id="group-sched-coach"><option value="">—</option></select>
            </label>
            <p class="muted">${escapeHtml(t('modal.group.scheduleNoAutoSessions'))}</p>
          </form>
        `;
        const footer = `
          <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
          <button type="submit" form="group-schedule-add-form" class="btn">${escapeHtml(t('modal.group.addSchedule'))}</button>
        `;
        this.open(t('modal.group.editScheduleTitle'), body, {
          footerHtml: footer,
          onBind: function (host) {
            const listEl = host.querySelector('#group-sched-list');
            const form = host.querySelector('#group-schedule-add-form');
            const coachSelect = host.querySelector('#group-sched-coach');

            function paintList(items) {
              const active = (items || []).filter(function (s) {
                return (s.status || 'active') !== 'inactive';
              });
              if (!active.length) {
                listEl.innerHTML = `<p class="muted">${escapeHtml(t('modal.group.scheduleEmpty'))}</p>`;
                return;
              }
              listEl.innerHTML = FA.ui.dataTable(
                [
                  t('col.day'),
                  t('col.time'),
                  t('col.place'),
                  t('col.coach'),
                  t('col.status'),
                  t('col.actions') || '',
                ],
                active.map(function (s) {
                  const time = (s.startTime || '') + (s.endTime ? '–' + s.endTime : '');
                  return [
                    FA.dayOfWeekLabel(s.dayOfWeek),
                    time || '—',
                    s.field || s.place || '—',
                    s.coachName || FA.getCoachName(s.coachId) || '—',
                    s.status || 'active',
                    {
                      html:
                        `<button type="button" class="btn btn--ghost btn--small" data-deactivate-schedule="${escapeHtml(
                          s.id,
                        )}">${escapeHtml(t('modal.group.deactivateSchedule'))}</button>`,
                    },
                  ];
                }),
              );
              listEl.querySelectorAll('[data-deactivate-schedule]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                  const id = btn.getAttribute('data-deactivate-schedule');
                  if (!id || !window.confirm(t('modal.group.deactivateScheduleConfirm'))) return;
                  btn.disabled = true;
                  FA.schedulesApi
                    .archive(id)
                    .then(function () {
                      return FA.schedulesApi.list({
                        groupId: groupId,
                        organizationId: orgId || undefined,
                        limit: 100,
                      });
                    })
                    .then(function (res) {
                      paintList((res && res.items) || []);
                      FA._livePeopleKey = null;
                      if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    })
                    .catch(function (err) {
                      btn.disabled = false;
                      FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                    });
                });
              });
            }

            FA.schedulesApi
              .list({ groupId: groupId, organizationId: orgId || undefined, limit: 100 })
              .then(function (res) {
                paintList((res && res.items) || []);
              })
              .catch(function () {
                listEl.innerHTML = `<p class="muted">${escapeHtml(t('api.error'))}</p>`;
              });

            if (coachSelect && FA.groupsApi && FA.groupsApi.listCoaches) {
              FA.groupsApi.listCoaches(orgId).then(function (rows) {
                const list = Array.isArray(rows) ? rows : [];
                const selected = group.coachUserId || group.coachId || '';
                coachSelect.innerHTML =
                  `<option value="">—</option>` +
                  list
                    .map(function (c) {
                      const sel = c.id === selected ? ' selected' : '';
                      return `<option value="${escapeHtml(c.id)}"${sel}>${escapeHtml(
                        c.name || c.id,
                      )}</option>`;
                    })
                    .join('');
              });
            }

            if (!form) return;
            form.addEventListener('submit', function (event) {
              event.preventDefault();
              const fd = new FormData(form);
              const dayOfWeek = Number(fd.get('dayOfWeek'));
              const startTime = String(fd.get('startTime') || '').slice(0, 5);
              const endTime = String(fd.get('endTime') || '').slice(0, 5);
              const field = String(fd.get('field') || '').trim() || null;
              const type = String(fd.get('type') || 'training') === 'game' ? 'game' : 'training';
              const coachId = String(fd.get('coachId') || '').trim() || null;
              if (!orgId || isNaN(dayOfWeek) || !startTime || !endTime) {
                FA.modals.toast(t('api.validation'));
                return;
              }
              const existing = (FA.liveStore && FA.liveStore.schedulesList) || [];
              const dup = existing.some(function (s) {
                if (!s || s.groupId !== groupId) return false;
                if ((s.status || 'active') === 'inactive') return false;
                return (
                  Number(s.dayOfWeek) === dayOfWeek &&
                  String(s.startTime || '').slice(0, 5) === startTime &&
                  String(s.field || s.place || '') === String(field || '')
                );
              });
              if (dup) {
                FA.modals.toast(t('modal.group.scheduleDuplicate'));
                return;
              }
              const submitBtn = host.querySelector('button[type="submit"]');
              if (submitBtn) submitBtn.disabled = true;
              FA.schedulesApi
                .create({
                  organizationId: orgId,
                  groupId: groupId,
                  dayOfWeek: dayOfWeek,
                  startTime: startTime,
                  endTime: endTime,
                  field: field,
                  type: type,
                  coachId: coachId,
                  status: 'active',
                })
                .then(function () {
                  return FA.schedulesApi.list({
                    groupId: groupId,
                    organizationId: orgId || undefined,
                    limit: 100,
                  });
                })
                .then(function (res) {
                  paintList((res && res.items) || []);
                  form.reset();
                  FA.modals.toast(t('owner.groups.saved'));
                  FA._livePeopleKey = null;
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                })
                .finally(function () {
                  if (submitBtn) submitBtn.disabled = false;
                });
            });
          },
        });
        return;
      }

      // Offline/demo: local weekPlan only.
      const plan = (
        group.weekPlan && group.weekPlan.length
          ? group.weekPlan
          : [
              {
                day: 'mon',
                time: '18:00',
                place: group.place || '',
                coachId: group.coachId,
                type: 'training',
              },
            ]
      ).slice();
      const dayOptions = function (selected) {
        return FA.WEEK_DAYS.map(function (day) {
          return `<option value="${day}"${day === selected ? ' selected' : ''}>${escapeHtml(
            FA.ui.weekdayLabel(day),
          )}</option>`;
        }).join('');
      };
      const coachOptions = function (selected) {
        return (FA.mockData.coaches || [])
          .map(function (c) {
            return `<option value="${escapeHtml(c.id)}"${c.id === selected ? ' selected' : ''}>${escapeHtml(
              c.name,
            )}</option>`;
          })
          .join('');
      };
      const typeOptions = function (selected) {
        return `
          <option value="training"${selected !== 'game' ? ' selected' : ''}>${escapeHtml(
            FA.ui.sessionTypeLabel('training'),
          )}</option>
          <option value="game"${selected === 'game' ? ' selected' : ''}>${escapeHtml(
            FA.ui.sessionTypeLabel('game'),
          )}</option>
        `;
      };
      function renderSlots(slots) {
        return slots
          .map(function (slot, index) {
            return `
              <div class="week-slot" data-slot-index="${index}">
                <label class="form-field">
                  <span>${escapeHtml(t('col.day'))}</span>
                  <select name="day_${index}">${dayOptions(slot.day)}</select>
                </label>
                <label class="form-field">
                  <span>${escapeHtml(t('col.time'))}</span>
                  <input name="time_${index}" type="time" value="${escapeHtml(
                    slot.time || '18:00',
                  )}" required />
                </label>
                <label class="form-field">
                  <span>${escapeHtml(t('col.place'))}</span>
                  <input name="place_${index}" type="text" value="${escapeHtml(
                    slot.place || group.place || '',
                  )}" required />
                </label>
                <label class="form-field">
                  <span>${escapeHtml(t('col.coach'))}</span>
                  <select name="coach_${index}">${coachOptions(slot.coachId || group.coachId)}</select>
                </label>
                <label class="form-field">
                  <span>${escapeHtml(t('col.format'))}</span>
                  <select name="type_${index}">${typeOptions(slot.type)}</select>
                </label>
              </div>
            `;
          })
          .join('');
      }
      const body = `
        <form class="expense-form" id="group-settings-form">
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.sessionsWeek'))}</span>
            <input name="sessionsPerWeek" type="number" min="1" max="7" value="${
              group.sessionsPerWeek || plan.length
            }" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.trainingCount'))}</span>
            <input name="trainingCount" type="number" min="0" max="7" value="${
              group.trainingCount != null ? group.trainingCount : plan.length
            }" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('modal.group.gameCount'))}</span>
            <input name="gameCount" type="number" min="0" max="7" value="${
              group.gameCount != null ? group.gameCount : 0
            }" required />
          </label>
          <div id="week-slots">${renderSlots(plan)}</div>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="group-settings-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;
      this.open(t('modal.group.editScheduleTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#group-settings-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const sessionsPerWeek = Number(fd.get('sessionsPerWeek'));
            const trainingCount = Number(fd.get('trainingCount'));
            const gameCount = Number(fd.get('gameCount'));
            const weekPlan = [];
            for (let i = 0; i < sessionsPerWeek; i += 1) {
              if (!fd.get('day_' + i)) {
                FA.modals.toast(t('owner.groups.planLengthMismatch'));
                return;
              }
              weekPlan.push({
                day: String(fd.get('day_' + i)),
                time: String(fd.get('time_' + i) || ''),
                place: String(fd.get('place_' + i) || '').trim(),
                coachId: String(fd.get('coach_' + i) || group.coachId),
                type: String(fd.get('type_' + i) || 'training'),
              });
            }
            const result = FA.updateGroupSettings(groupId, {
              sessionsPerWeek: sessionsPerWeek,
              trainingCount: trainingCount,
              gameCount: gameCount,
              weekPlan: weekPlan,
            });
            if (!result.ok) {
              FA.modals.toast(t(result.errorKey));
              return;
            }
            FA.modals.toast(t('owner.groups.saved'));
            FA.modals.openGroup(groupId);
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openSessionForm() {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const user = session && session.user;
      if (!user) {
        this.toast(t('denied.noAccess'));
        return;
      }
      const academyId = FA.getSelectedAcademyId(user);
      const organizationId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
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
      const liveGroups =
        FA.liveStore && Array.isArray(FA.liveStore.groupsList) ? FA.liveStore.groupsList : [];
      const groups = (apiSession
        ? liveGroups.filter(function (g) {
            return (
              !academyId ||
              g.academyId === academyId ||
              (organizationId && g.organizationId === organizationId)
            );
          })
        : liveGroups.length
          ? liveGroups.filter(function (g) {
              return (
                !academyId ||
                g.academyId === academyId ||
                (organizationId && g.organizationId === organizationId)
              );
            })
          : FA.mockData.groups.filter(function (g) {
              return !academyId || g.academyId === academyId;
            })
      ).filter(function (g) {
        return (g.status || 'active') === 'active';
      });
      if (!groups.length) {
        this.toast(t('owner.schedule.noActiveGroups'));
        return;
      }
      const groupOptions = groups
        .map(function (g) {
          const coachHint = g.coachName || FA.getCoachName(g.coachUserId || g.coachId) || '';
          const label = coachHint ? g.name + ' · ' + coachHint : g.name;
          return `<option value="${escapeHtml(g.id)}" data-coach-id="${escapeHtml(
            g.coachUserId || g.coachId || '',
          )}">${escapeHtml(label)}</option>`;
        })
        .join('');

      const body = `
        <form class="expense-form" id="session-form">
          <label class="form-field">
            <span>${escapeHtml(t('col.group'))}</span>
            <select name="groupId" id="session-group" required>${groupOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.date'))}</span>
            <input name="date" type="date" value="${today}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.time'))}</span>
            <input name="time" type="time" value="18:00" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.place'))}</span>
            <input name="place" type="text" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.coach'))}</span>
            <select name="coachId" id="session-coach" required>
              <option value="">${escapeHtml(t('api.loading'))}</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.format'))}</span>
            <select name="type" required>
              <option value="training">${escapeHtml(FA.ui.sessionTypeLabel('training'))}</option>
              <option value="game">${escapeHtml(FA.ui.sessionTypeLabel('game'))}</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.topic'))}</span>
            <input name="topic" type="text" />
          </label>
          <p class="muted">${escapeHtml(t('owner.schedule.vsTemplateHint'))}</p>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="session-form" class="btn">${escapeHtml(t('common.add'))}</button>
      `;
      this.open(t('owner.schedule.addTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#session-form');
          const coachSelect = host.querySelector('#session-coach');
          const groupSelect = host.querySelector('#session-group');

          function applyGroupCoach() {
            if (!groupSelect || !coachSelect) return;
            const opt = groupSelect.options[groupSelect.selectedIndex];
            const coachId = opt && opt.getAttribute('data-coach-id');
            if (coachId && coachSelect.querySelector('option[value="' + coachId + '"]')) {
              coachSelect.value = coachId;
            }
          }

          if (coachSelect && FA.groupsApi && FA.groupsApi.listCoaches) {
            FA.groupsApi
              .listCoaches(organizationId)
              .then(function (rows) {
                const list = Array.isArray(rows) ? rows : [];
                coachSelect.innerHTML =
                  list
                    .map(function (c) {
                      return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name || c.id)}</option>`;
                    })
                    .join('') || `<option value="">—</option>`;
                applyGroupCoach();
              })
              .catch(function () {
                coachSelect.innerHTML = `<option value="">—</option>`;
              });
          } else if (coachSelect && !apiSession) {
            coachSelect.innerHTML = FA.mockData.coaches
              .map(function (c) {
                return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`;
              })
              .join('');
            applyGroupCoach();
          } else if (coachSelect) {
            coachSelect.innerHTML = `<option value="">—</option>`;
          }
          if (groupSelect) {
            groupSelect.addEventListener('change', applyGroupCoach);
          }
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (
              !(
                FA.can(user, 'schedule_manage', academyId) ||
                FA.can(user, 'schedule_edit', academyId) ||
                user.role === 'owner' ||
                user.role === 'co_owner'
              )
            ) {
              FA.modals.toast(t('denied.noAccess'));
              return;
            }
            const fd = new FormData(form);
            const time = String(fd.get('time') || '').trim();
            const startTime = time.length === 5 ? time : time.slice(0, 5);
            const endTime = FA.addHourToTime ? FA.addHourToTime(startTime) : '19:00';
            const groupId = String(fd.get('groupId') || '');
            const date = String(fd.get('date') || today);
            const g = groups.find(function (x) {
              return x.id === groupId;
            });
            if (!g || (g.status || 'active') !== 'active') {
              FA.modals.toast(t('owner.schedule.archivedGroup'));
              return;
            }
            if (FA.findDuplicateSession && FA.findDuplicateSession(groupId, date, startTime)) {
              FA.modals.toast(t('owner.schedule.duplicate'));
              return;
            }
            const payload = {
              organizationId: organizationId,
              groupId: groupId,
              date: date,
              startTime: startTime,
              endTime: endTime,
              field: String(fd.get('place') || '').trim() || null,
              coachId: String(fd.get('coachId') || '') || null,
              type: String(fd.get('type') || 'training') === 'game' ? 'game' : 'training',
            };
            if (apiSession) {
              if (!FA.sessionsApi || !FA.sessionsApi.create) {
                FA.modals.toast(t('api.error'));
                return;
              }
              FA.sessionsApi
                .create(payload)
                .then(function () {
                  return FA.sessionsApi.list({
                    organizationId: organizationId,
                    limit: 100,
                  });
                })
                .then(function () {
                  FA.modals.close();
                  FA.modals.toast(t('owner.schedule.saved'));
                  FA._livePeopleKey = null;
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  FA.modals.toast(
                    (err && err.message) || t((err && err.errorKey) || 'api.error'),
                  );
                });
              return;
            }
            FA.addSession({
              groupId: payload.groupId,
              date: payload.date,
              time: startTime,
              place: payload.field || '',
              coachId: payload.coachId,
              type: payload.type,
              topic: String(fd.get('topic') || '').trim(),
              academyId: academyId,
            });
            FA.modals.close();
            FA.modals.toast(t('owner.schedule.saved'));
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openSession(sessionId) {
      const t = FA.t;
      const renderCard = function (session) {
        if (!session) {
          FA.modals.toast(t('schedule.missing'));
          return;
        }
        FA.ensureSessionMeta(session);
        const auth =
          (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
          (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
        const user = auth && auth.user;
        const canEdit = FA.canEditSession(user, session);
        const history = (session.changeHistory || []).slice();

        const historyHtml =
          history.length === 0
            ? `<p class="muted">${escapeHtml(t('schedule.historyEmpty'))}</p>`
            : `<ul class="pay-history">${history
                .map(function (h) {
                  const who = FA.getReceiverName ? FA.getReceiverName(h.changedBy) : h.changedBy;
                  const action =
                    h.action === 'cancel'
                      ? t('schedule.actionCancel')
                      : h.action === 'reschedule'
                        ? t('schedule.actionReschedule')
                        : t('schedule.actionEdit');
                  const before =
                    (h.before && h.before.date ? h.before.date + ' ' + h.before.time : '—') +
                    (h.before && h.before.place ? ' · ' + h.before.place : '');
                  const after =
                    (h.after && h.after.date ? h.after.date + ' ' + h.after.time : '—') +
                    (h.after && h.after.place ? ' · ' + h.after.place : '');
                  const reason = h.reason
                    ? FA.SCHEDULE_CHANGE_REASONS.indexOf(h.reason) !== -1
                      ? FA.scheduleReasonLabel(h.reason)
                      : h.reason
                    : '';
                  return `
                <li class="pay-history__item">
                  <span>${escapeHtml(h.at || '')}</span>
                  <strong>${escapeHtml(who || '—')}</strong>
                  <span>${escapeHtml(action)}</span>
                  <span class="muted">${escapeHtml(t('schedule.was'))}: ${escapeHtml(before)}</span>
                  <span>${escapeHtml(t('schedule.became'))}: ${escapeHtml(after)}</span>
                  ${reason ? `<span class="muted">${escapeHtml(t('schedule.reason'))}: ${escapeHtml(reason)}</span>` : ''}
                </li>`;
                })
                .join('')}</ul>`;

        const body = `
        <div class="child-card">
          ${kvGrid([
            [t('col.date'), session.date],
            [t('schedule.weekday'), FA.weekdayLabelFromIso(session.date) || '—'],
            [t('col.time'), session.time],
            [t('col.group'), session.groupName || FA.getGroupName(session.groupId)],
            [t('col.coach'), session.coachName || FA.getCoachName(session.coachId)],
            [t('col.place'), session.place || '—'],
            [t('col.format'), FA.ui.sessionTypeLabel(session.type)],
            [t('col.childrenCount'), String(FA.countSessionChildren ? FA.countSessionChildren(session) : '—')],
            [t('col.topic'), session.topic || '—'],
            [t('col.status'), FA.sessionStatusLabel(session.status)],
          ])}
          <p class="pay-inline-badge">${FA.sessionStatusBadgeHtml(session.status)}</p>
          ${
            session.previousDate
              ? `<p class="muted">${escapeHtml(t('schedule.previous'))}: ${escapeHtml(
                  session.previousDate + ' ' + (session.previousTime || ''),
                )}</p>`
              : ''
          }
          <section class="child-block">
            <h4>${escapeHtml(t('schedule.history'))}</h4>
            ${historyHtml}
          </section>
        </div>
      `;

        const footerParts = [];
        const academyId = session.academyId || (user && FA.getSelectedAcademyId(user));
        const canMarkAttendance =
          user &&
          user.role !== 'parent' &&
          FA.can(user, 'attendance', academyId) &&
          (session.status || 'planned') !== 'cancelled';
        if (canMarkAttendance) {
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="ses-att-btn">${escapeHtml(
              t('modal.child.attendance'),
            )}</button>`,
          );
        }
        if (canEdit && (session.status || 'planned') !== 'cancelled') {
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="ses-edit-btn">${escapeHtml(t('schedule.edit'))}</button>`,
          );
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="ses-reschedule-btn">${escapeHtml(
              t('schedule.reschedule'),
            )}</button>`,
          );
          footerParts.push(
            `<button type="button" class="btn" id="ses-cancel-btn">${escapeHtml(t('schedule.cancelSession'))}</button>`,
          );
        } else if (!canEdit && user && user.role === 'coach' && !canMarkAttendance) {
          footerParts.push(`<p class="muted">${escapeHtml(t('denied.title'))}</p>`);
        }

        FA.modals.open(t('schedule.detailTitle'), body, {
          footerHtml: footerParts.join(''),
          onBind: function (host) {
            const attBtn = host.querySelector('#ses-att-btn');
            if (attBtn) {
              attBtn.addEventListener('click', function () {
                FA.modals.openSessionAttendance(sessionId);
              });
            }
            const editBtn = host.querySelector('#ses-edit-btn');
            if (editBtn) {
              editBtn.addEventListener('click', function () {
                FA.modals.openEditSession(sessionId);
              });
            }
            const resBtn = host.querySelector('#ses-reschedule-btn');
            if (resBtn) {
              resBtn.addEventListener('click', function () {
                FA.modals.openRescheduleSession(sessionId);
              });
            }
            const cancelBtn = host.querySelector('#ses-cancel-btn');
            if (cancelBtn) {
              cancelBtn.addEventListener('click', function () {
                FA.modals.openCancelSession(sessionId);
              });
            }
          },
        });
      };

      const cached = FA.getSessionById(sessionId);
      if (cached) {
        renderCard(cached);
        return;
      }
      if (FA.sessionsApi && FA.sessionsApi.get) {
        FA.sessionsApi
          .get(sessionId)
          .then(function (session) {
            renderCard(session);
          })
          .catch(function () {
            FA.modals.toast(t('schedule.missing'));
          });
        return;
      }
      this.toast(t('schedule.missing'));
    },

    openEditSession(sessionId) {
      const t = FA.t;
      const session = FA.getSessionById(sessionId);
      if (!session) {
        this.toast(t('schedule.missing'));
        return;
      }
      const auth =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const user = auth && auth.user;
      if (!FA.canEditSession(user, session)) {
        this.toast(t('denied.title'));
        return;
      }

      const academyId = session.academyId || FA.getSelectedAcademyId(user);
      const organizationId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
      const reasonOptions =
        `<option value="">${escapeHtml(t('common.select'))}</option>` +
        FA.SCHEDULE_CHANGE_REASONS.map(function (code) {
          return `<option value="${code}">${escapeHtml(FA.scheduleReasonLabel(code))}</option>`;
        }).join('');
      const dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      const currentDay = FA.weekdayKeyFromIso(session.date);
      const dayOptions = dayKeys
        .map(function (key) {
          const sel = key === currentDay ? ' selected' : '';
          return `<option value="${key}"${sel}>${escapeHtml(FA.t('day.' + key))}</option>`;
        })
        .join('');

      const body = `
        <form class="expense-form" id="edit-session-form">
          <label class="form-field">
            <span>${escapeHtml(t('col.date'))}</span>
            <input name="date" type="date" id="edit-session-date" value="${escapeHtml(session.date)}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('schedule.weekday'))}</span>
            <select name="weekday" id="edit-session-weekday">${dayOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.time'))}</span>
            <input name="time" type="time" value="${escapeHtml(session.time)}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.place'))}</span>
            <input name="place" type="text" value="${escapeHtml(session.place || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.coach'))}</span>
            <select name="coachId" id="edit-session-coach" required>
              <option value="">${escapeHtml(t('api.loading'))}</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.format'))}</span>
            <select name="type" required>
              <option value="training"${session.type !== 'game' ? ' selected' : ''}>${escapeHtml(
                FA.ui.sessionTypeLabel('training'),
              )}</option>
              <option value="game"${session.type === 'game' ? ' selected' : ''}>${escapeHtml(
                FA.ui.sessionTypeLabel('game'),
              )}</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.status'))}</span>
            <select name="status">
              <option value="planned"${(session.status || 'planned') === 'planned' ? ' selected' : ''}>${escapeHtml(
                FA.sessionStatusLabel('planned'),
              )}</option>
              <option value="rescheduled"${session.status === 'rescheduled' ? ' selected' : ''}>${escapeHtml(
                FA.sessionStatusLabel('rescheduled'),
              )}</option>
              <option value="cancelled"${session.status === 'cancelled' ? ' selected' : ''}>${escapeHtml(
                FA.sessionStatusLabel('cancelled'),
              )}</option>
            </select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.topic'))}</span>
            <input name="topic" type="text" value="${escapeHtml(session.topic || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('schedule.reason'))}</span>
            <select name="reason">${reasonOptions}</select>
          </label>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="edit-session-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;
      this.open(t('schedule.edit'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#edit-session-form');
          const coachSelect = host.querySelector('#edit-session-coach');
          if (coachSelect && FA.groupsApi && FA.groupsApi.listCoaches) {
            FA.groupsApi
              .listCoaches(organizationId)
              .then(function (rows) {
                const list = Array.isArray(rows) ? rows : [];
                coachSelect.innerHTML =
                  list
                    .map(function (c) {
                      const sel = c.id === session.coachId ? ' selected' : '';
                      return `<option value="${escapeHtml(c.id)}"${sel}>${escapeHtml(c.name || c.id)}</option>`;
                    })
                    .join('') || `<option value="">—</option>`;
                if (session.coachId) coachSelect.value = session.coachId;
              })
              .catch(function () {
                coachSelect.innerHTML = `<option value="${escapeHtml(session.coachId || '')}">${escapeHtml(
                  session.coachName || session.coachId || '—',
                )}</option>`;
              });
          } else if (coachSelect) {
            const apiSession =
              FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
            if (apiSession) {
              coachSelect.innerHTML = `<option value="${escapeHtml(session.coachId || '')}">${escapeHtml(
                session.coachName || session.coachId || '—',
              )}</option>`;
            } else {
              coachSelect.innerHTML = FA.mockData.coaches
                .map(function (c) {
                  const sel = c.id === session.coachId ? ' selected' : '';
                  return `<option value="${escapeHtml(c.id)}"${sel}>${escapeHtml(c.name)}</option>`;
                })
                .join('');
            }
          }
          if (!form) return;
          const dateInput = host.querySelector('#edit-session-date');
          const weekdaySelect = host.querySelector('#edit-session-weekday');
          if (dateInput && weekdaySelect) {
            dateInput.addEventListener('change', function () {
              const key = FA.weekdayKeyFromIso(dateInput.value);
              if (key) weekdaySelect.value = key;
            });
            weekdaySelect.addEventListener('change', function () {
              dateInput.value = FA.dateWithWeekday(dateInput.value || session.date, weekdaySelect.value);
            });
          }
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const time = String(fd.get('time') || '').trim();
            const startTime = time.length === 5 ? time : time.slice(0, 5);
            const endTime =
              session.endTime && session.time === startTime
                ? session.endTime
                : FA.addHourToTime
                  ? FA.addHourToTime(startTime)
                  : startTime;
            const uiStatus = String(fd.get('status') || 'planned');
            const payload = {
              date: String(fd.get('date') || session.date),
              startTime: startTime,
              endTime: endTime,
              field: String(fd.get('place') || '').trim() || null,
              coachId: String(fd.get('coachId') || '') || null,
              type: String(fd.get('type') || 'training') === 'game' ? 'game' : 'training',
              status: FA.toApiSessionStatus ? FA.toApiSessionStatus(uiStatus) : 'scheduled',
            };

            function finishOk() {
              FA.modals.toast(t('schedule.saved'));
              FA._livePeopleKey = null;
              FA.modals.openSession(sessionId);
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            }

            const apiLogin =
              FA.authService &&
              FA.authService.isAuthenticated &&
              FA.authService.isAuthenticated();

            if (apiLogin) {
              if (!FA.sessionsApi) {
                FA.modals.toast(t('api.error'));
                return;
              }
              const run =
                uiStatus === 'cancelled'
                  ? FA.sessionsApi.cancel(sessionId, fd.get('reason'))
                  : FA.sessionsApi.update(sessionId, payload);
              run
                .then(function () {
                  finishOk();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
              return;
            }

            const result = FA.updateSession(sessionId, {
              date: payload.date,
              time: startTime,
              place: payload.field,
              coachId: payload.coachId,
              type: payload.type,
              status: uiStatus,
              topic: fd.get('topic'),
              reason: fd.get('reason'),
            });
            if (result && typeof result.then === 'function') {
              result.then(function (r) {
                if (!r || !r.ok) {
                  FA.modals.toast(t((r && r.errorKey) || 'denied.title'));
                  return;
                }
                finishOk();
              });
              return;
            }
            if (!result || !result.ok) {
              FA.modals.toast(t((result && result.errorKey) || 'denied.title'));
              return;
            }
            finishOk();
          });
        },
      });
    },

    openRescheduleSession(sessionId) {
      const t = FA.t;
      const session = FA.getSessionById(sessionId);
      if (!session) {
        this.toast(t('schedule.missing'));
        return;
      }
      const auth =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const user = auth && auth.user;
      if (!FA.canEditSession(user, session)) {
        this.toast(t('denied.title'));
        return;
      }
      const reasonOptions =
        `<option value="">${escapeHtml(t('common.select'))}</option>` +
        FA.SCHEDULE_CHANGE_REASONS.map(function (code) {
          return `<option value="${code}">${escapeHtml(FA.scheduleReasonLabel(code))}</option>`;
        }).join('');

      const body = `
        <form class="expense-form" id="reschedule-session-form">
          <p class="muted">${escapeHtml(t('schedule.previous'))}: <strong>${escapeHtml(
            session.date + ' ' + session.time,
          )}</strong></p>
          <label class="form-field">
            <span>${escapeHtml(t('schedule.newDate'))}</span>
            <input name="date" type="date" value="${escapeHtml(session.date)}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('schedule.newTime'))}</span>
            <input name="time" type="time" value="${escapeHtml(session.time)}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('col.place'))}</span>
            <input name="place" type="text" value="${escapeHtml(session.place || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('schedule.reason'))}</span>
            <select name="reason">${reasonOptions}</select>
          </label>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="reschedule-session-form" class="btn">${escapeHtml(t('schedule.reschedule'))}</button>
      `;
      this.open(t('schedule.reschedule'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#reschedule-session-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const time = String(fd.get('time') || '').trim();
            const startTime = time.length === 5 ? time : time.slice(0, 5);
            const endTime = FA.addHourToTime ? FA.addHourToTime(startTime) : startTime;
            const reason = String(fd.get('reason') || '').trim();

            function finishOk() {
              FA.modals.toast(t('schedule.rescheduledToast'));
              FA._livePeopleKey = null;
              FA.modals.openSession(sessionId);
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            }

            const apiLogin =
              FA.authService &&
              FA.authService.isAuthenticated &&
              FA.authService.isAuthenticated();

            if (apiLogin) {
              if (!FA.sessionsApi || !FA.sessionsApi.reschedule) {
                FA.modals.toast(t('api.error'));
                return;
              }
              FA.sessionsApi
                .reschedule(sessionId, {
                  date: String(fd.get('date') || ''),
                  startTime: startTime,
                  endTime: endTime,
                  field: String(fd.get('place') || '').trim() || null,
                  reason: reason || null,
                })
                .then(function () {
                  finishOk();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
              return;
            }

            const result = FA.rescheduleSession(sessionId, {
              date: fd.get('date'),
              time: startTime,
              place: fd.get('place'),
              reason: reason,
            });
            if (result && typeof result.then === 'function') {
              result.then(function (r) {
                if (!r || !r.ok) {
                  FA.modals.toast(t((r && r.errorKey) || 'denied.title'));
                  return;
                }
                finishOk();
              });
              return;
            }
            if (!result || !result.ok) {
              FA.modals.toast(t((result && result.errorKey) || 'denied.title'));
              return;
            }
            finishOk();
          });
        },
      });
    },

    openCancelSession(sessionId) {
      const t = FA.t;
      const session = FA.getSessionById(sessionId);
      if (!session) {
        this.toast(t('schedule.missing'));
        return;
      }
      const auth =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const user = auth && auth.user;
      if (!FA.canEditSession(user, session)) {
        this.toast(t('denied.title'));
        return;
      }
      const reasonOptions =
        `<option value="">${escapeHtml(t('common.select'))}</option>` +
        FA.SCHEDULE_CHANGE_REASONS.map(function (code) {
          return `<option value="${code}">${escapeHtml(FA.scheduleReasonLabel(code))}</option>`;
        }).join('');

      const body = `
        <form class="expense-form" id="cancel-session-form">
          <p>${escapeHtml(t('schedule.cancelConfirm'))}</p>
          <p class="muted"><strong>${escapeHtml(session.date + ' ' + session.time)}</strong> · ${escapeHtml(
            session.groupName || FA.getGroupName(session.groupId),
          )}</p>
          <label class="form-field">
            <span>${escapeHtml(t('schedule.reason'))}</span>
            <select name="reason">${reasonOptions}</select>
          </label>
        </form>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="cancel-session-form" class="btn">${escapeHtml(t('schedule.cancelSession'))}</button>
      `;
      this.open(t('schedule.cancelSession'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#cancel-session-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const reason = fd.get('reason');

            function finishOk() {
              FA.modals.toast(t('schedule.cancelledToast'));
              FA._livePeopleKey = null;
              FA.modals.close();
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            }

            const apiLogin =
              FA.authService &&
              FA.authService.isAuthenticated &&
              FA.authService.isAuthenticated();

            if (apiLogin) {
              if (!FA.sessionsApi || !FA.sessionsApi.cancel) {
                FA.modals.toast(t('api.error'));
                return;
              }
              FA.sessionsApi
                .cancel(sessionId, reason)
                .then(function () {
                  finishOk();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
              return;
            }

            const result = FA.cancelSession(sessionId, reason);
            if (result && typeof result.then === 'function') {
              result.then(function (r) {
                if (!r || !r.ok) {
                  FA.modals.toast(t((r && r.errorKey) || 'denied.title'));
                  return;
                }
                finishOk();
              });
              return;
            }
            if (!result || !result.ok) {
              FA.modals.toast(t((result && result.errorKey) || 'denied.title'));
              return;
            }
            finishOk();
          });
        },
      });
    },

    openSessionAttendance(sessionId) {
      const t = FA.t;
      const auth =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const user = auth && auth.user;
      const session = FA.getSessionById(sessionId);
      if (!session) {
        this.toast(t('schedule.missing'));
        return;
      }
      const academyId = session.academyId || (user && FA.getSelectedAcademyId(user));
      if (!user || user.role === 'parent' || !FA.can(user, 'attendance', academyId)) {
        this.toast(t('denied.noAccess'));
        return;
      }
      if ((session.status || 'planned') === 'cancelled') {
        this.toast(t('schedule.alreadyCancelled'));
        return;
      }

      const loadingBody = `<p class="boot" role="status">${escapeHtml(t('api.loading'))}</p>`;
      this.open(t('modal.attendance.title'), loadingBody, {
        footerHtml: `<button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(
          t('common.close'),
        )}</button>`,
      });

      function statusSelect(childId, current) {
        const cur = current || 'present';
        return `<select class="att-mark-select" name="status-${escapeHtml(childId)}" data-child-id="${escapeHtml(
          childId,
        )}">
          <option value="present"${cur === 'present' ? ' selected' : ''}>${escapeHtml(
            FA.ui.attendanceLabel('present'),
          )}</option>
          <option value="late"${cur === 'late' ? ' selected' : ''}>${escapeHtml(
            FA.ui.attendanceLabel('late'),
          )}</option>
          <option value="absent"${cur === 'absent' ? ' selected' : ''}>${escapeHtml(
            FA.ui.attendanceLabel('absent'),
          )}</option>
        </select>`;
      }

      function renderEditor(members, marksByChild) {
        const rowsHtml =
          members.length === 0
            ? `<p class="muted">${escapeHtml(t('modal.attendance.empty'))}</p>`
            : `<form id="session-attendance-form" class="expense-form">
                ${FA.ui.dataTable(
                  [t('col.child'), t('col.status')],
                  members.map(function (child) {
                    const mark = marksByChild[child.id];
                    return [
                      child.name ||
                        [child.firstName, child.lastName].filter(Boolean).join(' ') ||
                        child.id,
                      { html: statusSelect(child.id, mark ? mark.status : 'present') },
                    ];
                  }),
                )}
              </form>`;

        const body = `
          <div class="child-card">
            ${kvGrid([
              [t('col.group'), session.groupName || FA.getGroupName(session.groupId)],
              [t('col.coach'), session.coachName || FA.getCoachName(session.coachId)],
              [t('col.date'), session.date],
              [t('col.time'), session.time],
            ])}
            <section class="child-block">
              <h4>${escapeHtml(t('modal.child.attendance'))}</h4>
              ${rowsHtml}
            </section>
          </div>
        `;
        const footer =
          members.length === 0
            ? `<button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(
                t('common.close'),
              )}</button>`
            : `<button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(
                t('common.cancel'),
              )}</button>
               <button type="submit" form="session-attendance-form" class="btn" id="att-save-btn">${escapeHtml(
                 t('common.save'),
               )}</button>`;

        FA.modals.open(t('modal.attendance.title'), body, {
          footerHtml: footer,
          onBind: function (host) {
            const form = host.querySelector('#session-attendance-form');
            if (!form) return;
            form.addEventListener('submit', function (event) {
              event.preventDefault();
              const selects = host.querySelectorAll('.att-mark-select');
              const items = [];
              selects.forEach(function (sel) {
                items.push({
                  childId: sel.getAttribute('data-child-id'),
                  status: sel.value,
                });
              });
              const saveBtn = host.querySelector('#att-save-btn');
              if (saveBtn) saveBtn.disabled = true;
              FA.attendanceApi
                .saveBulk(sessionId, items)
                .then(function () {
                  FA.modals.toast(t('owner.attendance.saved'));
                  FA._livePeopleKey = null;
                  FA.modals.openSession(sessionId);
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  if (saveBtn) saveBtn.disabled = false;
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
            });
          },
        });
      }

      const marksPromise =
        FA.attendanceApi && FA.attendanceApi.list
          ? FA.attendanceApi.list(sessionId)
          : Promise.resolve([]);
      const groupPromise =
        FA.groupsApi && FA.groupsApi.get
          ? FA.groupsApi.get(session.groupId)
          : Promise.resolve(FA.getGroupById(session.groupId));

      Promise.all([groupPromise, marksPromise])
        .then(function (pair) {
          const group = pair[0];
          const marks = pair[1] || [];
          const marksByChild = {};
          marks.forEach(function (m) {
            if (m && m.childId) marksByChild[m.childId] = m;
          });
          let members = [];
          if (group && Array.isArray(group.members) && group.members.length) {
            members = group.members
              .filter(function (m) {
                return !m.status || m.status === 'active';
              })
              .map(function (m) {
                return (
                  m.child ||
                  FA.getChildById(m.childId) || {
                    id: m.childId,
                    name: m.childId,
                  }
                );
              })
              .filter(Boolean);
          } else if (FA.liveStore && Array.isArray(FA.liveStore.childrenList)) {
            members = FA.liveStore.childrenList.filter(function (c) {
              return c.groupId === session.groupId;
            });
          }
          renderEditor(members, marksByChild);
        })
        .catch(function (err) {
          FA.modals.toast(t((err && err.errorKey) || 'api.error'));
          FA.modals.close();
        });
    },

    openCoach(coachId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();

      const renderCard = function (coach) {
        if (!coach) {
          FA.modals.toast(t('modal.coach.missing'));
          return;
        }
        const groups = Array.isArray(coach.groups)
          ? coach.groups
          : apiSession
            ? FA.liveStore && Array.isArray(FA.liveStore.groupsList)
              ? FA.liveStore.groupsList.filter(function (g) {
                  if (g.coachId === coachId || g.coachUserId === coachId) return true;
                  const links = g.coaches || [];
                  for (let i = 0; i < links.length; i++) {
                    const link = links[i];
                    const cid =
                      (link && (link.coachUserId || (link.coach && link.coach.id))) || null;
                    if (cid === coachId) return true;
                  }
                  return false;
                })
              : []
            : FA.mockData.groups.filter((g) => g.coachId === coachId);
        const groupIds = {};
        groups.forEach(function (g) {
          if (g && g.id) groupIds[g.id] = true;
        });
        const children =
          apiSession && FA.liveStore && Array.isArray(FA.liveStore.childrenList)
            ? FA.liveStore.childrenList.filter(function (c) {
                return c.groupId && groupIds[c.groupId];
              })
            : !apiSession
              ? (FA.mockData.children || []).filter(function (c) {
                  return c.groupId && groupIds[c.groupId];
                })
              : [];
        const acadNames = (coach.academyIds || [])
          .map(function (id) {
            return FA.getAcademyName(id);
          })
          .filter(Boolean)
          .join(', ');
        const body = `
        ${kvGrid(
          [
            [t('modal.coach.name'), coach.name],
            [t('col.email') || 'Email', coach.email || '—'],
            [t('modal.coach.phone'), coach.phone || '—'],
            [t('col.role'), FA.t('role.' + (coach.role || 'coach'))],
            [t('col.status'), coach.status || '—'],
            [t('col.academies'), acadNames || (coach.academyId ? FA.getAcademyName(coach.academyId) : '—') || '—'],
            [t('modal.coach.groups'), String(coach.groupsCount != null ? coach.groupsCount : groups.length)],
          ].concat(
            coach.focus && coach.focus !== '—'
              ? [[t('modal.coach.focus'), coach.focus]]
              : [],
          ),
        )}
        <section class="child-block">
          <h4>${escapeHtml(t('modal.coach.groups'))}</h4>
          ${FA.ui.dataTable(
            [t('col.group'), t('col.age'), t('col.status')],
            groups.map((g) => [
              FA.ui.entityLink('group', g.id, g.name),
              g.ageRange || g.ageCategory || '—',
              g.status || '—',
            ]),
          )}
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('nav.children') || t('owner.children.title') || 'Children')}</h4>
          ${FA.ui.dataTable(
            [t('col.name'), t('col.group'), t('col.age')],
            children.map(function (c) {
              return [
                FA.ui.entityLink('child', c.id, c.name),
                c.groupName || FA.getGroupName(c.groupId) || '—',
                String(
                  c.age != null
                    ? c.age
                    : FA.ageFromBirthDate
                      ? FA.ageFromBirthDate(c.birthDate)
                      : '—',
                ),
              ];
            }),
          )}
        </section>
      `;
        FA.modals.open(t('modal.coach.title'), body, {
          onBind: function (host) {
            FA.bindEntityLinks(host);
          },
        });
      };

      if (apiSession && FA.employeesApi && FA.employeesApi.get) {
        FA.employeesApi
          .get(coachId)
          .then(function () {
            renderCard(FA.getCoachById(coachId));
          })
          .catch(function (err) {
            const cached = FA.getCoachById(coachId);
            if (cached) renderCard(cached);
            else FA.modals.toast((err && err.message) || t('modal.coach.missing'));
          });
        return;
      }

      renderCard(FA.getCoachById(coachId));
    },

    openApplication(appId) {
      const t = FA.t;
      const cached = FA.getApplicationById(appId);

      const renderCard = function (app) {
        if (!app) {
          FA.modals.toast(t('modal.app.missing'));
          return;
        }

        const statusOptions = FA.APPLICATION_STATUSES.map(function (code) {
          return `<option value="${code}"${app.status === code ? ' selected' : ''}>${escapeHtml(
            FA.appStatusLabel(code),
          )}</option>`;
        }).join('');

        const historyHtml = (app.history || [])
          .map(function (h) {
            return `
            <li class="timeline__item">
              <span class="timeline__date">${escapeHtml(FA.formatAppDate(h.date))}</span>
              <span class="timeline__text">${escapeHtml(FA.appStatusLabel(h.status))}</span>
            </li>
          `;
          })
          .join('');

        const commentsHtml =
          (app.comments || []).length === 0
            ? `<p class="muted">—</p>`
            : `<ul class="comment-list">${(app.comments || [])
                .map(function (c) {
                  return `
                  <li class="comment-list__item">
                    <span class="comment-list__date">${escapeHtml(FA.formatAppDate(c.date))}</span>
                    <p>${escapeHtml(c.text)}</p>
                  </li>
                `;
                })
                .join('')}</ul>`;

        const childActions = `
          <button type="button" class="btn btn--ghost" id="app-edit-btn">${escapeHtml(t('owner.apps.edit'))}</button>
          ${
            app.childId
              ? `<button type="button" class="btn" id="app-open-child-btn">${escapeHtml(t('modal.app.openChild'))}</button>`
              : app.status === 'client'
                ? `<button type="button" class="btn" id="app-create-child-btn">${escapeHtml(t('modal.app.createChild'))}</button>`
                : ''
          }
        `;

        const linkedChild = app.childId ? FA.getChildById(app.childId) : null;
        const linked =
          app.childId && linkedChild
            ? `<p class="muted">${escapeHtml(t('modal.app.linkedChild'))}: ${escapeHtml(linkedChild.name)}</p>`
            : '';

        const groupLabel = app.desiredGroupId
          ? app.desiredGroupName || FA.getGroupName(app.desiredGroupId)
          : '—';

        const body = `
        <section class="child-block">
          <h4>${escapeHtml(t('modal.app.sectionParent'))}</h4>
          ${kvGrid([
            [t('modal.app.parent'), app.parentName || '—'],
            [t('modal.app.phone'), app.parentPhone || '—'],
          ])}
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('modal.app.sectionChild'))}</h4>
          ${kvGrid([
            [t('modal.app.childFirst'), app.childFirstName || '—'],
            [t('modal.app.childLast'), app.childLastName || '—'],
            [t('modal.app.age'), String(app.age || '—')],
            [t('modal.app.desiredGroup'), groupLabel],
          ])}
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('modal.app.sectionApp'))}</h4>
          ${kvGrid([
            [t('modal.app.source'), FA.sourceLabel(app.source)],
            [t('modal.app.date'), FA.formatAppDate(app.createdAt)],
            [t('modal.app.status'), FA.appStatusLabel(app.status)],
          ])}
          <p>${escapeHtml(app.comment || '—')}</p>
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('modal.app.changeStatus'))}</h4>
          <div class="inline-controls">
            <select id="app-status-select">${statusOptions}</select>
            <button type="button" class="btn btn--ghost" id="app-status-save">${escapeHtml(t('common.save'))}</button>
          </div>
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('modal.app.history'))}</h4>
          <ul class="timeline">${historyHtml || '<li>—</li>'}</ul>
        </section>
        <section class="child-block">
          <h4>${escapeHtml(t('modal.app.comments'))}</h4>
          ${commentsHtml}
          <label class="form-field">
            <span>${escapeHtml(t('modal.app.addComment'))}</span>
            <textarea id="app-comment-input" rows="2" placeholder="${escapeHtml(t('modal.app.commentPh'))}"></textarea>
          </label>
          <button type="button" class="btn btn--ghost" id="app-comment-add">${escapeHtml(t('modal.app.addComment'))}</button>
        </section>
        ${linked}
        <div class="app-actions">${childActions}</div>
      `;

        FA.modals.open(t('modal.app.title'), body, {
          onBind: function (host) {
            FA.bindEntityLinks(host);

            const statusSave = host.querySelector('#app-status-save');
            if (statusSave) {
              statusSave.addEventListener('click', function () {
                const select = host.querySelector('#app-status-select');
                const next = select ? select.value : app.status;
                if (app._source === 'api' && FA.applicationsApi && FA.applicationsApi.changeStatus) {
                  statusSave.disabled = true;
                  FA.applicationsApi
                    .changeStatus(app.id, next)
                    .then(function () {
                      return FA.applicationsApi.get(app.id);
                    })
                    .then(function () {
                      FA.modals.toast(t('owner.apps.statusUpdated'));
                      FA._livePeopleKey = null;
                      FA.modals.openApplication(app.id);
                      if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    })
                    .catch(function (err) {
                      FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                    })
                    .finally(function () {
                      statusSave.disabled = false;
                    });
                  return;
                }
                FA.updateApplicationStatus(app.id, next);
                FA.modals.toast(t('owner.apps.statusUpdated'));
                FA.modals.openApplication(app.id);
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
              });
            }

            const commentAdd = host.querySelector('#app-comment-add');
            if (commentAdd) {
              commentAdd.addEventListener('click', function () {
                const input = host.querySelector('#app-comment-input');
                const text = input ? String(input.value || '').trim() : '';
                if (!text) {
                  FA.modals.toast(t('owner.apps.commentEmpty'));
                  return;
                }
                if (app._source === 'api' && FA.applicationsApi && FA.applicationsApi.changeStatus) {
                  commentAdd.disabled = true;
                  FA.applicationsApi
                    .changeStatus(app.id, app.status, text)
                    .then(function () {
                      return FA.applicationsApi.get(app.id);
                    })
                    .then(function () {
                      FA.modals.toast(t('owner.apps.commentAdded'));
                      FA.modals.openApplication(app.id);
                    })
                    .catch(function (err) {
                      FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                    })
                    .finally(function () {
                      commentAdd.disabled = false;
                    });
                  return;
                }
                const entry = FA.addApplicationComment(app.id, text);
                if (!entry) {
                  FA.modals.toast(t('owner.apps.commentEmpty'));
                  return;
                }
                FA.modals.toast(t('owner.apps.commentAdded'));
                FA.modals.openApplication(app.id);
              });
            }

            const editBtn = host.querySelector('#app-edit-btn');
            if (editBtn) {
              editBtn.addEventListener('click', function () {
                FA.modals.openApplicationEdit(app.id);
              });
            }

            const createBtn = host.querySelector('#app-create-child-btn');
            if (createBtn) {
              createBtn.addEventListener('click', function () {
                FA.modals.openCreateChildFromApplication(app.id);
              });
            }

            const openChildBtn = host.querySelector('#app-open-child-btn');
            if (openChildBtn) {
              openChildBtn.addEventListener('click', function () {
                if (app.childId) FA.modals.openChild(app.childId);
              });
            }
          },
        });
      };

      if (cached && cached._source === 'api' && Array.isArray(cached.history)) {
        renderCard(cached);
        if (FA.applicationsApi && FA.applicationsApi.get) {
          FA.applicationsApi.get(appId).then(renderCard).catch(function () {});
        }
      } else if (FA.applicationsApi && FA.applicationsApi.get && (!cached || cached._source === 'api')) {
        if (cached) renderCard(cached);
        FA.applicationsApi
          .get(appId)
          .then(renderCard)
          .catch(function () {
            if (!cached) FA.modals.toast(t('modal.app.missing'));
          });
      } else if (cached) {
        renderCard(cached);
      } else {
        this.toast(t('modal.app.missing'));
      }
    },

    openApplicationForm() {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const today = apiSession
        ? FA.getCalendarTodayIso
          ? FA.getCalendarTodayIso()
          : new Date().toISOString().slice(0, 10)
        : FA.DEMO_TODAY || '2026-08-12';
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession()) ||
        null;
      const sessionUser = session && session.user;
      if (!sessionUser) {
        this.toast(t('denied.noAccess'));
        return;
      }
      const academyId = FA.getSelectedAcademyId(sessionUser);
      if (academyId && FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
        this.toast(t('owner.academies.suspendedToast'));
        return;
      }
      const liveGroups =
        FA.liveStore && Array.isArray(FA.liveStore.groupsList) ? FA.liveStore.groupsList : null;
      const groupPool = apiSession
        ? liveGroups || []
        : liveGroups && liveGroups.length
          ? liveGroups
          : FA.mockData.groups;
      const groupOptions =
        `<option value="">${escapeHtml(t('common.select'))}</option>` +
        groupPool
          .filter(function (g) {
            if (g.status && g.status !== 'active') return false;
            if (!academyId) return true;
            const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
            return g.academyId === academyId || (orgId && g.organizationId === orgId);
          })
          .map(function (g) {
            return `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`;
          })
          .join('');
      const sourceOptions = FA.APPLICATION_SOURCES.map(function (code) {
        return `<option value="${code}">${escapeHtml(FA.sourceLabel(code))}</option>`;
      }).join('');

      const body = `
        <form class="expense-form" id="application-form">
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.parentName'))}</span>
            <input name="parentName" type="text" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.parentPhone'))}</span>
            <input name="parentPhone" type="tel" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.childFirst'))}</span>
            <input name="childFirstName" type="text" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.childLast'))}</span>
            <input name="childLastName" type="text" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.age'))}</span>
            <input name="age" type="number" min="4" max="18" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.desiredGroup'))}</span>
            <select name="desiredGroupId" required>${groupOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.source'))}</span>
            <select name="source" required>${sourceOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.comment'))}</span>
            <textarea name="comment" rows="3"></textarea>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.date'))}</span>
            <input name="createdAt" type="date" value="${today}" ${apiSession ? 'readonly' : 'required'} />
          </label>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="application-form" class="btn">${escapeHtml(t('common.add'))}</button>
      `;

      this.open(t('owner.apps.formTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#application-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const payload = {
              parentName: String(fd.get('parentName') || '').trim(),
              parentPhone: String(fd.get('parentPhone') || '').trim(),
              childFirstName: String(fd.get('childFirstName') || '').trim(),
              childLastName: String(fd.get('childLastName') || '').trim(),
              age: Number(fd.get('age')),
              desiredGroupId: String(fd.get('desiredGroupId') || ''),
              source: String(fd.get('source') || 'other'),
              comment: String(fd.get('comment') || '').trim(),
              createdAt: String(fd.get('createdAt') || today),
            };

            if (
              !payload.parentName ||
              !payload.parentPhone ||
              !payload.childFirstName ||
              !payload.childLastName ||
              !payload.age ||
              !payload.desiredGroupId ||
              !payload.source
            ) {
              FA.modals.toast(t('owner.apps.required'));
              return;
            }

            const organizationId = FA.toOrganizationId(academyId);
            const submitBtn = host.querySelector('button[type="submit"]');
            if (apiSession && FA.applicationsApi && FA.applicationsApi.create && organizationId) {
              if (submitBtn) submitBtn.disabled = true;
              const bodyApi = {
                organizationId: organizationId,
                source: FA.toApiAppSource(payload.source),
                parentName: payload.parentName,
                parentPhone: payload.parentPhone,
                childName: [payload.childFirstName, payload.childLastName].filter(Boolean).join(' '),
                childBirthDate: FA.birthDateFromAge
                  ? FA.birthDateFromAge(payload.age)
                  : null,
                desiredGroupId: payload.desiredGroupId,
                comment: payload.comment || null,
                status: 'new',
              };
              FA.applicationsApi
                .create(bodyApi)
                .then(function () {
                  const orgId = organizationId;
                  return FA.applicationsApi.list({ organizationId: orgId, limit: 100 });
                })
                .then(function () {
                  FA.modals.close();
                  FA.modals.toast(t('owner.apps.saved'));
                  FA._livePeopleKey = null;
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  FA.modals.toast(
                    (err && err.message) || t((err && err.errorKey) || 'api.error'),
                  );
                })
                .finally(function () {
                  if (submitBtn) submitBtn.disabled = false;
                });
              return;
            }

            if (apiSession) {
              FA.modals.toast(t('api.error'));
              return;
            }

            const appResult = FA.addApplication(
              Object.assign(payload, {
                academyId: academyId,
              }),
            );
            if (appResult && appResult.ok === false) {
              FA.modals.toast(t(appResult.errorKey || 'denied.noAccess'));
              return;
            }
            FA.modals.close();
            FA.modals.toast(t('owner.apps.saved'));
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openApplicationEdit(appId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const cached = FA.getApplicationById(appId);
      if (!cached) {
        this.toast(t('modal.app.missing'));
        return;
      }
      if (!apiSession || !FA.applicationsApi || !FA.applicationsApi.update) {
        this.toast(t('api.error'));
        return;
      }

      const academyId = cached.academyId || null;
      const liveGroups =
        FA.liveStore && Array.isArray(FA.liveStore.groupsList) ? FA.liveStore.groupsList : [];
      const groupOptions =
        `<option value="">${escapeHtml(t('common.select'))}</option>` +
        liveGroups
          .filter(function (g) {
            if (g.status && g.status !== 'active') return false;
            if (!academyId) return true;
            const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : null;
            return g.academyId === academyId || (orgId && g.organizationId === orgId);
          })
          .map(function (g) {
            const sel = g.id === cached.desiredGroupId ? ' selected' : '';
            return `<option value="${escapeHtml(g.id)}"${sel}>${escapeHtml(g.name)}</option>`;
          })
          .join('');
      const sourceOptions = FA.APPLICATION_SOURCES.map(function (code) {
        const sel = code === cached.source ? ' selected' : '';
        return `<option value="${code}"${sel}>${escapeHtml(FA.sourceLabel(code))}</option>`;
      }).join('');
      const statusOptions = FA.APPLICATION_STATUSES.map(function (code) {
        const sel = code === cached.status ? ' selected' : '';
        return `<option value="${code}"${sel}>${escapeHtml(FA.appStatusLabel(code))}</option>`;
      }).join('');

      const body = `
        <form class="expense-form" id="application-edit-form">
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.parentName'))}</span>
            <input name="parentName" type="text" required value="${escapeHtml(cached.parentName || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.parentPhone'))}</span>
            <input name="parentPhone" type="tel" required value="${escapeHtml(cached.parentPhone || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.childFirst'))}</span>
            <input name="childFirstName" type="text" required value="${escapeHtml(cached.childFirstName || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.childLast'))}</span>
            <input name="childLastName" type="text" value="${escapeHtml(cached.childLastName || '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.age'))}</span>
            <input name="age" type="number" min="4" max="18" value="${escapeHtml(
              cached.age ? String(cached.age) : '',
            )}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.desiredGroup'))}</span>
            <select name="desiredGroupId">${groupOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.source'))}</span>
            <select name="source" required>${sourceOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.status'))}</span>
            <select name="status" required>${statusOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.comment'))}</span>
            <textarea name="comment" rows="3">${escapeHtml(cached.comment || '')}</textarea>
          </label>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="application-edit-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;

      this.open(t('owner.apps.editTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#application-edit-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const childFirstName = String(fd.get('childFirstName') || '').trim();
            const childLastName = String(fd.get('childLastName') || '').trim();
            const age = Number(fd.get('age'));
            const nextStatus = String(fd.get('status') || cached.status);
            const desiredGroupId = String(fd.get('desiredGroupId') || '').trim() || null;
            const patch = {
              parentName: String(fd.get('parentName') || '').trim(),
              parentPhone: String(fd.get('parentPhone') || '').trim(),
              childName: [childFirstName, childLastName].filter(Boolean).join(' ') || null,
              childBirthDate:
                Number.isFinite(age) && age > 0 && FA.birthDateFromAge
                  ? FA.birthDateFromAge(age)
                  : null,
              desiredGroupId: desiredGroupId,
              source: FA.toApiAppSource(String(fd.get('source') || 'other')),
              comment: String(fd.get('comment') || '').trim() || null,
            };
            if (!patch.parentName || !patch.parentPhone || !patch.childName || !patch.source) {
              FA.modals.toast(t('owner.apps.required'));
              return;
            }
            const submitBtn = host.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;
            FA.applicationsApi
              .update(appId, patch)
              .then(function () {
                if (nextStatus && nextStatus !== cached.status && FA.applicationsApi.changeStatus) {
                  return FA.applicationsApi.changeStatus(appId, nextStatus);
                }
                return null;
              })
              .then(function () {
                return FA.applicationsApi.get(appId);
              })
              .then(function () {
                FA._livePeopleKey = null;
                FA.modals.toast(t('owner.apps.updated'));
                FA.modals.openApplication(appId);
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
              })
              .catch(function (err) {
                FA.modals.toast(
                  (err && err.message) || t((err && err.errorKey) || 'api.error'),
                );
              })
              .finally(function () {
                if (submitBtn) submitBtn.disabled = false;
              });
          });
        },
      });
    },

    openCreateChildFromApplication(appId) {
      const t = FA.t;
      const app = FA.getApplicationById(appId);
      if (!app) {
        this.toast(t('modal.app.missing'));
        return;
      }
      if (app.childId) {
        this.toast(t('owner.apps.childExists'));
        this.openApplication(appId);
        return;
      }

      const liveGroups =
        FA.liveStore && Array.isArray(FA.liveStore.groupsList) ? FA.liveStore.groupsList : null;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const groupPool = apiSession
        ? liveGroups || []
        : liveGroups && liveGroups.length
          ? liveGroups
          : FA.mockData.groups;
      const groupOptions = groupPool
        .map(function (g) {
          const selected = g.id === app.desiredGroupId ? ' selected' : '';
          return `<option value="${escapeHtml(g.id)}"${selected}>${escapeHtml(g.name)}</option>`;
        })
        .join('');

      function buildForm(phoneMatches) {
        const matches = phoneMatches || [];
        const matchBlock =
          matches.length > 0
            ? `
        <div class="parent-match" id="parent-match-box">
          <p><strong>${escapeHtml(t('owner.users.parentFound'))}</strong></p>
          <ul class="parent-match__list">
            ${matches
              .map(function (p) {
                const kids = (p.childIds || p.children || [])
                  .map(function (c) {
                    if (typeof c === 'string') {
                      const ch = FA.getChildById(c);
                      return ch ? ch.name : c;
                    }
                    return c.name || c.id;
                  })
                  .join(', ');
                return `<li>
                  <label class="check-row">
                    <input type="radio" name="parentPick" value="${escapeHtml(p.id)}" />
                    <span>${escapeHtml(p.name)} · ${escapeHtml(p.phone || '')}${
                      kids ? ' · ' + escapeHtml(kids) : ''
                    }</span>
                  </label>
                </li>`;
              })
              .join('')}
          </ul>
          <div class="inline-controls">
            <button type="button" class="btn btn--ghost" id="parent-pick-existing">${escapeHtml(
              t('owner.users.useExistingParent'),
            )}</button>
            <button type="button" class="btn" id="parent-pick-new">${escapeHtml(
              t('owner.users.createNewParent'),
            )}</button>
          </div>
          <p class="muted" id="parent-mode-hint">${escapeHtml(t('owner.users.parentChoiceHint'))}</p>
        </div>
      `
            : '';

        const body = `
        <p class="muted">${escapeHtml(t('modal.app.createChildHint'))}</p>
        ${matchBlock}
        <form class="expense-form" id="create-child-from-app-form">
          <input type="hidden" name="parentMode" id="convert-parent-mode" value="${
            matches.length ? '' : 'new'
          }" />
          <input type="hidden" name="parentId" id="convert-parent-id" value="" />
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.childFirst'))}</span>
            <input name="childFirstName" type="text" value="${escapeHtml(app.childFirstName || '')}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.childLast'))}</span>
            <input name="childLastName" type="text" value="${escapeHtml(app.childLastName || '')}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.age'))}</span>
            <input name="age" type="number" min="4" max="18" value="${escapeHtml(String(app.age || ''))}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.parentName'))}</span>
            <input name="parentName" type="text" value="${escapeHtml(app.parentName || '')}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.parentPhone'))}</span>
            <input name="parentPhone" type="tel" value="${escapeHtml(app.parentPhone || '')}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.children.parentEmail') || 'Email')}</span>
            <input name="parentEmail" type="email" autocomplete="off" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.apps.desiredGroup'))}</span>
            <select name="desiredGroupId" required>${groupOptions}</select>
          </label>
        </form>
      `;

        const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="create-child-from-app-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;

        FA.modals.open(t('modal.app.createChildTitle'), body, {
          footerHtml: footer,
          onBind: function (host) {
            const form = host.querySelector('#create-child-from-app-form');
            if (!form) return;
            const modeInput = host.querySelector('#convert-parent-mode');
            const parentIdInput = host.querySelector('#convert-parent-id');
            const hint = host.querySelector('#parent-mode-hint');
            const pickExisting = host.querySelector('#parent-pick-existing');
            const pickNew = host.querySelector('#parent-pick-new');

            if (pickExisting) {
              pickExisting.addEventListener('click', function () {
                const selected = host.querySelector('input[name="parentPick"]:checked');
                if (!selected) {
                  FA.modals.toast(t('owner.users.selectExistingParent'));
                  return;
                }
                if (modeInput) modeInput.value = 'existing';
                if (parentIdInput) parentIdInput.value = selected.value;
                if (hint) hint.textContent = t('owner.users.usingExistingParent');
              });
            }
            if (pickNew) {
              pickNew.addEventListener('click', function () {
                if (modeInput) modeInput.value = 'new';
                if (parentIdInput) parentIdInput.value = '';
                if (hint) hint.textContent = t('owner.users.usingNewParent');
              });
            }

            form.addEventListener('submit', function (event) {
              event.preventDefault();
              const fd = new FormData(form);
              const parentMode = String(fd.get('parentMode') || '').trim();
              if (matches.length && !parentMode) {
                FA.modals.toast(t('owner.users.parentChoiceHint'));
                return;
              }

              const submitBtn = host.querySelector('button[type="submit"]');
              if (app._source === 'api' && FA.applicationsApi && FA.applicationsApi.convert) {
                if (submitBtn) submitBtn.disabled = true;
                const age = Number(fd.get('age'));
                const convertBody = {
                  parentMode: parentMode || 'new',
                  parentId: String(fd.get('parentId') || '').trim() || undefined,
                  parentName: String(fd.get('parentName') || '').trim(),
                  parentPhone: String(fd.get('parentPhone') || '').trim(),
                  parentEmail: String(fd.get('parentEmail') || '').trim() || undefined,
                  childFirstName: String(fd.get('childFirstName') || '').trim(),
                  childLastName: String(fd.get('childLastName') || '').trim(),
                  birthDate: FA.birthDateFromAge ? FA.birthDateFromAge(age) : null,
                  groupId: String(fd.get('desiredGroupId') || '') || null,
                  createSubscription: true,
                  subscription: {
                    name: '12 тренировок / месяц',
                    totalTrainings: 12,
                    price: 30000,
                    startDate: formTodayIso(true),
                    endDate: addMonthsIso(formTodayIso(true), 1),
                  },
                };
                FA.applicationsApi
                  .convert(appId, convertBody)
                  .then(function (data) {
                    FA.modals.toast(
                      data && data.alreadyLinked
                        ? t('owner.apps.childExists')
                        : t('owner.apps.childCreated'),
                    );
                    FA._livePeopleKey = null;
                    return FA.applicationsApi.get(appId);
                  })
                  .then(function () {
                    FA.modals.openApplication(appId);
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                  })
                  .catch(function (err) {
                    if (err && err.status === 409 && err.details && err.details.matches) {
                      FA.modals.toast(t('owner.users.parentChoiceHint'));
                      return;
                    }
                    FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                  })
                  .finally(function () {
                    if (submitBtn) submitBtn.disabled = false;
                  });
                return;
              }

              const result = FA.convertApplicationToClient(appId, {
                childFirstName: String(fd.get('childFirstName') || '').trim(),
                childLastName: String(fd.get('childLastName') || '').trim(),
                age: Number(fd.get('age')),
                parentName: String(fd.get('parentName') || '').trim(),
                parentPhone: String(fd.get('parentPhone') || '').trim(),
                desiredGroupId: String(fd.get('desiredGroupId') || ''),
                parentMode: parentMode || 'new',
                parentId: String(fd.get('parentId') || '').trim(),
                createSubscription: true,
              });

              if (result.needsParentChoice) {
                FA.modals.toast(t('owner.users.parentChoiceHint'));
                return;
              }
              if (!result.ok) {
                FA.modals.toast(t(result.errorKey || result.error || 'modal.app.missing'));
                return;
              }

              FA.modals.toast(
                result.alreadyLinked ? t('owner.apps.childExists') : t('owner.apps.childCreated'),
              );
              FA.modals.openApplication(appId);
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            });
          },
        });
      }

      if (
        app._source === 'api' &&
        FA.parentsApi &&
        FA.parentsApi.searchByPhone &&
        app.parentPhone
      ) {
        const orgId = app.organizationId || FA.toOrganizationId(app.academyId);
        FA.parentsApi
          .searchByPhone(app.parentPhone, orgId)
          .then(function (res) {
            buildForm(res.items || []);
          })
          .catch(function () {
            buildForm([]);
          });
        return;
      }

      const phoneMatches = FA.findParentsByPhone
        ? FA.findParentsByPhone(app.parentPhone || '')
        : [];
      buildForm(phoneMatches);
    },

    openAcademyForm(academyId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const session = apiSession
        ? FA.authService.getSession()
        : FA.demoAuth.getSession();
      const actor = session && session.user;
      const existing = academyId ? FA.getAcademyById(academyId) : null;
      if (existing) {
        if (!actor || !FA.canManageAcademy(actor, academyId)) {
          this.toast(t('denied.noAccess'));
          return;
        }
      } else if (!actor || !FA.canManageAcademies(actor)) {
        this.toast(t('denied.noAccess'));
        return;
      }

      const openWithAcademy = (academy) => {
        const body = `
        <form class="expense-form" id="academy-form">
          <label class="form-field">
            <span>${escapeHtml(t('owner.academies.name'))}</span>
            <input name="name" type="text" required minlength="2" maxlength="100" value="${escapeHtml(academy ? academy.name : '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.academies.city'))}</span>
            <input name="city" type="text" maxlength="100" value="${escapeHtml(academy ? academy.city || '' : '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.academies.address'))}</span>
            <input name="address" type="text" maxlength="300" value="${escapeHtml(academy ? academy.address || '' : '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.academies.phone'))}</span>
            <input name="phone" type="tel" maxlength="50" value="${escapeHtml(academy ? academy.phone || '' : '')}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.academies.description'))}</span>
            <textarea name="description" rows="3" maxlength="2000">${escapeHtml(academy ? academy.description || '' : '')}</textarea>
          </label>
        </form>
      `;
        const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="academy-form" class="btn">${escapeHtml(
          academy ? t('common.save') : t('owner.academies.create'),
        )}</button>
      `;
        this.open(academy ? t('owner.academies.editTitle') : t('owner.academies.formTitle'), body, {
          footerHtml: footer,
          onBind: function (host) {
            const form = host.querySelector('#academy-form');
            if (!form) return;
            form.addEventListener('submit', function (event) {
              event.preventDefault();
              const fd = new FormData(form);
              const payload = {
                name: String(fd.get('name') || '').trim(),
                city: String(fd.get('city') || '').trim() || null,
                address: String(fd.get('address') || '').trim() || null,
                phone: String(fd.get('phone') || '').trim() || null,
                description: String(fd.get('description') || '').trim() || null,
              };
              if (!payload.name || payload.name.length < 2 || payload.name.length > 100) {
                FA.modals.toast(t('settings.academy.invalidName'));
                return;
              }
              const loggedIn =
                FA.authService &&
                FA.authService.isAuthenticated &&
                FA.authService.isAuthenticated();
              if (loggedIn && academy && FA.organizationsApi && FA.organizationsApi.update) {
                const orgId =
                  academy.organizationId ||
                  (FA.toOrganizationId ? FA.toOrganizationId(academy.id) : academy.id);
                const submitBtn = host.querySelector('button[type="submit"]');
                if (submitBtn) submitBtn.disabled = true;
                FA.organizationsApi
                  .update(orgId, payload)
                  .then(function () {
                    FA.modals.close();
                    FA.modals.toast(t('owner.academies.updated'));
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                  })
                  .catch(function (err) {
                    FA.modals.toast(
                      err && err.errorKey ? t(err.errorKey) : t('settings.academy.error'),
                    );
                    if (submitBtn) submitBtn.disabled = false;
                  });
                return;
              }
              const result = academy
                ? FA.updateAcademy(academy.id, payload)
                : FA.addAcademy(payload);
              if (!result.ok) {
                FA.modals.toast(t(result.errorKey || 'owner.academies.required'));
                return;
              }
              FA.modals.close();
              FA.modals.toast(academy ? t('owner.academies.updated') : t('owner.academies.saved'));
              if (result.academy && !academy) {
                FA._academyViewId = result.academy.id;
              }
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            });
          },
        });
      };

      if (apiSession && existing && FA.organizationsApi && FA.organizationsApi.get) {
        const orgId =
          existing.organizationId ||
          (FA.toOrganizationId ? FA.toOrganizationId(existing.id) : existing.id);
        FA.organizationsApi
          .get(orgId)
          .then(function (org) {
            openWithAcademy({
              id: existing.id,
              organizationId: org.id,
              name: org.name,
              city: org.city || '',
              address: org.address || '',
              phone: org.phone || '',
              description: org.description || '',
              status: org.status || existing.status,
              _source: 'api',
            });
          })
          .catch(function () {
            openWithAcademy(existing);
          });
        return;
      }

      openWithAcademy(existing);
    },

    confirmAcademyStatus(academyId, nextStatus) {
      const t = FA.t;
      const academy = FA.getAcademyById(academyId);
      if (!academy) {
        this.toast(t('owner.academies.missing'));
        return;
      }
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const session = apiSession
        ? FA.authService.getSession()
        : FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession();
      const actor = session && session.user;
      if (!actor || !FA.canManageAcademy(actor, academyId)) {
        this.toast(t('denied.noAccess'));
        return;
      }

      let title = t('owner.academies.suspendTitle');
      let text = t('owner.academies.suspendText');
      let confirmLabel = t('owner.academies.suspend');
      if (nextStatus === 'active') {
        title = t('owner.academies.resumeTitle');
        text = t('owner.academies.resumeText');
        confirmLabel = t('owner.academies.resume');
      } else if (nextStatus === 'archived') {
        title = t('owner.academies.archiveTitle');
        text = t('owner.academies.archiveText');
        confirmLabel = t('owner.academies.archive');
      }

      const body = `
        <p><strong>${escapeHtml(academy.name)}</strong></p>
        <p>${escapeHtml(text)}</p>
      `;
      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="button" class="btn" id="academy-status-confirm">${escapeHtml(confirmLabel)}</button>
      `;
      this.open(title, body, {
        footerHtml: footer,
        onBind: function (host) {
          const btn = host.querySelector('#academy-status-confirm');
          if (!btn) return;
          btn.addEventListener('click', function () {
            function finishOk() {
              FA.modals.close();
              FA.modals.toast(t('owner.academies.statusSaved'));
              FA._livePeopleKey = null;
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            }
            function finishErr(errorKey) {
              FA.modals.toast(t(errorKey || 'denied.noAccess'));
              btn.disabled = false;
            }

            // API-login → PATCH /api/organizations/:id (never demoAuth/mock).
            if (apiSession && FA.organizationsApi && FA.organizationsApi.setStatus) {
              const orgId =
                academy.organizationId ||
                (FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId);
              const status = nextStatus === 'paused' ? 'suspended' : nextStatus;
              btn.disabled = true;
              FA.organizationsApi
                .setStatus(orgId, status)
                .then(function () {
                  finishOk();
                })
                .catch(function (err) {
                  finishErr((err && err.errorKey) || 'denied.noAccess');
                });
              return;
            }

            const result = FA.setAcademyStatus(academyId, nextStatus);
            if (result && typeof result.then === 'function') {
              btn.disabled = true;
              result.then(function (r) {
                if (!r || !r.ok) {
                  finishErr(r && r.errorKey);
                  return;
                }
                finishOk();
              });
              return;
            }
            if (!result || !result.ok) {
              finishErr(result && result.errorKey);
              return;
            }
            finishOk();
          });
        },
      });
    },

    openEmployeeForm(actor) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const user = actor || (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession().user);
      if (apiSession) {
        const academyId = FA.getSelectedAcademyId ? FA.getSelectedAcademyId(user) : null;
        const orgId = academyId && FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
        if (!orgId || !FA.employeesApi || !FA.employeesApi.create) {
          this.toast(t('api.error'));
          return;
        }
        const roleOptions = ['co_owner', 'admin', 'coach']
          .filter(function (role) {
            return !FA.canAssignRole || FA.canAssignRole(user, role);
          })
          .map(function (role) {
            return `<option value="${role}">${escapeHtml(FA.t('role.' + role))}</option>`;
          })
          .join('');
        const adminPermChecks = FA.PERMISSION_KEYS.map(function (key) {
          return `
            <label class="check-row">
              <input type="checkbox" name="perm_${key}" value="1" />
              <span>${escapeHtml(FA.permissionLabel(key))}</span>
            </label>
          `;
        }).join('');
        const coachPermChecks = (FA.COACH_ASSIGNABLE_PERMS || []).map(function (code) {
          return `
            <label class="check-row">
              <input type="checkbox" name="apiperm_${code}" value="1" />
              <span>${escapeHtml(code)}</span>
            </label>
          `;
        }).join('');
        const body = `
          <form class="expense-form" id="employee-form">
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.name'))}</span>
              <input name="name" type="text" required maxlength="200" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.email'))}</span>
              <input name="email" type="email" required maxlength="200" autocomplete="off" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.password'))}</span>
              <input name="password" type="password" required minlength="8" autocomplete="new-password" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.passwordConfirm'))}</span>
              <input name="passwordConfirm" type="password" required minlength="8" autocomplete="new-password" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.phone'))}</span>
              <input name="phone" type="tel" />
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.role'))}</span>
              <select name="role" id="employee-role" required>${roleOptions}</select>
            </label>
            <p class="muted">${escapeHtml(FA.getAcademyName(academyId) || '')}</p>
            <fieldset class="form-fieldset" id="employee-perms-admin" hidden>
              <legend>${escapeHtml(t('owner.employees.permissions'))}</legend>
              <div class="perm-grid">${adminPermChecks}</div>
            </fieldset>
            <fieldset class="form-fieldset" id="employee-perms-coach" hidden>
              <legend>${escapeHtml(t('owner.employees.permissions'))}</legend>
              <div class="perm-grid">${coachPermChecks}</div>
            </fieldset>
          </form>
        `;
        const footer = `
          <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
          <button type="submit" form="employee-form" class="btn">${escapeHtml(t('common.add'))}</button>
        `;
        this.open(t('owner.employees.formTitle'), body, {
          footerHtml: footer,
          onBind: function (host) {
            const form = host.querySelector('#employee-form');
            const roleSelect = host.querySelector('#employee-role');
            const adminBlock = host.querySelector('#employee-perms-admin');
            const coachBlock = host.querySelector('#employee-perms-coach');
            function syncPermsVisibility() {
              const role = roleSelect ? roleSelect.value : '';
              if (adminBlock) adminBlock.hidden = role !== 'admin';
              if (coachBlock) coachBlock.hidden = role !== 'coach';
            }
            if (roleSelect) {
              roleSelect.addEventListener('change', syncPermsVisibility);
              syncPermsVisibility();
            }
            if (!form) return;
            form.addEventListener('submit', function (event) {
              event.preventDefault();
              const fd = new FormData(form);
              const role = String(fd.get('role') || '');
              if (FA.canAssignRole && !FA.canAssignRole(user, role)) {
                FA.modals.toast(t('owner.employees.roleForbidden'));
                return;
              }
              const password = String(fd.get('password') || '');
              const passwordConfirm = String(fd.get('passwordConfirm') || '');
              if (password.length < 8) {
                FA.modals.toast(t('owner.employees.passwordShort'));
                return;
              }
              if (password !== passwordConfirm) {
                FA.modals.toast(t('owner.employees.passwordMismatch'));
                return;
              }
              const payload = {
                organizationId: orgId,
                name: String(fd.get('name') || '').trim(),
                email: String(fd.get('email') || '').trim().toLowerCase(),
                phone: String(fd.get('phone') || '').trim() || null,
                role: role,
                status: 'active',
                password: password,
              };
              if (role === 'admin' && FA.apiPermissionCodesFromUiMap) {
                const permissionsUi = {};
                FA.PERMISSION_KEYS.forEach(function (key) {
                  permissionsUi[key] = fd.get('perm_' + key) === '1';
                });
                payload.permissions = FA.apiPermissionCodesFromUiMap(permissionsUi);
              } else if (role === 'coach') {
                payload.permissions = (FA.COACH_ASSIGNABLE_PERMS || []).filter(function (code) {
                  return fd.get('apiperm_' + code) === '1';
                });
              }
              if (!payload.name || !payload.email) {
                FA.modals.toast(t('owner.employees.required'));
                return;
              }
              FA.employeesApi
                .create(payload)
                .then(function () {
                  FA._livePeopleKey = null;
                  FA.modals.close();
                  FA.modals.toast(t('owner.employees.saved'));
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  const msg = (err && err.message) || '';
                  if (/already in use|email/i.test(msg) || (err && err.status === 409)) {
                    FA.modals.toast(t('owner.employees.emailExists'));
                  } else {
                    FA.modals.toast(msg || t('api.error'));
                  }
                });
            });
          },
        });
        return;
      }

      const roleOptions = ['co_owner', 'admin', 'coach']
        .filter(function (role) {
          return FA.canAssignRole(user, role);
        })
        .map(function (role) {
          return `<option value="${role}">${escapeHtml(FA.t('role.' + role))}</option>`;
        })
        .join('');

      const academyChecks = (FA.getAssignableAcademies ? FA.getAssignableAcademies(user) : FA.getUserAcademyIds(user).map(FA.getAcademyById).filter(Boolean))
        .map(function (a) {
          const id = a.id || a;
          const name = a.name || FA.getAcademyName(id);
          return `
            <label class="check-row">
              <input type="checkbox" name="academyIds" value="${escapeHtml(id)}" checked />
              <span>${escapeHtml(FA.academyOptionLabel ? FA.academyOptionLabel(id) : name)}</span>
            </label>
          `;
        })
        .join('');

      const permChecks = FA.PERMISSION_KEYS.map(function (key) {
        return `
          <label class="check-row">
            <input type="checkbox" name="perm_${key}" value="1" />
            <span>${escapeHtml(FA.permissionLabel(key))}</span>
          </label>
        `;
      }).join('');

      const body = `
        <form class="expense-form" id="employee-form">
          <label class="form-field">
            <span>${escapeHtml(t('owner.employees.name'))}</span>
            <input name="name" type="text" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.employees.email'))}</span>
            <input name="email" type="email" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.employees.phone'))}</span>
            <input name="phone" type="tel" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.employees.role'))}</span>
            <select name="role" id="employee-role" required>${roleOptions}</select>
          </label>
          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.employees.academies'))}</legend>
            ${academyChecks || `<p class="muted">${escapeHtml(t('owner.employees.noAcademies'))}</p>`}
          </fieldset>
          <fieldset class="form-fieldset" id="employee-perms-block" hidden>
            <legend>${escapeHtml(t('owner.employees.permissions'))}</legend>
            <div class="perm-grid">${permChecks}</div>
          </fieldset>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="employee-form" class="btn">${escapeHtml(t('common.add'))}</button>
      `;

      this.open(t('owner.employees.formTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#employee-form');
          const roleSelect = host.querySelector('#employee-role');
          const permsBlock = host.querySelector('#employee-perms-block');

          function syncPermsVisibility() {
            if (!permsBlock || !roleSelect) return;
            permsBlock.hidden = roleSelect.value !== 'admin';
          }
          if (roleSelect) {
            roleSelect.addEventListener('change', syncPermsVisibility);
            syncPermsVisibility();
          }

          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const role = String(fd.get('role') || '');
            if (!FA.canAssignRole(user, role)) {
              FA.modals.toast(t('owner.employees.roleForbidden'));
              return;
            }
            const academyIds = fd.getAll('academyIds').map(String);
            if (!academyIds.length) {
              FA.modals.toast(t('owner.employees.academyRequired'));
              return;
            }
            const permissions = {};
            FA.PERMISSION_KEYS.forEach(function (key) {
              permissions[key] = fd.get('perm_' + key) === '1';
            });

            const payload = {
              name: String(fd.get('name') || '').trim(),
              email: String(fd.get('email') || '').trim(),
              phone: String(fd.get('phone') || '').trim(),
              role: role,
              academyIds: academyIds,
              permissions: role === 'admin' ? permissions : null,
              status: 'active',
            };
            if (!payload.name || !payload.email || !payload.phone) {
              FA.modals.toast(t('owner.employees.required'));
              return;
            }
            FA.addEmployee(payload);
            FA.syncEmployeeToAuthAccount(FA.mockData.employees[0]);
            FA.modals.close();
            FA.modals.toast(t('owner.employees.saved'));
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openStaffEdit(empId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const actor =
        (FA.authService && FA.authService.getSession && FA.authService.getSession() && FA.authService.getSession().user) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession().user);

      const renderEdit = function (emp) {
        if (!emp) {
          FA.modals.toast(t('owner.users.missingStaff'));
          return;
        }
        const role = emp.role || (FA.primaryStaffRole && FA.primaryStaffRole(emp.roles)) || '—';
        if (!apiSession && (emp.isPrimaryOwner || role === 'owner' || role === 'co_owner')) {
          const body = `
          ${kvGrid([
            [t('col.name'), emp.name],
            [t('col.role'), FA.t('role.' + role)],
            [t('col.status'), FA.accessStatusLabel(emp.status)],
            [t('col.permissions'), t('owner.employees.fullAccess')],
          ])}
          <p class="muted">${escapeHtml(t('owner.users.ownerProtected'))}</p>
        `;
          FA.modals.open(t('owner.users.editTitle'), body);
          return;
        }

        if (apiSession) {
          const acadNames = (emp.academyIds || [])
            .map(function (id) {
              return FA.getAcademyName(id);
            })
            .join(', ');
          const canChangeRole =
            FA.canAssignRole &&
            (FA.canAssignRole(actor, 'coach') ||
              FA.canAssignRole(actor, 'admin') ||
              FA.canAssignRole(actor, 'co_owner'));
          const roleOptions = ['owner', 'co_owner', 'admin', 'coach']
            .filter(function (r) {
              if (!FA.canAssignRole) return r !== 'owner';
              return FA.canAssignRole(actor, r);
            })
            .map(function (r) {
              const selected = r === role ? ' selected' : '';
              return `<option value="${r}"${selected}>${escapeHtml(FA.t('role.' + r))}</option>`;
            })
            .join('');
          const roleField = canChangeRole
            ? `<label class="form-field">
              <span>${escapeHtml(t('owner.employees.changeRole'))}</span>
              <select name="role" id="staff-edit-role" required>${roleOptions}</select>
            </label>`
            : kvGrid([[t('col.role'), FA.t('role.' + role)]]);

          let permsBlock = '';
          if (role === 'owner' || role === 'co_owner') {
            permsBlock = `<p class="muted">${escapeHtml(t('owner.employees.fullAccess'))}</p>`;
          } else if (role === 'admin') {
            const uiMap = emp.permissionsUi || FA.uiPermissionMapFromApi(emp.permissions) || {};
            const rows = FA.ADMIN_UI_PERM_ROWS.map(function (row) {
              const allowed = row.keys.every(function (key) {
                return uiMap[key];
              });
              return `
              <label class="check-row">
                <input type="checkbox" name="permrow_${row.id}" value="1"${allowed ? ' checked' : ''} />
                <span>${escapeHtml(FA.t('permUi.' + row.id))}</span>
              </label>
            `;
            }).join('');
            permsBlock = `
            <fieldset class="form-fieldset">
              <legend>${escapeHtml(t('owner.employees.permissions'))}</legend>
              <div class="perm-grid">${rows}</div>
            </fieldset>
          `;
          } else if (role === 'coach') {
            const have = {};
            (emp.permissions || []).forEach(function (p) {
              const code = typeof p === 'string' ? p : p && p.code;
              if (code) have[code] = true;
            });
            const rows = (FA.COACH_ASSIGNABLE_PERMS || []).map(function (code) {
              return `
              <label class="check-row">
                <input type="checkbox" name="apiperm_${code}" value="1"${have[code] ? ' checked' : ''} />
                <span>${escapeHtml(code)}</span>
              </label>
            `;
            }).join('');
            permsBlock = `
            <fieldset class="form-fieldset">
              <legend>${escapeHtml(t('owner.employees.permissions'))}</legend>
              <div class="perm-grid">${rows}</div>
            </fieldset>
          `;
          } else {
            permsBlock = `<p class="muted">${escapeHtml(t('owner.users.roleFixedPerms'))}</p>`;
          }
          const blockBtn =
            role === 'owner' || role === 'co_owner'
              ? ''
              : emp.status === 'blocked'
                ? `<button type="button" class="btn" id="staff-unblock-btn">${escapeHtml(t('owner.users.restore'))}</button>`
                : `<button type="button" class="btn btn--ghost" id="staff-block-btn">${escapeHtml(t('owner.users.block'))}</button>`;
          const body = `
          <form class="expense-form" id="staff-edit-form">
            ${kvGrid([
              [t('col.name'), emp.name],
              [t('col.email'), emp.email || '—'],
              [t('col.status'), FA.accessStatusLabel(emp.status)],
              [t('col.academies'), acadNames || '—'],
            ])}
            ${roleField}
            ${permsBlock}
            <label class="form-field">
              <span>${escapeHtml(t('owner.employees.setPassword'))}</span>
              <input name="newPassword" type="password" minlength="8" autocomplete="new-password" placeholder="••••••••" />
            </label>
          </form>
          <div class="app-actions">${blockBtn}</div>
        `;
          const footer = `
          <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
          <button type="submit" form="staff-edit-form" class="btn">${escapeHtml(t('owner.users.saveChanges'))}</button>
        `;
          FA.modals.open(t('owner.users.editTitle'), body, {
            footerHtml: footer,
            onBind: function (host) {
              const form = host.querySelector('#staff-edit-form');
              const blockBtnEl = host.querySelector('#staff-block-btn');
              const unblockBtnEl = host.querySelector('#staff-unblock-btn');
              const orgId =
                (emp.organizationIds && emp.organizationIds[0]) ||
                (FA.toOrganizationId && emp.academyIds && emp.academyIds[0]
                  ? FA.toOrganizationId(emp.academyIds[0])
                  : null);

              function refreshEdit() {
                FA.employeesApi.get(emp.id).then(function (updated) {
                  FA.modals.openStaffEdit(updated.id);
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                });
              }

              if (blockBtnEl) {
                blockBtnEl.addEventListener('click', function () {
                  FA.employeesApi
                    .setStatus(emp.id, 'blocked')
                    .then(function () {
                      FA.modals.toast(t('owner.users.blockedToast'));
                      FA._livePeopleKey = null;
                      refreshEdit();
                    })
                    .catch(function (err) {
                      FA.modals.toast((err && err.message) || t('api.error'));
                    });
                });
              }
              if (unblockBtnEl) {
                unblockBtnEl.addEventListener('click', function () {
                  FA.employeesApi
                    .setStatus(emp.id, 'active')
                    .then(function () {
                      FA.modals.toast(t('owner.users.restoredToast'));
                      FA._livePeopleKey = null;
                      refreshEdit();
                    })
                    .catch(function (err) {
                      FA.modals.toast((err && err.message) || t('api.error'));
                    });
                });
              }
              if (!form) return;
              form.addEventListener('submit', function (event) {
                event.preventDefault();
                const fd = new FormData(form);
                const newPassword = String(fd.get('newPassword') || '');
                const nextRole = String(fd.get('role') || role);
                const tasks = [];
                let roleChanged = false;

                if (canChangeRole && nextRole && nextRole !== role) {
                  if (!window.confirm(t('owner.employees.roleConfirm'))) return;
                  if (FA.canAssignRole && !FA.canAssignRole(actor, nextRole)) {
                    FA.modals.toast(t('owner.employees.roleForbidden'));
                    return;
                  }
                  roleChanged = true;
                  tasks.push(FA.employeesApi.setRole(emp.id, nextRole));
                }

                if (newPassword) {
                  if (newPassword.length < 8) {
                    FA.modals.toast(t('owner.employees.passwordShort'));
                    return;
                  }
                  tasks.push(FA.employeesApi.setPassword(emp.id, newPassword));
                }

                if (!roleChanged && (role === 'admin' || role === 'coach') && orgId) {
                  let codes = [];
                  if (role === 'admin') {
                    const permissionsUi = {};
                    FA.PERMISSION_KEYS.forEach(function (key) {
                      permissionsUi[key] = false;
                    });
                    FA.ADMIN_UI_PERM_ROWS.forEach(function (row) {
                      const on = fd.get('permrow_' + row.id) === '1';
                      row.keys.forEach(function (key) {
                        permissionsUi[key] = on;
                      });
                    });
                    codes = FA.apiPermissionCodesFromUiMap(permissionsUi);
                  } else {
                    codes = (FA.COACH_ASSIGNABLE_PERMS || []).filter(function (code) {
                      return fd.get('apiperm_' + code) === '1';
                    });
                  }
                  tasks.push(FA.employeesApi.replacePermissions(emp.id, orgId, codes));
                }

                if (!tasks.length) {
                  FA.modals.close();
                  return;
                }

                Promise.all(tasks)
                  .then(function () {
                    FA.modals.toast(
                      roleChanged
                        ? t('owner.employees.roleUpdated')
                        : newPassword
                          ? t('owner.employees.passwordUpdated')
                          : t('owner.users.savedToast'),
                    );
                    FA.modals.close();
                    FA._livePeopleKey = null;
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                  })
                  .catch(function (err) {
                    const msg = (err && err.message) || t('api.error');
                    FA.modals.toast(msg);
                  });
              });
            },
          });
          return;
        }

        const academyChecks = (FA.getAssignableAcademies ? FA.getAssignableAcademies(actor) : [])
          .map(function (a) {
            const checked = (emp.academyIds || []).indexOf(a.id) !== -1 ? ' checked' : '';
            return `
            <label class="check-row">
              <input type="checkbox" name="academyIds" value="${escapeHtml(a.id)}"${checked} />
              <span>${escapeHtml(FA.academyOptionLabel(a.id))}</span>
            </label>
          `;
          })
          .join('');

        let permsBlock = '';
        if (emp.role === 'admin') {
          const rows = FA.ADMIN_UI_PERM_ROWS.map(function (row) {
            const allowed = row.keys.every(function (key) {
              return emp.permissions && emp.permissions[key];
            });
            return `
            <label class="check-row">
              <input type="checkbox" name="permrow_${row.id}" value="1"${allowed ? ' checked' : ''} />
              <span>${escapeHtml(FA.t('permUi.' + row.id))}</span>
            </label>
          `;
          }).join('');
          permsBlock = `
          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.employees.permissions'))}</legend>
            <div class="perm-grid">${rows}</div>
          </fieldset>
        `;
        } else {
          permsBlock = `<p class="muted">${escapeHtml(t('owner.users.roleFixedPerms'))}</p>`;
        }

        const blockBtn =
          emp.status === 'blocked'
            ? `<button type="button" class="btn" id="staff-unblock-btn">${escapeHtml(t('owner.users.restore'))}</button>`
            : `<button type="button" class="btn btn--ghost" id="staff-block-btn">${escapeHtml(t('owner.users.block'))}</button>`;

        const body = `
        <form class="expense-form" id="staff-edit-form">
          ${kvGrid([
            [t('col.name'), emp.name],
            [t('col.role'), FA.t('role.' + emp.role)],
            [t('col.status'), FA.accessStatusLabel(emp.status)],
          ])}
          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.employees.academies'))}</legend>
            ${academyChecks}
          </fieldset>
          ${permsBlock}
        </form>
        <div class="app-actions">${blockBtn}</div>
      `;
        const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="staff-edit-form" class="btn">${escapeHtml(t('owner.users.saveChanges'))}</button>
      `;
        FA.modals.open(t('owner.users.editTitle'), body, {
          footerHtml: footer,
          onBind: function (host) {
            const form = host.querySelector('#staff-edit-form');
            const blockBtnEl = host.querySelector('#staff-block-btn');
            const unblockBtnEl = host.querySelector('#staff-unblock-btn');

            if (blockBtnEl) {
              blockBtnEl.addEventListener('click', function () {
                const res = FA.setEmployeeStatus(actor, emp.id, 'blocked');
                if (!res.ok) {
                  FA.modals.toast(t(res.errorKey));
                  return;
                }
                FA.modals.toast(t('owner.users.blockedToast'));
                FA.modals.openStaffEdit(emp.id);
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
              });
            }
            if (unblockBtnEl) {
              unblockBtnEl.addEventListener('click', function () {
                const res = FA.setEmployeeStatus(actor, emp.id, 'active');
                if (!res.ok) {
                  FA.modals.toast(t(res.errorKey));
                  return;
                }
                FA.modals.toast(t('owner.users.restoredToast'));
                FA.modals.openStaffEdit(emp.id);
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
              });
            }

            if (!form) return;
            form.addEventListener('submit', function (event) {
              event.preventDefault();
              const fd = new FormData(form);
              const academyIds = fd.getAll('academyIds').map(String);
              if (!academyIds.length) {
                FA.modals.toast(t('owner.employees.academyRequired'));
                return;
              }
              emp.academyIds = academyIds;
              if (emp.role === 'admin') {
                const permissions = {};
                FA.PERMISSION_KEYS.forEach(function (key) {
                  permissions[key] = false;
                });
                FA.ADMIN_UI_PERM_ROWS.forEach(function (row) {
                  const on = fd.get('permrow_' + row.id) === '1';
                  row.keys.forEach(function (key) {
                    permissions[key] = on;
                  });
                });
                FA.updateEmployeePermissions(emp.id, permissions, academyIds);
              } else {
                FA.syncEmployeeToAuthAccount(emp);
              }
              FA.modals.toast(t('owner.users.savedToast'));
              FA.modals.close();
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            });
          },
        });
      };

      if (apiSession && FA.employeesApi && FA.employeesApi.get) {
        const cached = FA.getEmployeeById(empId);
        if (cached) {
          renderEdit(cached);
          return;
        }
        FA.employeesApi
          .get(empId)
          .then(function (emp) {
            renderEdit(emp);
          })
          .catch(function () {
            FA.modals.toast(t('owner.users.missingStaff'));
          });
        return;
      }

      renderEdit(FA.getEmployeeById(empId));
    },

    openParentAccess(parentId) {
      const t = FA.t;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      const cached = FA.getParentById(parentId);

      function childName(c) {
        if (!c) return '—';
        return c.name || ((c.firstName || '') + ' ' + (c.lastName || '')).trim() || c.id;
      }

      function renderBody(parent) {
        const academyNames = (parent.academyIds || [])
          .map(function (id) {
            return FA.getAcademyName ? FA.getAcademyName(id) : id;
          })
          .filter(Boolean)
          .join(', ');

        const linkedKids = Array.isArray(parent.children) && parent.children.length
          ? parent.children
          : (parent.childIds || []).map(function (id) {
              return FA.getChildById(id) || { id: id, name: id };
            });

        const kidsHtml = linkedKids.length
          ? `<ul class="parent-children-list">${linkedKids
              .map(function (c) {
                const statusLabel = FA.accessStatusLabel
                  ? FA.accessStatusLabel(c.status || 'active')
                  : c.status || '—';
                return `<li>
                  <strong>${escapeHtml(childName(c))}</strong>
                  <span class="muted"> · ${escapeHtml(c.groupName || t('common.noData'))}</span>
                  <span class="muted"> · ${escapeHtml(c.coachName || '—')}</span>
                  <span class="muted"> · ${escapeHtml(statusLabel)}</span>
                  <button type="button" class="btn btn--ghost btn--small" data-unlink-child="${escapeHtml(
                    c.id,
                  )}">${escapeHtml(t('owner.users.unlinkChild'))}</button>
                </li>`;
              })
              .join('')}</ul>`
          : `<p class="muted">${escapeHtml(t('common.noData'))}</p>`;

        const linkedIds = parent.childIds || linkedKids.map(function (c) {
          return c.id;
        });
        const allChildren = apiSession
          ? FA.liveStore && Array.isArray(FA.liveStore.childrenList)
            ? FA.liveStore.childrenList
            : []
          : FA.mockData.children || [];
        const unlinked = allChildren.filter(function (c) {
          return linkedIds.indexOf(c.id) === -1;
        });
        const linkOptions = unlinked
          .map(function (c) {
            return `<option value="${escapeHtml(c.id)}">${escapeHtml(childName(c))}</option>`;
          })
          .join('');

        const waiting =
          parent.status === 'invited'
            ? `<p class="muted">${escapeHtml(t('owner.users.awaitingRegistration'))}</p>`
            : '';

        return `
          ${kvGrid([
            [t('owner.users.parentName'), parent.name],
            [t('col.email'), parent.email || '—'],
            [t('owner.users.parentPhone'), parent.phone || '—'],
            [t('col.academy'), academyNames || '—'],
            [t('col.status'), FA.accessStatusLabel(parent.status)],
          ])}
          ${waiting}
          <section class="child-block">
            <h4>${escapeHtml(t('col.children'))}</h4>
            ${kidsHtml}
          </section>
          <div class="app-actions">
            <button type="button" class="btn" id="parent-invite-btn">${escapeHtml(
              parent.status === 'active'
                ? t('owner.users.openAccess')
                : parent.status === 'invited'
                  ? t('owner.users.reinvite')
                  : t('owner.users.invite'),
            )}</button>
            ${
              parent.status === 'blocked'
                ? `<button type="button" class="btn" id="parent-restore-btn">${escapeHtml(t('owner.users.restore'))}</button>`
                : `<button type="button" class="btn btn--ghost" id="parent-block-btn">${escapeHtml(t('owner.users.block'))}</button>`
            }
          </div>
          <section class="child-block">
            <h4>${escapeHtml(t('owner.users.linkChild'))}</h4>
            <div class="inline-controls">
              <select id="parent-link-child">${
                linkOptions || `<option value="">${escapeHtml(t('common.noData'))}</option>`
              }</select>
              <button type="button" class="btn btn--ghost" id="parent-link-btn">${escapeHtml(
                t('owner.users.linkChild'),
              )}</button>
            </div>
          </section>
        `;
      }

      function bindActions(host, parent) {
        const invite = host.querySelector('#parent-invite-btn');
        const block = host.querySelector('#parent-block-btn');
        const restore = host.querySelector('#parent-restore-btn');
        const linkBtn = host.querySelector('#parent-link-btn');

        function afterMutate() {
          FA._livePeopleKey = null;
          FA.modals.openParentAccess(parent.id);
          if (typeof FA.refreshApp === 'function') FA.refreshApp();
        }

        function apiErr(err) {
          const msg =
            (err && err.message) ||
            (err && err.errorKey && t(err.errorKey)) ||
            t('api.error');
          FA.modals.toast(msg);
        }

        if (invite) {
          invite.addEventListener('click', function () {
            if (apiSession && FA.parentsApi && FA.parentsApi.openAccess) {
              FA.parentsApi
                .openAccess(parent.id)
                .then(function () {
                  FA.modals.toast(t('owner.users.inviteSent'));
                  afterMutate();
                })
                .catch(apiErr);
              return;
            }
            const res = FA.inviteParent(parent.id);
            if (!res.ok) {
              FA.modals.toast(t(res.errorKey));
              return;
            }
            FA.modals.toast(t('owner.users.inviteSent'));
            afterMutate();
          });
        }
        if (block) {
          block.addEventListener('click', function () {
            if (apiSession && FA.parentsApi && FA.parentsApi.update) {
              FA.parentsApi
                .update(parent.id, { status: 'blocked' })
                .then(function () {
                  FA.modals.toast(t('owner.users.blockedToast'));
                  afterMutate();
                })
                .catch(apiErr);
              return;
            }
            FA.setParentStatus(parent.id, 'blocked');
            FA.modals.toast(t('owner.users.blockedToast'));
            afterMutate();
          });
        }
        if (restore) {
          restore.addEventListener('click', function () {
            if (apiSession && FA.parentsApi && FA.parentsApi.update) {
              FA.parentsApi
                .update(parent.id, { status: 'active' })
                .then(function () {
                  FA.modals.toast(t('owner.users.restoredToast'));
                  afterMutate();
                })
                .catch(apiErr);
              return;
            }
            FA.setParentStatus(parent.id, 'active');
            FA.modals.toast(t('owner.users.restoredToast'));
            afterMutate();
          });
        }
        if (linkBtn) {
          linkBtn.addEventListener('click', function () {
            const select = host.querySelector('#parent-link-child');
            const childId = select && select.value;
            if (!childId) return;
            if (apiSession && FA.parentsApi && FA.parentsApi.linkChild) {
              FA.parentsApi
                .linkChild(parent.id, childId)
                .then(function () {
                  FA.modals.toast(t('owner.users.linkedToast'));
                  afterMutate();
                })
                .catch(apiErr);
              return;
            }
            const res = FA.linkChildToParent(parent.id, childId);
            if (!res.ok) {
              FA.modals.toast(t(res.errorKey));
              return;
            }
            FA.modals.toast(t('owner.users.linkedToast'));
            afterMutate();
          });
        }
        host.querySelectorAll('[data-unlink-child]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const childId = btn.getAttribute('data-unlink-child');
            if (!childId) return;
            if (!window.confirm(t('owner.users.unlinkChildConfirm'))) return;
            if (apiSession && FA.parentsApi && FA.parentsApi.unlinkChild) {
              FA.parentsApi
                .unlinkChild(parent.id, childId)
                .then(function () {
                  FA.modals.toast(t('owner.users.unlinkedToast'));
                  afterMutate();
                })
                .catch(apiErr);
              return;
            }
            const parentRec = FA.getParentById(parent.id);
            if (parentRec && Array.isArray(parentRec.childIds)) {
              parentRec.childIds = parentRec.childIds.filter(function (id) {
                return id !== childId;
              });
            }
            const child = FA.getChildById(childId);
            if (child && child.parentId === parent.id) {
              child.parentId = null;
              child.parentName = null;
            }
            FA.modals.toast(t('owner.users.unlinkedToast'));
            afterMutate();
          });
        });
      }

      function show(parent) {
        if (!parent) {
          FA.modals.toast(t('owner.users.missingParent'));
          return;
        }
        FA.modals.open(t('owner.users.manageAccess'), renderBody(parent), {
          onBind: function (host) {
            bindActions(host, parent);
          },
        });
      }

      if (apiSession && FA.parentsApi && FA.parentsApi.get) {
        const loading = `
          <p class="boot" role="status">${escapeHtml(t('api.loading'))}</p>
        `;
        this.open(t('owner.users.manageAccess'), loading);
        FA.parentsApi
          .get(parentId)
          .then(function (parent) {
            show(parent || cached);
          })
          .catch(function () {
            if (cached) show(cached);
            else FA.modals.toast(t('api.error'));
          });
        return;
      }

      show(cached);
    },

    openCreateParent(academyId) {
      const t = FA.t;
      const escapeHtml = FA.ui.escapeHtml;
      const apiSession =
        FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
      if (!apiSession || !FA.parentsApi || !FA.parentsApi.create) {
        this.toast(t('api.error'));
        return;
      }
      const orgId = FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId;
      if (!orgId) {
        this.toast(t('api.error'));
        return;
      }

      const loading = `
        <p class="boot" role="status">${escapeHtml(t('api.loading'))}</p>
      `;
      this.open(t('owner.users.createParent'), loading);

      const loadChildren =
        FA.childrenApi && FA.childrenApi.list
          ? FA.childrenApi.list({ organizationId: orgId, limit: 100 })
          : Promise.resolve({ items: [] });

      loadChildren
        .then((res) => {
          const items = (res && (res.items || res.data)) || [];
          const childOptions = items
            .filter(function (c) {
              return c && c.id && c.status !== 'archived';
            })
            .map(function (c) {
              const label = escapeHtml(
                c.name ||
                  [c.firstName || '', c.lastName || ''].filter(Boolean).join(' ') ||
                  c.id,
              );
              return `<option value="${escapeHtml(c.id)}">${label}</option>`;
            })
            .join('');

          const body = `
            <form class="parent-create-form" id="parent-create-form">
              <label class="form-field">
                <span>${escapeHtml(t('owner.users.parentFirstName'))}</span>
                <input name="firstName" type="text" required maxlength="100" />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.users.parentLastName'))}</span>
                <input name="lastName" type="text" required maxlength="100" />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('col.email'))}</span>
                <input name="email" type="email" required maxlength="200" />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.users.parentPhone'))}</span>
                <input name="phone" type="text" maxlength="50" />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.users.temporaryPassword'))}</span>
                <div class="password-reveal">
                  <input name="temporaryPassword" id="parent-temp-password" type="password" required minlength="8" maxlength="200" autocomplete="new-password" />
                  <button type="button" class="btn btn--ghost" id="parent-temp-password-toggle" aria-pressed="false">${escapeHtml(
                    t('owner.users.showPassword'),
                  )}</button>
                </div>
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.users.linkChildren'))}</span>
                <select name="childIds" id="parent-create-children" multiple size="6">
                  ${childOptions || `<option disabled value="">${escapeHtml(t('owner.users.noChildren'))}</option>`}
                </select>
              </label>
              <button type="submit" class="btn">${escapeHtml(t('owner.users.createParent'))}</button>
            </form>
          `;
          this.open(t('owner.users.createParent'), body, {
            onBind: (host) => {
              const toggle = host.querySelector('#parent-temp-password-toggle');
              const pwdInput = host.querySelector('#parent-temp-password');
              if (toggle && pwdInput) {
                toggle.addEventListener('click', function () {
                  const show = pwdInput.type === 'password';
                  pwdInput.type = show ? 'text' : 'password';
                  toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
                  toggle.textContent = show
                    ? t('owner.users.hidePassword')
                    : t('owner.users.showPassword');
                });
              }
              const form = host.querySelector('#parent-create-form');
              if (!form) return;
              form.addEventListener('submit', (event) => {
                event.preventDefault();
                const fd = new FormData(form);
                const childSelect = form.querySelector('#parent-create-children');
                const childIds = childSelect
                  ? Array.prototype.slice
                      .call(childSelect.selectedOptions || [])
                      .map(function (o) {
                        return o.value;
                      })
                      .filter(Boolean)
                  : [];
                const temporaryPassword = String(fd.get('temporaryPassword') || '');
                const email = String(fd.get('email') || '').trim();
                const payload = {
                  organizationId: orgId,
                  firstName: String(fd.get('firstName') || '').trim(),
                  lastName: String(fd.get('lastName') || '').trim(),
                  email: email || null,
                  phone: String(fd.get('phone') || '').trim() || null,
                  temporaryPassword: temporaryPassword,
                  childIds: childIds,
                };
                FA.parentsApi
                  .create(payload)
                  .then(function () {
                    FA._livePeopleKey = null;
                    const confirmBody = `
                      <div class="parent-create-result" id="parent-create-result">
                        <p>${escapeHtml(t('owner.users.parentCreated'))}</p>
                        <p><strong>${escapeHtml(t('col.email'))}:</strong> <span id="parent-created-email">${escapeHtml(
                          email,
                        )}</span></p>
                        <p><strong>${escapeHtml(t('owner.users.temporaryPassword'))}:</strong> <span id="parent-created-temp">${escapeHtml(
                          temporaryPassword,
                        )}</span></p>
                        <button type="button" class="btn" id="parent-copy-credentials">${escapeHtml(
                          t('owner.users.copyCredentials'),
                        )}</button>
                      </div>
                    `;
                    // Do not keep password in long-lived app state — only in this modal DOM.
                    FA.modals.open(t('owner.users.createParent'), confirmBody, {
                      onBind: function (resultHost) {
                        const copyBtn = resultHost.querySelector('#parent-copy-credentials');
                        if (!copyBtn) return;
                        copyBtn.addEventListener('click', function () {
                          const text =
                            t('col.email') +
                            ': ' +
                            email +
                            '\n' +
                            t('owner.users.temporaryPassword') +
                            ': ' +
                            temporaryPassword;
                          const done = function () {
                            FA.modals.toast(t('owner.users.copied'));
                          };
                          if (navigator.clipboard && navigator.clipboard.writeText) {
                            navigator.clipboard.writeText(text).then(done).catch(done);
                          } else {
                            done();
                          }
                        });
                      },
                      onClose: function () {
                        if (typeof FA.refreshApp === 'function') FA.refreshApp();
                      },
                    });
                  })
                  .catch(function (err) {
                    const msg =
                      err && err.status === 409
                        ? t('owner.users.emailExists')
                        : (err && err.message) || t('api.error');
                    FA.modals.toast(msg);
                  });
              });
            },
          });
        })
        .catch(function () {
          FA.modals.toast(t('api.error'));
        });
    },

    openExpenseForm(expenseId) {
      const t = FA.t;
      const today = formTodayIso(
        !!(FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated()),
      );
      const auth =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const user = auth && auth.user;
      const academyId = user ? FA.getSelectedAcademyId(user) : null;
      if (academyId && FA.assertAcademyOperational && !FA.assertAcademyOperational(academyId).ok) {
        this.toast(t('owner.academies.suspendedToast'));
        return;
      }
      const existing = expenseId ? FA.getExpenseById(expenseId) : null;
      const isEdit = !!(existing && existing.id);
      const options = FA.EXPENSE_CATEGORIES.map(function (code) {
        const selected = existing && existing.category === code ? ' selected' : '';
        return `<option value="${escapeHtml(code)}"${selected}>${escapeHtml(
          FA.expenseCategoryLabel(code),
        )}</option>`;
      }).join('');

      const body = `
        <form class="expense-form" id="expense-form">
          <label class="form-field">
            <span>${escapeHtml(t('owner.expenses.name'))}</span>
            <input name="title" type="text" required value="${escapeHtml(
              (existing && (existing.title || existing.description)) || '',
            )}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.expenses.category'))}</span>
            <select name="category" required>${options}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.expenses.amount'))}</span>
            <input name="amount" type="number" min="1" step="1" required value="${escapeHtml(
              existing && existing.amount != null ? String(existing.amount) : '',
            )}" />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.expenses.date'))}</span>
            <input name="date" type="date" value="${escapeHtml(
              (existing && (existing.date || existing.expenseDate)) || today,
            )}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('owner.expenses.comment'))}</span>
            <textarea name="comment" rows="3">${escapeHtml(
              (existing && (existing.comment || existing.description)) || '',
            )}</textarea>
          </label>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="expense-form" class="btn">${escapeHtml(
          isEdit ? t('common.save') : t('common.add'),
        )}</button>
      `;

      this.open(isEdit ? t('owner.expenses.editTitle') || t('owner.expenses.formTitle') : t('owner.expenses.formTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#expense-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const title = String(fd.get('title') || '').trim();
            const category = String(fd.get('category') || '');
            const amount = Number(fd.get('amount'));
            const date = String(fd.get('date') || today);
            const comment = String(fd.get('comment') || '').trim();

            if (!title || !category || !Number.isFinite(amount) || amount <= 0) {
              FA.modals.toast(t('owner.expenses.required'));
              return;
            }

            const description = comment && comment !== title ? title + ' — ' + comment : title;
            const orgId =
              (existing && existing.organizationId) ||
              (FA.toOrganizationId ? FA.toOrganizationId(academyId) : null);

            if (FA.expensesApi && user) {
              const request = isEdit
                ? FA.expensesApi.update(existing.id, {
                    category: category,
                    amount: amount,
                    description: description,
                    expenseDate: date,
                  })
                : FA.expensesApi.create({
                    organizationId: orgId,
                    category: category,
                    amount: amount,
                    description: description,
                    expenseDate: date,
                  });
              request
                .then(function () {
                  FA._livePeopleKey = null;
                  FA.modals.close();
                  FA.modals.toast(t('owner.expenses.saved'));
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
              return;
            }

            const expResult = FA.addExpense({ title, category, amount, date, comment });
            if (expResult && expResult.ok === false) {
              FA.modals.toast(t(expResult.errorKey || 'denied.noAccess'));
              return;
            }
            FA.modals.close();
            FA.modals.toast(t('owner.expenses.saved'));
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openExpense(expenseId) {
      const t = FA.t;
      const renderCard = function (expense) {
        if (!expense) {
          FA.modals.toast(t('api.notFound'));
          return;
        }
        const auth =
          (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
          (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
        const viewer = auth && auth.user;
        const canManage =
          viewer &&
          (viewer.role === 'owner' ||
            viewer.role === 'co_owner' ||
            FA.can(viewer, 'expenses', expense.academyId));
        const isCancelled = (expense.status || 'active') === 'cancelled';
        const canEdit = canManage && !isCancelled;
        const canCancel = canManage && !isCancelled;

        const body = `
        <div class="child-card">
          ${kvGrid([
            [t('owner.expenses.name'), expense.title || expense.description || '—'],
            [t('owner.expenses.category'), FA.expenseCategoryLabel(expense.category)],
            [t('owner.expenses.amount'), FA.formatMoney(expense.amount)],
            [t('owner.expenses.date'), expense.date || expense.expenseDate || '—'],
            [
              t('col.status'),
              isCancelled
                ? t('owner.expenses.statusCancelled')
                : t('owner.expenses.statusActive'),
            ],
            [t('owner.expenses.comment'), expense.comment || expense.description || '—'],
            [t('col.receivedBy'), expense.createdByName || FA.getReceiverName(expense.createdBy)],
          ])}
        </div>
      `;

        const footerParts = [];
        if (canEdit) {
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="expense-edit-btn">${escapeHtml(
              t('owner.expenses.editTitle'),
            )}</button>`,
          );
        }
        if (canCancel) {
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="expense-cancel-btn">${escapeHtml(
              t('owner.expenses.cancel'),
            )}</button>`,
          );
        }
        footerParts.push(
          `<button type="button" class="btn" data-modal-close="1">${escapeHtml(t('common.close'))}</button>`,
        );

        FA.modals.open(t('owner.expenses.title'), body, {
          footerHtml: footerParts.join(''),
          onBind: function (host) {
            const editBtn = host.querySelector('#expense-edit-btn');
            if (editBtn) {
              editBtn.addEventListener('click', function () {
                FA.modals.openExpenseForm(expense.id);
              });
            }
            const cancelBtn = host.querySelector('#expense-cancel-btn');
            if (cancelBtn) {
              cancelBtn.addEventListener('click', function () {
                if (!window.confirm(t('owner.expenses.cancelConfirm'))) return;
                if (!(FA.expensesApi && FA.expensesApi.cancel)) {
                  FA.modals.toast(t('api.error'));
                  return;
                }
                FA.expensesApi
                  .cancel(expense.id)
                  .then(function () {
                    FA._livePeopleKey = null;
                    FA.modals.toast(t('owner.expenses.cancelDone'));
                    FA.modals.close();
                    if (typeof FA.refreshApp === 'function') FA.refreshApp();
                  })
                  .catch(function (err) {
                    FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                  });
              });
            }
          },
        });
      };

      const cached = FA.getExpenseById(expenseId);
      if (cached && cached._source === 'api') {
        renderCard(cached);
        if (FA.expensesApi && FA.expensesApi.get) {
          FA.expensesApi.get(expenseId).then(renderCard).catch(function () {});
        }
        return;
      }
      if (cached) {
        renderCard(cached);
        return;
      }
      if (FA.expensesApi && FA.expensesApi.get) {
        FA.expensesApi
          .get(expenseId)
          .then(renderCard)
          .catch(function () {
            FA.modals.toast(t('api.notFound'));
          });
        return;
      }
      this.toast(t('api.notFound'));
    },

    openAddChildForm(actor) {
      const t = FA.t;
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) || null;
      const user = actor || (session && session.user);
      const selectedAcademyId = (user && FA.getSelectedAcademyId(user)) || '';
      if (!user || !FA.canAddChild(user, selectedAcademyId)) {
        const ops =
          selectedAcademyId && FA.assertAcademyOperational
            ? FA.assertAcademyOperational(selectedAcademyId)
            : { ok: true };
        this.toast(t(!ops.ok ? ops.errorKey : 'denied.noAccess'));
        return;
      }

      const academyOptions = FA.getUserAcademyIds(user)
        .map(function (id) {
          const selected = id === selectedAcademyId ? ' selected' : '';
          return `<option value="${escapeHtml(id)}"${selected}>${escapeHtml(FA.getAcademyName(id))}</option>`;
        })
        .join('');

      const planOptions = [
        '12 тренировок / месяц',
        '8 тренировок / месяц',
        '16 тренировок / месяц',
        'Безлимит / месяц',
      ]
        .map(function (plan) {
          return `<option value="${escapeHtml(plan)}">${escapeHtml(plan)}</option>`;
        })
        .join('');

      const today = new Date().toISOString().slice(0, 10);

      const body = `
        <form class="expense-form child-add-form" id="add-child-form">
          <p class="muted" id="add-child-loading">${escapeHtml(t('api.loading'))}</p>
          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.children.sectionChild'))}</legend>
            <div class="form-grid-2">
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.firstName'))}</span>
                <input name="firstName" type="text" required autocomplete="off" />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.lastName'))}</span>
                <input name="lastName" type="text" required autocomplete="off" />
              </label>
            </div>
            <div class="form-grid-2">
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.birthDate'))}</span>
                <input name="birthDate" type="date" required />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.gender'))}</span>
                <select name="gender" required>
                  <option value="">${escapeHtml(t('common.select'))}</option>
                  <option value="male">${escapeHtml(t('gender.male'))}</option>
                  <option value="female">${escapeHtml(t('gender.female'))}</option>
                </select>
              </label>
            </div>
          </fieldset>

          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.children.sectionAcademy'))}</legend>
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.academy'))}</span>
              <select name="academyId" id="child-academy" required>${academyOptions}</select>
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.group'))}</span>
              <select name="groupId" id="child-group">
                <option value="">${escapeHtml(t('common.select'))}</option>
              </select>
            </label>
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.startDate'))}</span>
              <input name="startDate" type="date" value="${escapeHtml(today)}" required />
            </label>
          </fieldset>

          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.children.sectionParent'))}</legend>
            <div class="radio-row">
              <label class="check-row">
                <input type="radio" name="parentMode" value="existing" checked />
                <span>${escapeHtml(t('owner.children.parentExisting'))}</span>
              </label>
              <label class="check-row">
                <input type="radio" name="parentMode" value="new" />
                <span>${escapeHtml(t('owner.children.parentNew'))}</span>
              </label>
            </div>
            <div id="child-parent-existing">
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.parentSelect'))}</span>
                <select name="parentId" id="child-parent-id">
                  <option value="">${escapeHtml(t('common.select'))}</option>
                </select>
              </label>
            </div>
            <div id="child-parent-new" hidden>
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.parentName'))}</span>
                <input name="parentName" type="text" autocomplete="off" />
              </label>
              <div class="form-grid-2">
                <label class="form-field">
                  <span>${escapeHtml(t('owner.children.parentPhone'))}</span>
                  <input name="parentPhone" type="tel" autocomplete="off" />
                </label>
                <label class="form-field">
                  <span>${escapeHtml(t('owner.children.parentEmail'))}</span>
                  <input name="parentEmail" type="email" autocomplete="off" />
                </label>
              </div>
            </div>
          </fieldset>

          <fieldset class="form-fieldset">
            <legend>${escapeHtml(t('owner.children.sectionSub'))}</legend>
            <label class="form-field">
              <span>${escapeHtml(t('owner.children.subPlan'))}</span>
              <select name="subPlan" required>
                <option value="">${escapeHtml(t('common.select'))}</option>
                ${planOptions}
              </select>
            </label>
            <div class="form-grid-2">
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.subPrice'))}</span>
                <input name="subPrice" type="number" min="0" step="1" value="30000" required />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.subSessions'))}</span>
                <input name="subSessions" type="number" min="1" step="1" value="12" required />
              </label>
            </div>
            <div class="form-grid-2">
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.subStart'))}</span>
                <input name="subStart" type="date" value="${escapeHtml(today)}" required />
              </label>
              <label class="form-field">
                <span>${escapeHtml(t('owner.children.subEnd'))}</span>
                <input name="subEnd" type="date" required />
              </label>
            </div>
          </fieldset>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="add-child-form" class="btn" id="add-child-submit">${escapeHtml(t('owner.children.submit'))}</button>
      `;

      this.open(t('owner.children.formTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#add-child-form');
          if (!form) return;
          const academySelect = host.querySelector('#child-academy');
          const groupSelect = host.querySelector('#child-group');
          const parentSelect = host.querySelector('#child-parent-id');
          const parentExisting = host.querySelector('#child-parent-existing');
          const parentNew = host.querySelector('#child-parent-new');
          const loadingEl = host.querySelector('#add-child-loading');
          const submitBtn = host.querySelector('#add-child-submit');

          function syncParentMode() {
            const mode = (form.querySelector('input[name="parentMode"]:checked') || {}).value || 'existing';
            if (parentExisting) parentExisting.hidden = mode !== 'existing';
            if (parentNew) parentNew.hidden = mode !== 'new';
            if (parentSelect) parentSelect.required = mode === 'existing';
            const nameInput = form.querySelector('[name="parentName"]');
            const phoneInput = form.querySelector('[name="parentPhone"]');
            if (nameInput) nameInput.required = mode === 'new';
            if (phoneInput) phoneInput.required = mode === 'new';
          }

          form.querySelectorAll('input[name="parentMode"]').forEach(function (radio) {
            radio.addEventListener('change', syncParentMode);
          });
          syncParentMode();

          const subEndInput = form.querySelector('[name="subEnd"]');
          const subStartInput = form.querySelector('[name="subStart"]');
          function defaultMonthEnd(fromIso) {
            const d = new Date(String(fromIso || today) + 'T00:00:00');
            if (Number.isNaN(d.getTime())) return '';
            d.setMonth(d.getMonth() + 1);
            return d.toISOString().slice(0, 10);
          }
          if (subEndInput && !subEndInput.value) subEndInput.value = defaultMonthEnd(today);

          async function reloadOptions() {
            const academyId = academySelect ? academySelect.value : selectedAcademyId;
            const orgId = FA.toOrganizationId(academyId);
            if (!orgId) return;
            if (loadingEl) loadingEl.hidden = false;
            try {
              const [groupsRes, parentsRes] = await Promise.all([
                FA.groupsApi.list({ organizationId: orgId, status: 'active', limit: 100 }),
                FA.parentsApi.list({ organizationId: orgId, limit: 100 }),
              ]);
              if (groupSelect) {
                const current = groupSelect.value;
                groupSelect.innerHTML =
                  `<option value="">${escapeHtml(t('common.select'))}</option>` +
                  (groupsRes.items || [])
                    .map(function (g) {
                      return `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`;
                    })
                    .join('');
                if (current) groupSelect.value = current;
              }
              if (parentSelect) {
                const current = parentSelect.value;
                parentSelect.innerHTML =
                  `<option value="">${escapeHtml(t('common.select'))}</option>` +
                  (parentsRes.items || [])
                    .map(function (p) {
                      return `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} · ${escapeHtml(
                        p.phone || '',
                      )}</option>`;
                    })
                    .join('');
                if (current) parentSelect.value = current;
              }
            } catch (err) {
              FA.modals.toast(t((err && err.errorKey) || 'api.error'));
            } finally {
              if (loadingEl) loadingEl.hidden = true;
            }
          }

          if (academySelect) academySelect.addEventListener('change', reloadOptions);
          reloadOptions();

          async function submitPayload(payload, confirmPhone) {
            const organizationId = FA.toOrganizationId(payload.academyId);
            const body = {
              organizationId: organizationId,
              firstName: payload.firstName,
              lastName: payload.lastName,
              birthDate: payload.birthDate || null,
              gender: payload.gender || null,
              parentMode: payload.parentMode,
              relationship: 'other',
              groupId: payload.groupId || undefined,
              confirmCreateDespitePhoneMatch: !!confirmPhone,
              createSubscription: true,
              subscription: {
                name: payload.subPlan,
                totalTrainings: payload.subSessions,
                price: payload.subPrice,
                startDate: payload.subStart,
                endDate: payload.subEnd,
              },
            };
            if (payload.parentMode === 'existing') body.parentId = payload.parentId;
            else {
              body.parentName = payload.parentName;
              body.parentPhone = payload.parentPhone;
              body.parentEmail = payload.parentEmail || null;
            }
            return FA.childrenApi.create(body);
          }

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const payload = {
              firstName: String(fd.get('firstName') || '').trim(),
              lastName: String(fd.get('lastName') || '').trim(),
              birthDate: String(fd.get('birthDate') || '').trim(),
              gender: String(fd.get('gender') || '').trim(),
              academyId: String(fd.get('academyId') || '').trim(),
              groupId: String(fd.get('groupId') || '').trim(),
              startDate: String(fd.get('startDate') || '').trim(),
              parentMode: String(fd.get('parentMode') || 'existing'),
              parentId: String(fd.get('parentId') || '').trim(),
              parentName: String(fd.get('parentName') || '').trim(),
              parentPhone: String(fd.get('parentPhone') || '').trim(),
              parentEmail: String(fd.get('parentEmail') || '').trim(),
              subPlan: String(fd.get('subPlan') || '').trim(),
              subPrice: Number(fd.get('subPrice')),
              subSessions: Number(fd.get('subSessions')),
              subStart: String(fd.get('subStart') || '').trim(),
              subEnd: String(fd.get('subEnd') || '').trim(),
            };
            if (submitBtn) submitBtn.disabled = true;
            submitPayload(payload, false)
              .then(function (child) {
                FA._livePeopleKey = null;
                FA.modals.close();
                FA.modals.toast(t('owner.children.saved'));
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
                FA.modals.openChild(child.id);
              })
              .catch(function (err) {
                if (submitBtn) submitBtn.disabled = false;
                const details = err && err.details;
                if (
                  err &&
                  err.status === 409 &&
                  details &&
                  (details.needsParentChoice || (err.payload && err.payload.error && err.payload.error.details))
                ) {
                  const createNew = window.confirm(t('owner.users.parentFoundConfirm'));
                  if (createNew) {
                    if (submitBtn) submitBtn.disabled = true;
                    submitPayload(payload, true)
                      .then(function (child) {
                        FA._livePeopleKey = null;
                        FA.modals.close();
                        FA.modals.toast(t('owner.children.saved'));
                        if (typeof FA.refreshApp === 'function') FA.refreshApp();
                        FA.modals.openChild(child.id);
                      })
                      .catch(function (e2) {
                        if (submitBtn) submitBtn.disabled = false;
                        FA.modals.toast(t((e2 && e2.errorKey) || 'api.error'));
                      });
                    return;
                  }
                  FA.modals.toast(t('owner.users.parentChoiceHint'));
                  return;
                }
                FA.modals.toast(t((err && err.errorKey) || 'api.error'));
              });
          });
        },
      });
    },

    openSubscription(subscriptionId) {
      const t = FA.t;

      const renderCard = function (sub) {
        if (!sub) {
          FA.modals.toast(t('pay.missingSub'));
          return;
        }
        FA.ensureSubscriptionPriceHistory(sub);
        if (FA.syncSubscriptionAttendance) FA.syncSubscriptionAttendance(sub.childId);
        const child = FA.getChildById(sub.childId);
        const summary = FA.getSubscriptionPaymentSummary(sub);
        const auth =
          (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
          (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
        const viewer = auth && auth.user;
        const academyId = sub.academyId || (child && child.academyId);
        const canPay = viewer && FA.canReceivePayment(viewer, academyId);
        const canEditPrice = viewer && FA.canEditSubscriptionPrice(viewer, academyId);
        const history = FA.getPaymentsForSubscription(sub.id);
        const priceHistory = (sub.priceHistory || []).slice().reverse();

        const historyHtml =
          history.length === 0
            ? `<p class="muted">${escapeHtml(t('pay.historyEmpty'))}</p>`
            : FA.ui.dataTable(
                [t('col.date'), t('col.amount'), t('col.payMethod'), t('col.receivedBy'), t('col.status')],
                history.map(function (p) {
                  return [
                    FA.ui.entityLink('payment', p.id, p.date),
                    FA.formatMoney(p.amount),
                    FA.payMethodLabel(p.method),
                    p.receivedByName || FA.getReceiverName(p.receivedBy),
                    FA.paymentRecordStatusLabel
                      ? FA.paymentRecordStatusLabel(p.status)
                      : p.status === 'refund' || p.status === 'refunded'
                        ? FA.payStatusLabel('refund')
                        : FA.t('payRecord.confirmed'),
                  ];
                }),
              );

        const priceHistoryHtml =
          priceHistory.length === 0
            ? `<p class="muted">—</p>`
            : `<ul class="pay-history">${priceHistory
                .map(function (row) {
                  const title =
                    row.type === 'created' ? t('pay.subCreated') : t('pay.priceChanged');
                  const detail =
                    row.type === 'created'
                      ? FA.formatMoney(row.newPrice)
                      : FA.formatMoney(row.oldPrice) + ' → ' + FA.formatMoney(row.newPrice);
                  return `
                <li class="pay-history__item">
                  <span>${escapeHtml(row.date || '')}</span>
                  <strong>${escapeHtml(title)}</strong>
                  <span>${escapeHtml(detail)}</span>
                  <span>${escapeHtml(FA.getReceiverName(row.changedBy))}</span>
                  <span class="muted">${escapeHtml(row.comment || row.reason || '')}</span>
                </li>`;
                })
                .join('')}</ul>`;

        const body = `
        <div class="child-card">
          ${kvGrid([
            [t('col.child'), (child && child.name) || sub.childName || sub.childId],
            [t('col.plan'), sub.plan || sub.name || FA.subscriptionSessionsLabel(sub)],
            [t('modal.child.totalTrainings'), String(sub.totalTrainings)],
            [
              t('modal.child.attended'),
              String(sub.usedTrainings != null ? sub.usedTrainings : sub.attended || 0),
            ],
            [t('modal.child.remaining'), String(sub.remainingTrainings)],
            [t('modal.child.subStart'), sub.startDate || '—'],
            [t('modal.child.subEnd'), sub.validUntil || sub.endDate || '—'],
            [t('col.status'), FA.statusLabel(sub.status)],
          ])}
          <p class="muted">${escapeHtml(t('pay.attendanceNote'))}</p>

          <section class="child-block child-block--pay">
            <div class="pay-section-head">
              <h4>${escapeHtml(t('pay.section'))}</h4>
              ${
                canEditPrice
                  ? `<button type="button" class="btn btn--ghost btn--sm" id="sub-edit-price">${escapeHtml(
                      t('pay.editPrice'),
                    )}</button>`
                  : ''
              }
            </div>
            ${FA.paymentAmountsBlockHtml(summary)}
          </section>

          <section class="child-block">
            <h4>${escapeHtml(t('pay.history'))}</h4>
            ${historyHtml}
          </section>
          <section class="child-block">
            <h4>${escapeHtml(t('pay.subHistory'))}</h4>
            ${priceHistoryHtml}
          </section>
        </div>
      `;

        const footerParts = [];
        if (canPay) {
          footerParts.push(
            `<button type="button" class="btn" id="sub-accept-pay">${escapeHtml(t('pay.accept'))}</button>`,
          );
        }
        footerParts.push(
          `<button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(
            t('common.close'),
          )}</button>`,
        );

        FA.modals.open(t('pay.subTitle') !== 'pay.subTitle' ? t('pay.subTitle') : t('nav.subscription'), body, {
          footerHtml: footerParts.join(''),
          onBind: function (host) {
            FA.bindEntityLinks(host);
            const editBtn = host.querySelector('#sub-edit-price');
            if (editBtn) {
              editBtn.addEventListener('click', function () {
                FA.modals.openEditSubscriptionPrice(sub.id);
              });
            }
            const payBtn = host.querySelector('#sub-accept-pay');
            if (payBtn) {
              payBtn.addEventListener('click', function () {
                FA.modals.openAcceptPayment(sub.id);
              });
            }
          },
        });
      };

      const cached = FA.getSubscriptionById(subscriptionId);
      if (cached && cached._source === 'api') {
        renderCard(cached);
        if (FA.subscriptionsApi && FA.subscriptionsApi.get) {
          FA.subscriptionsApi.get(subscriptionId).then(renderCard).catch(function () {});
        }
        if (FA.paymentsApi && FA.paymentsApi.list) {
          FA.paymentsApi
            .list({ subscriptionId: subscriptionId, limit: 100 })
            .then(function () {
              renderCard(FA.getSubscriptionById(subscriptionId) || cached);
            })
            .catch(function () {});
        }
        return;
      }
      if (cached) {
        renderCard(cached);
        return;
      }
      if (FA.subscriptionsApi && FA.subscriptionsApi.get) {
        FA.subscriptionsApi
          .get(subscriptionId)
          .then(renderCard)
          .catch(function () {
            FA.modals.toast(t('pay.missingSub'));
          });
        return;
      }
      this.toast(t('pay.missingSub'));
    },

    openAcceptPayment(subscriptionId) {
      const t = FA.t;
      const sub = FA.getSubscriptionById(subscriptionId);
      if (!sub) {
        this.toast(t('pay.missingSub'));
        return;
      }
      const child = FA.getChildById(sub.childId);
      const summary = FA.getSubscriptionPaymentSummary(sub);
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const actor = session && session.user;
      const academyId = sub.academyId || (child && child.academyId);
      if (!actor || !FA.canReceivePayment(actor, academyId)) {
        this.toast(t('denied.noAccess'));
        return;
      }
      if (summary.debt <= 0) {
        this.toast(t('pay.alreadyPaid'));
        return;
      }

      const today = formTodayIso(
        !!(FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated()),
      );
      const methodOptions = FA.PAYMENT_METHODS.map(function (code) {
        return `<option value="${code}">${escapeHtml(FA.payMethodLabel(code))}</option>`;
      }).join('');

      const body = `
        <form class="expense-form" id="accept-pay-form">
          <p class="muted">${escapeHtml(child ? child.name : sub.childId)} · ${escapeHtml(FA.subscriptionSessionsLabel(sub))}</p>
          ${FA.paymentAmountsBlockHtml(summary)}
          <label class="form-field">
            <span>${escapeHtml(t('pay.payingNow'))}</span>
            <input name="amount" type="number" min="1" max="${escapeHtml(String(summary.debt))}" step="1" value="${escapeHtml(
              String(summary.debt),
            )}" required />
          </label>
          <p class="muted" id="pay-over-hint" hidden></p>
          <label class="form-field">
            <span>${escapeHtml(t('pay.method'))}</span>
            <select name="method" required>${methodOptions}</select>
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('pay.date'))}</span>
            <input name="date" type="date" value="${escapeHtml(today)}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('pay.comment'))}</span>
            <textarea name="comment" rows="2" placeholder="${escapeHtml(t('pay.commentPh'))}"></textarea>
          </label>
          <p class="muted">${escapeHtml(t('pay.receivedByAuto'))}: <strong>${escapeHtml(actor.name)}</strong></p>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="accept-pay-form" class="btn" id="accept-pay-submit">${escapeHtml(t('pay.confirm'))}</button>
      `;

      this.open(t('pay.acceptTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#accept-pay-form');
          const amountInput = form && form.querySelector('[name="amount"]');
          const hint = host.querySelector('#pay-over-hint');
          const submitBtn = host.querySelector('#accept-pay-submit');

          function checkOver() {
            if (!amountInput || !hint || !submitBtn) return true;
            const amount = Number(amountInput.value);
            if (Number.isFinite(amount) && amount > summary.debt) {
              const over = amount - summary.debt;
              hint.hidden = false;
              hint.textContent = t('pay.overDebtExact').replace('{over}', FA.formatMoney(over));
              hint.classList.add('auth-error');
              submitBtn.disabled = true;
              return false;
            }
            hint.hidden = true;
            hint.textContent = '';
            submitBtn.disabled = false;
            return true;
          }

          if (amountInput) amountInput.addEventListener('input', checkOver);

          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!checkOver()) {
              FA.modals.toast(t('pay.overDebt'));
              return;
            }
            const fd = new FormData(form);
            const amount = Number(fd.get('amount'));
            const method = String(fd.get('method') || '');
            const date = String(fd.get('date') || '');
            const comment = String(fd.get('comment') || '');
            if (sub._source === 'api' && FA.paymentsApi && FA.paymentsApi.create) {
              const orgId =
                sub.organizationId ||
                (FA.toOrganizationId ? FA.toOrganizationId(academyId) : null);
              FA.paymentsApi
                .create({
                  organizationId: orgId,
                  subscriptionId: sub.id,
                  childId: sub.childId,
                  amount: amount,
                  method: method,
                  comment: comment || null,
                  paidAt: date ? date + 'T12:00:00.000Z' : undefined,
                })
                .then(function () {
                  FA._livePeopleKey = null;
                  FA.modals.toast(t('pay.saved'));
                  FA.modals.openSubscription(sub.id);
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
              return;
            }
            const result = FA.acceptPayment({
              subscriptionId: sub.id,
              amount: amount,
              method: method,
              date: date,
              comment: comment,
            });
            if (!result.ok) {
              if (result.over != null) {
                FA.modals.toast(t('pay.overDebtExact').replace('{over}', FA.formatMoney(result.over)));
              } else {
                FA.modals.toast(t(result.errorKey || 'pay.required'));
              }
              return;
            }
            FA.modals.toast(t('pay.saved'));
            FA.modals.openSubscription(sub.id);
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openEditSubscriptionPrice(subscriptionId) {
      const t = FA.t;
      const sub = FA.getSubscriptionById(subscriptionId);
      if (!sub) {
        this.toast(t('pay.missingSub'));
        return;
      }
      const child = FA.getChildById(sub.childId);
      const summary = FA.getSubscriptionPaymentSummary(sub);
      const session =
        (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
        (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
      const actor = session && session.user;
      const academyId = sub.academyId || (child && child.academyId);
      if (!actor || !FA.canEditSubscriptionPrice(actor, academyId)) {
        this.toast(t('denied.noAccess'));
        return;
      }

      const body = `
        <form class="expense-form" id="edit-sub-price-form">
          <p class="muted">${escapeHtml(child ? child.name : sub.childId)} · ${escapeHtml(FA.subscriptionSessionsLabel(sub))}</p>
          ${FA.paymentAmountsBlockHtml(summary)}
          <label class="form-field">
            <span>${escapeHtml(t('pay.currentPrice'))}</span>
            <input type="text" value="${escapeHtml(FA.formatMoney(summary.price))}" disabled />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('pay.newPrice'))}</span>
            <input name="newPrice" type="number" min="0" step="1" value="${escapeHtml(String(summary.price))}" required />
          </label>
          <label class="form-field">
            <span>${escapeHtml(t('pay.comment'))}</span>
            <textarea name="comment" rows="2" placeholder="${escapeHtml(t('pay.commentPh'))}"></textarea>
          </label>
        </form>
      `;

      const footer = `
        <button type="button" class="btn btn--ghost" data-modal-close="1">${escapeHtml(t('common.cancel'))}</button>
        <button type="submit" form="edit-sub-price-form" class="btn">${escapeHtml(t('common.save'))}</button>
      `;

      this.open(t('pay.editPriceTitle'), body, {
        footerHtml: footer,
        onBind: function (host) {
          const form = host.querySelector('#edit-sub-price-form');
          if (!form) return;
          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const fd = new FormData(form);
            const newPrice = fd.get('newPrice');
            const comment = fd.get('comment');
            if (sub._source === 'api' && FA.subscriptionsApi && FA.subscriptionsApi.changePrice) {
              FA.subscriptionsApi
                .changePrice(sub.id, newPrice, comment)
                .then(function () {
                  FA.modals.toast(t('pay.priceSaved'));
                  FA._livePeopleKey = null;
                  FA.modals.openSubscription(sub.id);
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                })
                .catch(function (err) {
                  FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                });
              return;
            }
            const result = FA.updateSubscriptionPrice(sub.id, newPrice, comment);
            if (!result.ok) {
              FA.modals.toast(t(result.errorKey || 'pay.priceRequired'));
              return;
            }
            FA.modals.toast(t('pay.priceSaved'));
            FA.modals.openSubscription(sub.id);
            if (typeof FA.refreshApp === 'function') FA.refreshApp();
          });
        },
      });
    },

    openPayment(paymentId) {
      const t = FA.t;

      const renderCard = function (payment) {
        if (!payment) {
          FA.modals.toast(t('pay.missingPayment'));
          return;
        }
        const child = FA.getChildById(payment.childId);
        const auth =
          (FA.authService && FA.authService.getSession && FA.authService.getSession()) ||
          (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
        const viewer = auth && auth.user;
        const canPay = viewer && FA.canReceivePayment(viewer, payment.academyId);
        const isRefunded = payment.status === 'refund' || payment.status === 'refunded';

        const body = `
        <div class="child-card">
          ${kvGrid([
            [t('col.date'), payment.date],
            [t('col.child'), child ? child.name : payment.childName || '—'],
            [t('col.parent'), child ? child.parentName : payment.parentName || '—'],
            [t('col.amount'), FA.formatMoney(payment.amount)],
            [t('pay.method'), FA.payMethodLabel(payment.method)],
            [t('pay.receivedBy'), payment.receivedByName || FA.getReceiverName(payment.receivedBy)],
            [
              t('col.status'),
              FA.paymentRecordStatusLabel
                ? FA.paymentRecordStatusLabel(payment.status)
                : isRefunded
                  ? FA.payStatusLabel('refund')
                  : FA.t('payRecord.confirmed'),
            ],
            [t('pay.comment'), payment.comment || '—'],
          ].concat(
            payment.refundedAt
              ? [
                  [t('pay.refundedAt'), payment.refundedAt],
                  [t('pay.refundedBy'), FA.getReceiverName(payment.refundedBy)],
                ]
              : [],
          ))}
        </div>
      `;

        const footerParts = [];
        if (child) {
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="pay-open-child">${escapeHtml(t('modal.app.openChild'))}</button>`,
          );
        }
        if (payment.subscriptionId) {
          footerParts.push(
            `<button type="button" class="btn btn--ghost" id="pay-open-sub">${escapeHtml(t('pay.openSub'))}</button>`,
          );
        }
        if (canPay && payment.status === 'confirmed') {
          footerParts.push(
            `<button type="button" class="btn" id="pay-refund-btn">${escapeHtml(t('pay.refund'))}</button>`,
          );
        }

        FA.modals.open(t('pay.detailTitle'), body, {
          footerHtml: footerParts.join(''),
          onBind: function (host) {
            const openChildBtn = host.querySelector('#pay-open-child');
            if (openChildBtn) {
              openChildBtn.addEventListener('click', function () {
                FA.modals.openChild(payment.childId);
              });
            }
            const openSubBtn = host.querySelector('#pay-open-sub');
            if (openSubBtn) {
              openSubBtn.addEventListener('click', function () {
                FA.modals.openSubscription(payment.subscriptionId);
              });
            }
            const refundBtn = host.querySelector('#pay-refund-btn');
            if (refundBtn) {
              refundBtn.addEventListener('click', function () {
                if (payment._source === 'api' && FA.paymentsApi && FA.paymentsApi.refund) {
                  FA.paymentsApi
                    .refund(payment.id)
                    .then(function () {
                      FA._livePeopleKey = null;
                      FA.modals.toast(t('pay.refundDone'));
                      FA.modals.openPayment(payment.id);
                      if (typeof FA.refreshApp === 'function') FA.refreshApp();
                    })
                    .catch(function (err) {
                      FA.modals.toast(t((err && err.errorKey) || 'api.error'));
                    });
                  return;
                }
                const note = window.prompt(t('pay.refundPrompt'), '') || '';
                const result = FA.refundPayment(payment.id, note);
                if (!result.ok) {
                  FA.modals.toast(t(result.errorKey || 'denied.noAccess'));
                  return;
                }
                FA.modals.toast(t('pay.refundDone'));
                FA.modals.openPayment(payment.id);
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
              });
            }
          },
        });
      };

      const cached = FA.getPaymentById(paymentId);
      if (cached && cached._source === 'api') {
        renderCard(cached);
        if (FA.paymentsApi && FA.paymentsApi.get) {
          FA.paymentsApi.get(paymentId).then(renderCard).catch(function () {});
        }
        return;
      }
      if (cached) {
        renderCard(cached);
        return;
      }
      if (FA.paymentsApi && FA.paymentsApi.get) {
        FA.paymentsApi
          .get(paymentId)
          .then(renderCard)
          .catch(function () {
            FA.modals.toast(t('pay.missingPayment'));
          });
        return;
      }
      this.toast(t('pay.missingPayment'));
    },
  };

  FA.bindEntityLinks = function (root) {
    const scope = root || document;
    scope.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        const type = btn.getAttribute('data-open');
        const id = btn.getAttribute('data-id');
        if (type === 'child') FA.modals.openChild(id);
        if (type === 'group') FA.modals.openGroup(id);
        if (type === 'coach') FA.modals.openCoach(id);
        if (type === 'parent') FA.modals.openParentAccess(id);
        if (type === 'application') FA.modals.openApplication(id);
        if (type === 'subscription') FA.modals.openSubscription(id);
        if (type === 'payment') FA.modals.openPayment(id);
        if (type === 'expense') FA.modals.openExpense(id);
        if (type === 'session') {
          const auth =
            (FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated()
              ? FA.authService.getSession && FA.authService.getSession()
              : null) ||
            (FA.demoAuth && FA.demoAuth.getSession && FA.demoAuth.getSession());
          if (FA.canEditSession && auth && auth.user) {
            const user = auth.user;
            const session = FA.getSessionById(id);
            if (user.role === 'coach' && session && !FA.canEditSession(user, session)) {
              FA.modals.toast(FA.t('denied.title'));
              return;
            }
          }
          FA.modals.openSession(id);
        }
      });
    });
  };
})(window.FootballAcademy);
