/* global FootballAcademy */
(function (FA) {
  function esc(v) {
    return FA.ui.escapeHtml(v == null ? '' : String(v));
  }

  FA.renderPlatformPage = function (ctx, pageId) {
    const t = FA.t;
    const user = ctx.user;
    if (!user || (user.role !== 'platform_admin' && !(user.roles || []).includes('platform_admin'))) {
      return FA.ui.pageHeader(t('denied.title')) + `<p>${esc(t('denied.text'))}</p>`;
    }

    if (pageId === 'users') {
      return `
        ${FA.ui.pageHeader(t('platform.usersTitle'), t('platform.usersSub'))}
        <p class="muted" id="platform-users-hint">${esc(t('platform.usersHint'))}</p>
        <div id="platform-users-root"><p class="boot">${esc(t('common.loading'))}</p></div>
      `;
    }
    if (pageId === 'audit') {
      return `
        ${FA.ui.pageHeader(t('platform.auditTitle'), t('platform.auditSub'))}
        <div id="platform-audit-root"><p class="boot">${esc(t('common.loading'))}</p></div>
      `;
    }
    if (pageId === 'settings') {
      return `
        ${FA.ui.pageHeader(t('platform.settingsTitle'), t('platform.settingsSub'))}
        <p class="muted">${esc(t('platform.settingsHint'))}</p>
        <dl class="kv-grid">
          <div class="kv-grid__item"><dt>${esc(t('col.email'))}</dt><dd>${esc(user.email)}</dd></div>
          <div class="kv-grid__item"><dt>${esc(t('col.name'))}</dt><dd>${esc(user.name)}</dd></div>
          <div class="kv-grid__item"><dt>${esc(t('col.role'))}</dt><dd>${esc(t('role.platform_admin'))}</dd></div>
        </dl>
      `;
    }

    // default: academies
    return `
      ${FA.ui.pageHeader(t('platform.academiesTitle'), t('platform.academiesSub'))}
      <div class="inline-controls" style="margin-bottom:1rem">
        <button type="button" class="btn" id="platform-create-academy">${esc(t('platform.createAcademy'))}</button>
      </div>
      <div id="platform-academies-root"><p class="boot">${esc(t('common.loading'))}</p></div>
    `;
  };

  FA.bindPlatformPage = function (root, pageId) {
    if (!FA.platformApi) return;
    const t = FA.t;

    if (pageId === 'academies' || !pageId) {
      const host = root.querySelector('#platform-academies-root');
      const createBtn = root.querySelector('#platform-create-academy');
      if (createBtn) {
        createBtn.addEventListener('click', function () {
          openCreateAcademyModal();
        });
      }
      if (host) {
        FA.platformApi
          .listOrganizations()
          .then(function (res) {
            const list = (res && res.data) || [];
            host.innerHTML = FA.ui.dataTable(
              [t('col.name'), t('col.city'), t('col.status'), t('col.actions')],
              list.map(function (o) {
                return [
                  o.name,
                  o.city || '—',
                  o.status || '—',
                  {
                    html: `<button type="button" class="btn btn--ghost" data-platform-org="${esc(o.id)}">${esc(
                      t('platform.openAcademy'),
                    )}</button>
                    <button type="button" class="btn btn--ghost" data-platform-suspend="${esc(o.id)}" data-status="${
                      o.status === 'suspended' ? 'active' : 'suspended'
                    }">${esc(
                      o.status === 'suspended' ? t('platform.activate') : t('platform.suspend'),
                    )}</button>`,
                  },
                ];
              }),
            );
            host.querySelectorAll('[data-platform-org]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                openAcademyDetail(btn.getAttribute('data-platform-org'));
              });
            });
            host.querySelectorAll('[data-platform-suspend]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                const id = btn.getAttribute('data-platform-suspend');
                const status = btn.getAttribute('data-status');
                FA.platformApi.updateOrganization(id, { status: status }).then(function () {
                  if (typeof FA.refreshApp === 'function') FA.refreshApp();
                });
              });
            });
          })
          .catch(function () {
            host.innerHTML = `<p class="auth-error">${esc(t('api.error'))}</p>`;
          });
      }
    }

    if (pageId === 'users') {
      const host = root.querySelector('#platform-users-root');
      if (!host) return;
      FA.platformApi
        .listOrganizations()
        .then(function (res) {
          const orgs = (res && res.data) || [];
          if (!orgs.length) {
            host.innerHTML = `<p class="muted">${esc(t('platform.emptyAcademies'))}</p>`;
            return null;
          }
          return FA.platformApi.listAcademyUsers(orgs[0].id).then(function (usersRes) {
            const users = (usersRes && usersRes.data) || [];
            host.innerHTML =
              `<p class="muted">${esc(orgs[0].name)}</p>` +
              FA.ui.dataTable(
                [t('col.name'), t('col.email'), t('col.role'), t('col.status')],
                (users || []).map(function (u) {
                  return [u.name, u.email, (u.roles || []).join(', '), u.status];
                }),
              );
          });
        })
        .catch(function () {
          host.innerHTML = `<p class="auth-error">${esc(t('api.error'))}</p>`;
        });
    }

    if (pageId === 'audit') {
      const host = root.querySelector('#platform-audit-root');
      if (!host) return;
      FA.platformApi
        .listAudit({ limit: 50 })
        .then(function (res) {
          const rows = (res && res.data) || [];
          host.innerHTML = FA.ui.dataTable(
            [t('col.date'), t('col.action'), t('col.user'), 'Org'],
            (rows || []).map(function (r) {
              return [
                r.createdAt ? String(r.createdAt).slice(0, 19) : '—',
                r.action,
                r.userEmail || r.userName || '—',
                r.organizationId ? String(r.organizationId).slice(0, 8) : '—',
              ];
            }),
          );
        })
        .catch(function () {
          host.innerHTML = `<p class="auth-error">${esc(t('api.error'))}</p>`;
        });
    }
  };

  function openCreateAcademyModal() {
    const t = FA.t;
    const body = `
      <form id="platform-create-form" class="expense-form">
        <label class="form-field"><span>${esc(t('onboarding.academyName'))}</span>
          <input name="name" required minlength="2" maxlength="100" /></label>
        <label class="form-field"><span>${esc(t('onboarding.city'))}</span>
          <input name="city" /></label>
        <label class="form-field"><span>${esc(t('onboarding.address'))}</span>
          <input name="address" /></label>
        <label class="form-field"><span>${esc(t('onboarding.phone'))}</span>
          <input name="phone" /></label>
        <hr/>
        <label class="form-field"><span>${esc(t('onboarding.ownerName'))}</span>
          <input name="ownerName" required /></label>
        <label class="form-field"><span>${esc(t('onboarding.email'))}</span>
          <input name="ownerEmail" type="email" required /></label>
        <label class="form-field"><span>${esc(t('onboarding.password'))}</span>
          <input name="ownerPassword" type="password" required minlength="8" /></label>
      </form>
    `;
    FA.modals.open(t('platform.createAcademy'), body, {
      footerHtml: `<button type="button" class="btn btn--ghost" data-modal-close="1">${esc(
        t('common.cancel'),
      )}</button>
        <button type="submit" form="platform-create-form" class="btn">${esc(t('common.save'))}</button>`,
      onBind: function (host) {
        const form = host.querySelector('#platform-create-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(form);
          FA.platformApi
            .createOrganization({
              name: String(fd.get('name') || '').trim(),
              city: String(fd.get('city') || '').trim() || null,
              address: String(fd.get('address') || '').trim() || null,
              phone: String(fd.get('phone') || '').trim() || null,
              owner: {
                name: String(fd.get('ownerName') || '').trim(),
                email: String(fd.get('ownerEmail') || '').trim(),
                password: String(fd.get('ownerPassword') || ''),
              },
            })
            .then(function () {
              FA.modals.close();
              FA.modals.toast(t('platform.academyCreated'));
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
            })
            .catch(function (err) {
              FA.modals.toast((err && err.message) || t('api.error'));
            });
        });
      },
    });
  }

  function openAcademyDetail(id) {
    const t = FA.t;
    FA.platformApi.getOrganization(id).then(function (res) {
      const o = (res && res.data) || res || {};
      FA.modals.open(o.name || t('platform.academiesTitle'), `
        <dl class="kv-grid">
          <div class="kv-grid__item"><dt>ID</dt><dd>${esc(o.id)}</dd></div>
          <div class="kv-grid__item"><dt>${esc(t('col.status'))}</dt><dd>${esc(o.status)}</dd></div>
          <div class="kv-grid__item"><dt>${esc(t('col.city'))}</dt><dd>${esc(o.city || '—')}</dd></div>
          <div class="kv-grid__item"><dt>${esc(t('onboarding.phone'))}</dt><dd>${esc(o.phone || '—')}</dd></div>
          <div class="kv-grid__item"><dt>${esc(t('platform.childrenCount'))}</dt><dd>${esc(
            o.childrenCount != null ? o.childrenCount : '—',
          )}</dd></div>
        </dl>
        <p class="muted">${esc(t('platform.noImpersonation'))}</p>
      `);
    });
  }
})(window.FootballAcademy);
