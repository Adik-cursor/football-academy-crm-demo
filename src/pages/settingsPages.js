/* global FootballAcademy */
(function (FA) {
  function esc(s) {
    return FA.ui.escapeHtml(String(s == null ? '' : s));
  }

  function roleLabel(role) {
    return FA.t('role.' + role) || role;
  }

  FA.canViewAuditLog = function (user, academyId) {
    if (!user) return false;
    if (user.role === 'owner' || user.role === 'co_owner') return true;
    return FA.can(user, 'settings', academyId);
  };

  FA.renderSettingsPage = function (user, academyId) {
    var t = FA.t;
    var tab = FA._settingsTab || 'profile';
    var canAcademy = FA.canManageAcademy && FA.canManageAcademy(user, academyId);
    var canAudit = FA.canViewAuditLog(user, academyId);

    var tabs = [
      ['profile', t('settings.tab.profile')],
      canAcademy ? ['academy', t('settings.tab.academy')] : null,
      canAudit ? ['audit', t('settings.tab.audit')] : null,
    ]
      .filter(Boolean)
      .map(function (row) {
        var active = tab === row[0] ? ' is-active' : '';
        return `<button type="button" class="btn btn--ghost settings-tab${active}" data-settings-tab="${esc(
          row[0],
        )}">${esc(row[1])}</button>`;
      })
      .join('');

    var body = '';
    if (tab === 'academy' && canAcademy) {
      body = FA.renderAcademySettingsForm(user, academyId);
    } else if (tab === 'audit' && canAudit) {
      body = FA.renderAuditLogPanel(user, academyId);
    } else {
      body = FA.renderMyProfilePanel(user, academyId);
    }

    return `
      ${FA.ui.pageHeader(t('nav.settings'), t('settings.sub'))}
      <div class="tasks-toolbar settings-tabs">${tabs}</div>
      ${body}
    `;
  };

  FA.renderMyProfilePanel = function (user, academyId) {
    var t = FA.t;
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    var profile = FA._meProfile || user;
    var orgName =
      (user.organizations && user.organizations[0] && user.organizations[0].name) ||
      (FA.getAcademyName ? FA.getAcademyName(academyId) : '') ||
      '—';
    var err =
      FA._meProfileError
        ? `<p class="auth-error" role="alert">${esc(FA._meProfileError)}</p>`
        : '';

    if (apiSession && FA._meProfileLoading) {
      return `<p class="boot" role="status">${esc(t('api.loading'))}</p>`;
    }

    return `
      ${err}
      <section class="settings-section">
        <h2>${esc(t('settings.profile.personal'))}</h2>
        <form class="expense-form" id="me-profile-form">
          <label class="form-field"><span>${esc(t('col.name'))}</span>
            <input name="name" required maxlength="200" value="${esc(profile.name || '')}" /></label>
          <label class="form-field"><span>${esc(t('col.email'))}</span>
            <input name="email" type="email" required maxlength="200" value="${esc(
              profile.email || '',
            )}" /></label>
          <label class="form-field"><span>${esc(t('col.phone'))}</span>
            <input name="phone" maxlength="50" value="${esc(profile.phone || '')}" /></label>
          <label class="form-field"><span>${esc(t('col.role'))}</span>
            <input value="${esc(roleLabel(user.role))}" readonly disabled /></label>
          <label class="form-field"><span>${esc(t('shell.academy'))}</span>
            <input value="${esc(orgName)}" readonly disabled /></label>
          <p class="auth-error" id="me-profile-error" hidden></p>
          <p class="muted" id="me-profile-ok" hidden></p>
          <button type="submit" class="btn" id="me-profile-save">${esc(t('common.save'))}</button>
        </form>
      </section>
      <section class="settings-section">
        <h2>${esc(t('settings.profile.security'))}</h2>
        <form class="expense-form" id="me-password-form">
          <label class="form-field"><span>${esc(t('settings.password.current'))}</span>
            <input name="currentPassword" type="password" required autocomplete="current-password" /></label>
          <label class="form-field"><span>${esc(t('settings.password.new'))}</span>
            <input name="newPassword" type="password" required minlength="8" autocomplete="new-password" /></label>
          <label class="form-field"><span>${esc(t('settings.password.confirm'))}</span>
            <input name="confirmPassword" type="password" required minlength="8" autocomplete="new-password" /></label>
          <p class="auth-error" id="me-password-error" hidden></p>
          <p class="muted" id="me-password-ok" hidden></p>
          <button type="submit" class="btn" id="me-password-save">${esc(
            t('settings.password.change'),
          )}</button>
        </form>
      </section>
    `;
  };

  FA.renderAcademySettingsForm = function (user, academyId) {
    var t = FA.t;
    var escape = FA.ui.escapeHtml;
    var academy = FA.getAcademyById(academyId);
    var orgId =
      (academy && academy.organizationId) ||
      (FA.toOrganizationId ? FA.toOrganizationId(academyId) : academyId);
    if (!academy) {
      return `<p class="muted">${escape(t('common.noData'))}</p>`;
    }
    var status = academy.status || 'active';
    var canStatus = user.role === 'owner';
    return `
      ${FA.ui.pageHeader(t('settings.academy.title'), t('settings.academy.sub'))}
      <form class="expense-form settings-academy-form" id="academy-settings-form" data-organization-id="${escape(
        orgId,
      )}">
        <label class="form-field"><span>${escape(t('settings.academy.name'))}</span>
          <input name="name" type="text" required minlength="2" maxlength="100" value="${escape(
            academy.name || '',
          )}" /></label>
        <label class="form-field"><span>${escape(t('settings.academy.city'))}</span>
          <input name="city" type="text" maxlength="100" value="${escape(academy.city || '')}" /></label>
        <label class="form-field"><span>${escape(t('settings.academy.address'))}</span>
          <input name="address" type="text" maxlength="300" value="${escape(
            academy.address || '',
          )}" /></label>
        <label class="form-field"><span>${escape(t('settings.academy.phone'))}</span>
          <input name="phone" type="text" maxlength="50" value="${escape(academy.phone || '')}" /></label>
        <label class="form-field"><span>${escape(t('settings.academy.description'))}</span>
          <textarea name="description" rows="3" maxlength="2000">${escape(
            academy.description || '',
          )}</textarea></label>
        ${
          canStatus
            ? `<label class="form-field"><span>${escape(t('col.status'))}</span>
          <select name="status">
            <option value="active"${status === 'active' ? ' selected' : ''}>${escape(
                t('status.active'),
              )}</option>
            <option value="suspended"${status === 'suspended' ? ' selected' : ''}>${escape(
                t('status.suspended'),
              )}</option>
            <option value="archived"${status === 'archived' ? ' selected' : ''}>${escape(
                t('status.archived'),
              )}</option>
          </select></label>`
            : `<p class="muted">${escape(t('col.status'))}: ${escape(status)}</p>`
        }
        <p class="muted settings-academy-hint">${escape(t('settings.academy.hint'))}</p>
        <p class="auth-error" id="academy-settings-error" hidden></p>
        <p class="muted" id="academy-settings-ok" hidden></p>
        <button type="submit" class="btn" id="academy-settings-save">${escape(
          t('settings.academy.save'),
        )}</button>
      </form>
    `;
  };

  FA.renderAuditLogPanel = function (user, academyId) {
    var t = FA.t;
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    var filters = FA._auditFilters || { action: '', entityType: '', userId: '', from: '', to: '' };
    var page = FA._auditPage || 1;
    var items =
      apiSession && FA.liveStore && Array.isArray(FA.liveStore.auditLogsList)
        ? FA.liveStore.auditLogsList
        : [];
    var meta = (FA.liveStore && FA.liveStore.auditLogsMeta) || null;
    var err =
      apiSession && FA.liveStore && FA.liveStore.auditLogsError
        ? `<p class="auth-error">${esc(t('api.error'))}</p>`
        : '';
    var detail = FA._auditDetailId
      ? items.find(function (r) {
          return r.id === FA._auditDetailId;
        })
      : null;

    var rows = items.length
      ? FA.ui.dataTable(
          [
            t('audit.col.date'),
            t('audit.col.user'),
            t('audit.col.action'),
            t('audit.col.entity'),
            t('audit.col.id'),
            t('col.actions'),
          ],
          items.map(function (row) {
            return [
              row.createdAt ? String(row.createdAt).slice(0, 19).replace('T', ' ') : '—',
              row.userName || row.userEmail || row.userId || '—',
              row.action || '—',
              row.entityType || '—',
              row.entityId ? String(row.entityId).slice(0, 8) : '—',
              {
                html: `<button type="button" class="btn btn--ghost btn--sm" data-audit-open="${esc(
                  row.id,
                )}">${esc(t('audit.details'))}</button>`,
              },
            ];
          }),
        )
      : `<p class="muted">${esc(t('audit.empty'))}</p>`;

    var detailHtml = detail
      ? `<div class="settings-section">
          <h3>${esc(t('audit.details'))}</h3>
          <p><strong>${esc(detail.action)}</strong> · ${esc(detail.entityType || '')} · ${esc(
            detail.entityId || '',
          )}</p>
          <div class="dash-split">
            <div><h4>${esc(t('audit.old'))}</h4><pre class="audit-json">${esc(
              JSON.stringify(detail.oldData, null, 2),
            )}</pre></div>
            <div><h4>${esc(t('audit.new'))}</h4><pre class="audit-json">${esc(
              JSON.stringify(detail.newData, null, 2),
            )}</pre></div>
          </div>
          <button type="button" class="btn btn--ghost" id="audit-detail-close">${esc(
            t('common.cancel'),
          )}</button>
        </div>`
      : '';

      var totalPages =
        meta && meta.total != null && meta.limit
          ? Math.max(1, Math.ceil(Number(meta.total) / Number(meta.limit)))
          : 1;

    return `
      <h2>${esc(t('settings.tab.audit'))}</h2>
      ${err}
      <form class="expense-form" id="audit-filters-form">
        <label class="form-field"><span>${esc(t('audit.filter.from'))}</span>
          <input name="from" type="date" value="${esc(filters.from || '')}" /></label>
        <label class="form-field"><span>${esc(t('audit.filter.to'))}</span>
          <input name="to" type="date" value="${esc(filters.to || '')}" /></label>
        <label class="form-field"><span>${esc(t('audit.col.action'))}</span>
          <input name="action" value="${esc(filters.action || '')}" placeholder="auth.login" /></label>
        <label class="form-field"><span>${esc(t('audit.col.entity'))}</span>
          <input name="entityType" value="${esc(filters.entityType || '')}" placeholder="child" /></label>
        <button type="submit" class="btn">${esc(t('common.save'))}</button>
      </form>
      ${rows}
      <div class="tasks-toolbar">
        <button type="button" class="btn btn--ghost" id="audit-prev" ${
          page <= 1 ? 'disabled' : ''
        }>‹</button>
        <span class="muted">${page} / ${totalPages}</span>
        <button type="button" class="btn btn--ghost" id="audit-next" ${
          page >= totalPages ? 'disabled' : ''
        }>›</button>
      </div>
      ${detailHtml}
    `;
  };
})(window.FootballAcademy);
