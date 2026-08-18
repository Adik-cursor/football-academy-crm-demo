/* global FootballAcademy */
(function (FA) {
  function roleLabel(role) {
    return FA.t('role.' + role);
  }

  function langButton(lang, active) {
    const isActive = lang === active ? 'is-active' : '';
    const label = lang === 'kk' ? 'ҚАЗ' : 'РУС';
    return `<button type="button" class="lang-switch__btn ${isActive}" data-set-lang="${lang}" aria-pressed="${
      isActive ? 'true' : 'false'
    }">${label}</button>`;
  }

  function renderNoAccess(user) {
    const t = FA.t;
    const home = FA.defaultPathForRole(user.role);
    return `
      <div class="denied-page">
        <h1>${FA.ui.escapeHtml(t('denied.title'))}</h1>
        <p>${FA.ui.escapeHtml(t('denied.noAccess'))}</p>
        <a class="btn" href="#${home}">${FA.ui.escapeHtml(t('auth.backHome'))}</a>
      </div>
    `;
  }

  function academySelectorHtml(user, lang) {
    if (user.role === 'parent') return '';
    if (user.role === 'coach') {
      const ids = FA.getUserAcademyIds(user);
      if (ids.length <= 1) return '';
    }
    if (!FA.isManagementRole(user.role) && user.role !== 'coach') return '';

    const selected = FA.getSelectedAcademyId(user);
    const ids = FA.getUserAcademyIds(user);
    const options = ids
      .map(function (id) {
        const label = FA.academyOptionLabel ? FA.academyOptionLabel(id) : FA.getAcademyName(id);
        return `<option value="${FA.ui.escapeHtml(id)}"${id === selected ? ' selected' : ''}>${FA.ui.escapeHtml(
          label,
        )}</option>`;
      })
      .join('');

    if (!options) return '';

    return `
      <label class="academy-switch">
        <span class="academy-switch__label">${FA.ui.escapeHtml(FA.t('shell.academy'))}</span>
        <select id="academy-select" aria-label="${FA.ui.escapeHtml(FA.t('shell.academyAria'))}">${options}</select>
      </label>
    `;
  }

  function renderForcedPasswordChange(errorKey, submitting) {
    const t = FA.t;
    const lang = FA.getLang();
    const disabled = submitting ? ' disabled' : '';
    const escape = FA.ui.escapeHtml;
    return `
      <div class="auth-page">
        <div class="auth-card">
          <div class="auth-card__top">
            <a class="auth-logo" href="#/login">Football Academy</a>
            <div class="lang-switch" role="group" aria-label="${escape(t('shell.langAria'))}">
              ${langButton('kk', lang)}
              <span class="lang-switch__sep" aria-hidden="true">|</span>
              ${langButton('ru', lang)}
            </div>
          </div>
          <h1>${escape(t('forcedPassword.title'))}</h1>
          <p class="auth-card__sub">${escape(t('forcedPassword.subtitle'))}</p>
          ${
            errorKey
              ? `<p class="auth-error" role="alert">${escape(t(errorKey))}</p>`
              : ''
          }
          <form class="auth-form" id="forced-password-form">
            <label class="form-field">
              <span>${escape(t('settings.password.new'))}</span>
              <input name="newPassword" type="password" autocomplete="new-password" required minlength="8"${disabled} />
            </label>
            <label class="form-field">
              <span>${escape(t('settings.password.confirm'))}</span>
              <input name="confirmPassword" type="password" autocomplete="new-password" required minlength="8"${disabled} />
            </label>
            <button type="submit" class="btn auth-form__submit"${disabled}>${escape(
              submitting ? t('forcedPassword.submitting') : t('forcedPassword.submit'),
            )}</button>
          </form>
          <p class="auth-hint">
            <button type="button" class="btn btn--ghost" id="forced-password-logout"${disabled}>${escape(
              t('auth.logout'),
            )}</button>
          </p>
        </div>
      </div>
    `;
  }

  function renderDemoBanner() {
    const lang = FA.getLang();
    const title = lang === 'kk' ? 'ДЕМО-НҰСҚА' : 'ДЕМО-ВЕРСИЯ';
    const text =
      lang === 'kk'
        ? 'Бұл CRM демо-нұсқасы. Деректер сынаққа арналған.'
        : 'Это демонстрационная версия CRM. Данные являются тестовыми.';
    return `<div class="demo-banner" role="status"><strong>${FA.ui.escapeHtml(
      title,
    )}</strong><span>${FA.ui.escapeHtml(text)}</span></div>`;
  }

  function renderRoleSwitcher(activeRole) {
    const roles = [
      { role: 'platform_admin', label: 'Platform Admin' },
      { role: 'owner', label: 'Owner' },
      { role: 'coach', label: 'Coach' },
      { role: 'parent', label: 'Parent' },
    ];
    return `<div class="demo-role-switch" role="group" aria-label="Demo roles">${roles
      .map(function (r) {
        const active = activeRole === r.role ? ' is-active' : '';
        return `<button type="button" class="btn btn--ghost demo-role-btn${active}" data-demo-role="${r.role}">${FA.ui.escapeHtml(
          r.label,
        )}</button>`;
      })
      .join('')}</div>`;
  }

  function renderLogin(errorKey, submitting) {
    const t = FA.t;
    const lang = FA.getLang();
    return `
      <div class="auth-page">
        ${renderDemoBanner()}
        <div class="auth-card auth-card--demo">
          <div class="auth-card__top">
            <a class="auth-logo" href="#/login">Football Academy</a>
            <div class="lang-switch" role="group" aria-label="${FA.ui.escapeHtml(t('shell.langAria'))}">
              ${langButton('kk', lang)}
              <span class="lang-switch__sep" aria-hidden="true">|</span>
              ${langButton('ru', lang)}
            </div>
          </div>
          <h1>Football Academy CRM</h1>
          <p class="auth-card__sub">Demo — выберите роль</p>
          ${
            errorKey
              ? `<p class="auth-error" role="alert">${FA.ui.escapeHtml(t(errorKey))}</p>`
              : ''
          }
          <div class="demo-role-grid" id="demo-role-grid">
            <button type="button" class="btn demo-role-card" data-demo-role="platform_admin" ${
              submitting ? 'disabled' : ''
            }>Platform Admin</button>
            <button type="button" class="btn demo-role-card" data-demo-role="owner" ${
              submitting ? 'disabled' : ''
            }>Owner</button>
            <button type="button" class="btn demo-role-card" data-demo-role="coach" ${
              submitting ? 'disabled' : ''
            }>Coach</button>
            <button type="button" class="btn demo-role-card" data-demo-role="parent" ${
              submitting ? 'disabled' : ''
            }>Parent</button>
          </div>
          <p class="auth-hint">Без реального входа. Backend и база данных не используются.</p>
        </div>
      </div>
    `;
  }

  function renderOnboarding(state) {
    const t = FA.t;
    const lang = FA.getLang();
    const st = state || {};
    const disabled = st.submitting ? ' disabled' : '';
    const status = st.status;
    const escape = FA.ui.escapeHtml;

    if (st.statusLoadError) {
      return `
        <div class="auth-page">
          <div class="auth-card">
            <div class="auth-card__top">
              <a class="auth-logo" href="#/login">Football Academy</a>
              <div class="lang-switch" role="group" aria-label="${escape(t('shell.langAria'))}">
                ${langButton('kk', lang)}
                <span class="lang-switch__sep" aria-hidden="true">|</span>
                ${langButton('ru', lang)}
              </div>
            </div>
            <h1>${escape(t('onboarding.title'))}</h1>
            <p class="auth-error" role="alert">${escape(t('onboarding.statusError'))}</p>
            <p>
              <button type="button" class="btn" id="onboarding-retry">${escape(t('onboarding.retry'))}</button>
              <a class="btn btn--ghost" href="#/login">${escape(t('onboarding.toLogin'))}</a>
            </p>
          </div>
        </div>
      `;
    }

    if (!status) {
      return `
        <div class="auth-page">
          <div class="auth-card auth-card--boot">
            <p class="boot" role="status">${escape(t('auth.checking'))}</p>
          </div>
        </div>
      `;
    }

    if (status.completed || !status.available) {
      return `
        <div class="auth-page">
          <div class="auth-card">
            <h1>${escape(t('onboarding.title'))}</h1>
            <p class="auth-card__sub">${escape(t('onboarding.completed'))}</p>
            <p><a class="btn" href="#/login">${escape(t('onboarding.toLogin'))}</a></p>
          </div>
        </div>
      `;
    }

    const claimOrgs = Array.isArray(status.organizations) ? status.organizations : [];
    const claimAvailable = !!(status.claimAvailable && claimOrgs.length);
    const isClaim = st.uiMode === 'claim' && claimAvailable;
    const orgOptions = claimOrgs
      .map(function (o) {
        const label =
          o.name +
          (o.status && o.status !== 'active' ? ' (' + o.status + ')' : '') +
          (o.childrenCount != null ? ' · ' + o.childrenCount : '');
        const selected = st.organizationId === o.id ? ' selected' : '';
        return `<option value="${escape(o.id)}"${selected}>${escape(label)}</option>`;
      })
      .join('');

    return `
      <div class="auth-page">
        <div class="auth-card">
          <div class="auth-card__top">
            <a class="auth-logo" href="#/login">Football Academy</a>
            <div class="lang-switch" role="group" aria-label="${escape(t('shell.langAria'))}">
              ${langButton('kk', lang)}
              <span class="lang-switch__sep" aria-hidden="true">|</span>
              ${langButton('ru', lang)}
            </div>
          </div>
          <h1>${escape(t(isClaim ? 'onboarding.claimTitle' : 'onboarding.title'))}</h1>
          <p class="auth-card__sub">${escape(t(isClaim ? 'onboarding.claimSubtitle' : 'onboarding.subtitle'))}</p>
          <p class="auth-hint">${escape(t(isClaim ? 'onboarding.claimHint' : 'onboarding.createHint'))}</p>
          ${
            st.errorKey
              ? `<p class="auth-error" role="alert">${escape(t(st.errorKey))}</p>`
              : ''
          }
          <form class="auth-form" id="onboarding-form">
            ${
              isClaim
                ? `<label class="form-field">
                    <span>${escape(t('onboarding.pickOrg'))}</span>
                    <select name="organizationId" required${disabled}>
                      <option value="">—</option>
                      ${orgOptions}
                    </select>
                  </label>`
                : `<label class="form-field">
                    <span>${escape(t('onboarding.academyName'))} *</span>
                    <input name="academyName" type="text" required minlength="2" maxlength="100"${disabled} />
                  </label>
                  <label class="form-field">
                    <span>${escape(t('onboarding.city'))}</span>
                    <input name="city" type="text" maxlength="100"${disabled} />
                  </label>
                  <label class="form-field">
                    <span>${escape(t('onboarding.address'))}</span>
                    <input name="address" type="text" maxlength="300"${disabled} />
                  </label>
                  <label class="form-field">
                    <span>${escape(t('onboarding.phone'))}</span>
                    <input name="phone" type="tel" maxlength="50"${disabled} />
                  </label>`
            }
            <label class="form-field">
              <span>${escape(t('onboarding.ownerName'))} *</span>
              <input name="ownerName" type="text" required maxlength="200"${disabled} />
            </label>
            <label class="form-field">
              <span>${escape(t('onboarding.email'))} *</span>
              <input name="email" type="email" autocomplete="username" required${disabled} />
            </label>
            <label class="form-field">
              <span>${escape(t('onboarding.password'))} *</span>
              <input name="password" type="password" autocomplete="new-password" required minlength="8"${disabled} />
            </label>
            <label class="form-field">
              <span>${escape(t('onboarding.passwordConfirm'))} *</span>
              <input name="passwordConfirm" type="password" autocomplete="new-password" required minlength="8"${disabled} />
            </label>
            <button type="submit" class="btn auth-form__submit"${disabled}>${escape(
              st.submitting
                ? t('onboarding.submitting')
                : isClaim
                  ? t('onboarding.claimSubmit')
                  : t('onboarding.submit'),
            )}</button>
          </form>
          ${
            claimAvailable
              ? `<p class="auth-hint">
                  <button type="button" class="btn btn--ghost" id="onboarding-toggle-mode"${disabled}>
                    ${escape(isClaim ? t('onboarding.switchToCreate') : t('onboarding.switchToClaim'))}
                  </button>
                </p>`
              : ''
          }
          <p class="auth-hint"><a href="#/login">${escape(t('onboarding.toLogin'))}</a></p>
        </div>
      </div>
    `;
  }

  function renderAuthChecking() {
    const t = FA.t;
    return `
      <div class="auth-page">
        <div class="auth-card auth-card--boot">
          <p class="boot" role="status">${FA.ui.escapeHtml(t('auth.checking'))}</p>
        </div>
      </div>
    `;
  }

  function renderDenied(user) {
    const t = FA.t;
    const home = FA.defaultPathForRole(user.role);
    return `
      <div class="denied-page">
        <h1>${FA.ui.escapeHtml(t('denied.title'))}</h1>
        <p>${FA.ui.escapeHtml(t('denied.text'))}</p>
        <a class="btn" href="#${home}">${FA.ui.escapeHtml(t('auth.backHome'))}</a>
      </div>
    `;
  }

  FA.createApp = function (root) {
    let session = { user: null, isAuthenticated: false, mode: 'api' };
    let loginErrorKey = '';
    let bootReady = false;
    let loginSubmitting = false;
    let forcedPasswordSubmitting = false;
    let forcedPasswordErrorKey = '';
    let onboardingAvailable = false;
    let onboardingState = {
      status: null,
      statusLoadError: false,
      submitting: false,
      errorKey: '',
      organizationId: '',
      uiMode: 'create', // 'create' | 'claim'
    };
    FA.setLang(FA.getLang());

    function rawHashPath() {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return '';
      return hash.startsWith('/') ? hash : '/' + hash;
    }

    function currentPath() {
      const raw = rawHashPath();
      if (!raw || raw === '/') {
        if (!session.isAuthenticated) return '/login';
        return FA.defaultPathForRole(session.user.role);
      }
      return FA.normalizePath(raw);
    }

    function loadOnboardingStatus() {
      onboardingAvailable = false;
      onboardingState.status = null;
      onboardingState.statusLoadError = false;
      return Promise.resolve();
    }

    function render() {
      if (!bootReady) {
        root.innerHTML = renderAuthChecking();
        return;
      }

      session = FA.authService.getSession();
      const lang = FA.getLang();
      document.documentElement.lang = lang;
      document.title = FA.t('doc.title');

      let path = currentPath();

      if (!session.isAuthenticated) {
        if (path === '/onboarding') {
          window.location.hash = '/login';
          path = '/login';
        }
        if (path !== '/login') {
          if (rawHashPath() !== '/login') window.location.hash = '/login';
          path = '/login';
        }
        root.innerHTML = renderLogin(loginErrorKey, loginSubmitting);
        bindPublicEvents();
        return;
      }

      // Authenticated users should not stay on login/onboarding
      if (path === '/login' || path === '/onboarding') {
        if (session.user && session.user.mustChangePassword) {
          window.location.hash = '/change-password';
        } else {
          window.location.hash = FA.defaultPathForRole(session.user.role);
        }
        return;
      }

      // Forced password change gate — block cabinet until password updated
      if (session.user && session.user.mustChangePassword) {
        if (path !== '/change-password') {
          if (rawHashPath() !== '/change-password') window.location.hash = '/change-password';
        }
        root.innerHTML = renderForcedPasswordChange(
          forcedPasswordErrorKey,
          forcedPasswordSubmitting,
        );
        bindForcedPasswordEvents();
        return;
      }

      if (path === '/change-password') {
        window.location.hash = FA.defaultPathForRole(session.user.role);
        return;
      }

      if (FA.isForeignRolePath(session.user.role, path)) {
        path = '/denied';
      } else if (!FA.canAccess(session.user, path, FA.getSelectedAcademyId(session.user))) {
        const parsedTry = FA.parseAppPath(path);
        const knownNav = (FA.NAV_BY_ROLE[session.user.role] || []).some(function (item) {
          return FA.normalizePath(item.path) === FA.normalizePath(path);
        });
        if (knownNav || (FA.isManagementRole(session.user.role) && FA.PAGE_PERMISSION[parsedTry.pageId])) {
          path = '/no-access';
        } else {
          window.location.hash = FA.defaultPathForRole(session.user.role);
          return;
        }
      }

      if (path === '/denied' || path === '/no-access') {
        root.innerHTML = `
          <div class="shell shell--simple">
            <header class="topbar topbar--simple">
              <div class="topbar__user">
                <p class="topbar__name">${FA.ui.escapeHtml(session.user.name)}</p>
                <p class="topbar__role">${FA.ui.escapeHtml(roleLabel(session.user.role))}</p>
              </div>
              <div class="lang-switch" role="group" aria-label="${FA.ui.escapeHtml(FA.t('shell.langAria'))}">
                ${langButton('kk', lang)}
                <span class="lang-switch__sep" aria-hidden="true">|</span>
                ${langButton('ru', lang)}
              </div>
              <button type="button" class="btn btn--ghost" id="logout-btn">${FA.ui.escapeHtml(FA.t('auth.logout'))}</button>
            </header>
            <main class="content">${
              path === '/no-access' ? renderNoAccess(session.user) : renderDenied(session.user)
            }</main>
          </div>
        `;
        bindCabinetEvents(false);
        return;
      }

      const parsed = FA.parseAppPath(path);
      const nav = FA.getNavForUser(session.user);
      const academyId = FA.getSelectedAcademyId(session.user);
      const livePageScope =
        FA.isManagementRole(session.user.role) &&
        (parsed.pageId === 'dashboard' ||
          parsed.pageId === 'analytics' ||
          parsed.pageId === 'children' ||
          parsed.pageId === 'groups' ||
          parsed.pageId === 'applications' ||
          parsed.pageId === 'schedule' ||
          parsed.pageId === 'attendance' ||
          parsed.pageId === 'subscriptions' ||
          parsed.pageId === 'payments' ||
          parsed.pageId === 'expenses')
          ? // Dashboard must not share cache with other mgmt pages: a Children-first
            // visit leaves lastPaymentsQuery null and finance cards used mockData.
            // Analytics must NOT share Dashboard's key either: Dashboard loads
            // /dashboard only; navigating to Analytics with the same key skipped
            // /financial and left the Analytics page empty.
            parsed.pageId === 'dashboard'
            ? 'mgmt-dashboard'
            : parsed.pageId === 'analytics'
              ? 'mgmt-analytics'
              : 'mgmt-core'
          : parsed.pageId;
      const periodKey =
        (FA._analyticsPeriod && FA._analyticsPeriod.key) || 'month';
      const liveKey =
        livePageScope +
        '|' +
        (academyId || '') +
        '|' +
        (FA._usersTab || '') +
        '|' +
        session.user.role +
        '|' +
        periodKey +
        '|' +
        ((FA._analyticsPeriod && FA._analyticsPeriod.from) || '') +
        '|' +
        ((FA._analyticsPeriod && FA._analyticsPeriod.to) || '') +
        '|' +
        (FA._settingsTab || '') +
        '|' +
        (FA._auditPage || 1);

      // Progress page requires a full GET /api/progress (not child-card upsert).
      // Empty progressList / missing lastProgressQuery must not look "already loaded".
      var progressNeedsReload =
        parsed.pageId === 'progress' &&
        !(FA.hasLiveProgress && FA.hasLiveProgress());
      // Analytics needs dashboard + financial (mgmt) or dashboard only (coach).
      var analyticsNeedsReload = false;
      if (parsed.pageId === 'analytics' && session.user.role !== 'parent' && FA.liveStore) {
        var hasDash = FA.liveStore.lastDashboardAnalyticsQuery != null;
        var hasFin = FA.liveStore.lastFinancialAnalyticsQuery != null;
        if (session.user.role === 'coach') {
          analyticsNeedsReload = !hasDash;
        } else {
          analyticsNeedsReload = !hasDash || !hasFin;
        }
      }

      if (FA._livePeopleLoadingKey && FA._livePeopleLoadingKey === liveKey) {
        return;
      }

      if (
        FA.pageNeedsLivePeople &&
        FA.pageNeedsLivePeople(parsed, session.user) &&
        (FA._livePeopleKey !== liveKey || progressNeedsReload || analyticsNeedsReload)
      ) {
        FA._livePeopleLoadingKey = liveKey;
        FA._livePeopleError = null;
        root.innerHTML = `
          <div class="shell">
            <aside class="sidebar" id="sidebar">
              <div class="sidebar__head">
                <div class="sidebar__brand">
                  <a class="sidebar__home" href="#/">Football Academy</a>
                  <p class="sidebar__mode">DEMO</p>
                </div>
              </div>
              <nav class="sidebar__nav" aria-label="${FA.ui.escapeHtml(FA.t('shell.navAria'))}">
                ${nav
                  .map((item) => {
                    const itemPath = FA.normalizePath(item.path);
                    const active = itemPath === path ? 'is-active' : '';
                    return `<a class="sidebar__link ${active}" href="#${itemPath}">${FA.ui.escapeHtml(
                      FA.t(item.labelKey),
                    )}</a>`;
                  })
                  .join('')}
              </nav>
            </aside>
            <div class="shell__main">
              <header class="topbar">
                <p class="topbar__brand">Football Academy</p>
                <div class="topbar__user">
                  <p class="topbar__name">${FA.ui.escapeHtml(session.user.name)}</p>
                </div>
                <button type="button" class="btn btn--ghost topbar__logout" id="logout-btn">${FA.ui.escapeHtml(
                  FA.t('auth.logout'),
                )}</button>
              </header>
              <main class="content" id="page-content">${FA.renderLiveStateMessage('loading')}</main>
            </div>
          </div>
        `;
        bindCabinetEvents(true);
        FA.ensureLivePeopleData(session.user, academyId)
          .then(function () {
            FA._livePeopleError = null;
            FA._livePeopleKey = liveKey;
            FA._livePeopleLoadingKey = null;
            render();
          })
          .catch(function (err) {
            FA._livePeopleLoadingKey = null;
            if (err && err.status === 401) return;
            FA._livePeopleError = err;
            FA._livePeopleKey = null;
            const contentEl = document.getElementById('page-content');
            const kind = err && err.status === 403 ? 'forbidden' : 'error';
            if (contentEl) contentEl.innerHTML = FA.renderLiveStateMessage(kind);
            else render();
          });
        return;
      }

      if (FA._livePeopleError && FA.pageNeedsLivePeople(parsed, session.user)) {
        const kind = FA._livePeopleError.status === 403 ? 'forbidden' : 'error';
        // fall through with message content
        var errorContent = FA.renderLiveStateMessage(kind);
        root.innerHTML = `
          <div class="shell shell--simple">
            <header class="topbar topbar--simple">
              <div class="topbar__user">
                <p class="topbar__name">${FA.ui.escapeHtml(session.user.name)}</p>
              </div>
              <button type="button" class="btn btn--ghost" id="logout-btn">${FA.ui.escapeHtml(FA.t('auth.logout'))}</button>
            </header>
            <main class="content">${errorContent}</main>
          </div>
        `;
        bindCabinetEvents(false);
        return;
      }

      const ctx = {
        user: session.user,
        data:
          session.mode === 'api'
            ? {
                children: [],
                groups: [],
                applications: [],
                sessions: [],
                attendance: [],
                subscriptions: [],
                payments: [],
                expenses: [],
                parents: [],
                employees: [],
                coaches: [],
                progress: [],
                progressHistory: [],
                academies: [],
              }
            : FA.mockData,
        academyId: academyId,
      };
      if (parsed.pageId !== 'academies') FA._academyViewId = null;

      let content = '';
      if (parsed.role === 'platform_admin' || session.user.role === 'platform_admin') {
        content = FA.renderPlatformPage
          ? FA.renderPlatformPage(ctx, parsed.pageId)
          : `<p>${FA.ui.escapeHtml(FA.t('denied.title'))}</p>`;
      } else if (FA.isManagementRole(parsed.role)) content = FA.renderOwnerPage(ctx, parsed.pageId);
      else if (parsed.role === FA.ROLES.COACH) content = FA.renderCoachPage(ctx, parsed.pageId);
      else content = FA.renderParentPage(ctx, parsed.pageId);

      root.innerHTML = `
        <div class="shell">
          <aside class="sidebar" id="sidebar">
            <div class="sidebar__head">
              <div class="sidebar__brand">
                <a class="sidebar__home" href="#/">Football Academy</a>
                <p class="sidebar__mode">DEMO</p>
              </div>
              <button type="button" class="sidebar__close" id="sidebar-close" aria-label="${FA.ui.escapeHtml(
                FA.t('common.close'),
              )}">×</button>
            </div>
            <nav class="sidebar__nav" aria-label="${FA.ui.escapeHtml(FA.t('shell.navAria'))}">
              ${nav
                .map((item) => {
                  const itemPath = FA.normalizePath(item.path);
                  const active = itemPath === path ? 'is-active' : '';
                  return `<a class="sidebar__link ${active}" href="#${itemPath}">${FA.ui.escapeHtml(
                    FA.t(item.labelKey),
                  )}</a>`;
                })
                .join('')}
            </nav>
          </aside>

          <div class="shell__main">
            ${renderDemoBanner()}
            <header class="topbar">
              <button type="button" class="topbar__menu" id="menu-toggle" aria-label="${FA.ui.escapeHtml(
                FA.t('shell.menuOpen'),
              )}">☰</button>
              <p class="topbar__brand">Football Academy</p>
              ${academySelectorHtml(session.user, lang)}
              <div class="topbar__user">
                <p class="topbar__name">${FA.ui.escapeHtml(session.user.name)}</p>
                <p class="topbar__role">
                  <span class="topbar__role-name">${FA.ui.escapeHtml(roleLabel(session.user.role))}</span>
                  <span class="topbar__email"> · ${FA.ui.escapeHtml(session.user.email)}</span>
                </p>
              </div>
              <div class="topbar__actions">
                ${renderRoleSwitcher(session.user.role)}
                <div class="lang-switch" role="group" aria-label="${FA.ui.escapeHtml(FA.t('shell.langAria'))}">
                  ${langButton('kk', lang)}
                  <span class="lang-switch__sep" aria-hidden="true">|</span>
                  ${langButton('ru', lang)}
                </div>
                <button type="button" class="btn btn--ghost topbar__logout" id="logout-btn">${FA.ui.escapeHtml(
                  FA.t('auth.logout'),
                )}</button>
              </div>
            </header>
            <main class="content" id="page-content">${content}</main>
          </div>
        </div>
        <div class="sidebar-backdrop" id="sidebar-backdrop" hidden></div>
      `;

      bindCabinetEvents(true);
      if (typeof FA.consumeHashEntityQuery === 'function') {
        FA.consumeHashEntityQuery(session.user);
      }
      if (
        (parsed.role === 'platform_admin' || session.user.role === 'platform_admin') &&
        typeof FA.bindPlatformPage === 'function'
      ) {
        FA.bindPlatformPage(root, parsed.pageId);
      }
    }

    FA.refreshApp = render;

    function bindLangButtons(scope) {
      scope.querySelectorAll('[data-set-lang]').forEach((btn) => {
        btn.addEventListener('click', function () {
          FA.setLang(btn.getAttribute('data-set-lang'));
          render();
        });
      });
    }

    function bindPublicEvents() {
      bindLangButtons(root);
      root.querySelectorAll('[data-demo-role]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (loginSubmitting) return;
          var role = btn.getAttribute('data-demo-role');
          loginSubmitting = true;
          loginErrorKey = '';
          render();
          FA.authService
            .switchRole(role)
            .then(function (result) {
              loginSubmitting = false;
              if (!result.ok) {
                loginErrorKey = 'login.error';
                render();
                return;
              }
              session = result.session;
              window.location.hash = FA.defaultPathForRole(session.user.role);
              render();
            })
            .catch(function () {
              loginSubmitting = false;
              loginErrorKey = 'login.error';
              render();
            });
        });
      });
    }

    function bindForcedPasswordEvents() {
      bindLangButtons(root);
      const logoutBtn = document.getElementById('forced-password-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          FA.authService.logout().then(function () {
            forcedPasswordErrorKey = '';
            forcedPasswordSubmitting = false;
            window.location.hash = '/login';
            render();
          });
        });
      }
      const form = document.getElementById('forced-password-form');
      if (!form) return;
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (forcedPasswordSubmitting) return;
        const t = FA.t;
        const fd = new FormData(form);
        const next = String(fd.get('newPassword') || '');
        const confirm = String(fd.get('confirmPassword') || '');
        if (next !== confirm) {
          forcedPasswordErrorKey = 'settings.password.mismatch';
          render();
          return;
        }
        if (next.length < 8) {
          forcedPasswordErrorKey = 'forcedPassword.tooShort';
          render();
          return;
        }
        forcedPasswordSubmitting = true;
        forcedPasswordErrorKey = '';
        render();
        FA.meApi
          .completeForcedPasswordChange(next)
          .then(function (data) {
            const apiUser = data && data.user ? data.user : null;
            return FA.authService.applyApiUser(apiUser).then(function (applied) {
              forcedPasswordSubmitting = false;
              if (!applied.ok) {
                forcedPasswordErrorKey = 'login.error';
                render();
                return;
              }
              forcedPasswordErrorKey = '';
              session = applied.session;
              window.location.hash = FA.defaultPathForRole(session.user.role);
              render();
            });
          })
          .catch(function (err) {
            forcedPasswordSubmitting = false;
            forcedPasswordErrorKey =
              err && err.errorKey
                ? err.errorKey
                : err && err.status === 422
                  ? 'forcedPassword.invalid'
                  : 'api.error';
            render();
          });
      });
    }

    function bindOnboardingEvents() {
      bindLangButtons(root);
      const retryBtn = document.getElementById('onboarding-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          onboardingState.statusLoadError = false;
          onboardingState.status = null;
          render();
          loadOnboardingStatus().then(function () {
            render();
          });
        });
      }
      const modeBtn = document.getElementById('onboarding-toggle-mode');
      if (modeBtn) {
        modeBtn.addEventListener('click', function () {
          onboardingState.uiMode = onboardingState.uiMode === 'claim' ? 'create' : 'claim';
          onboardingState.errorKey = '';
          render();
        });
      }
      const form = document.getElementById('onboarding-form');
      if (!form) return;
      const orgSelect = form.querySelector('[name="organizationId"]');
      if (orgSelect) {
        orgSelect.addEventListener('change', function () {
          onboardingState.organizationId = orgSelect.value;
        });
      }
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (onboardingState.submitting) return;
        const fd = new FormData(form);
        const password = String(fd.get('password') || '');
        const passwordConfirm = String(fd.get('passwordConfirm') || '');
        if (password.length < 8) {
          onboardingState.errorKey = 'onboarding.passwordShort';
          render();
          return;
        }
        if (password !== passwordConfirm) {
          onboardingState.errorKey = 'onboarding.passwordMismatch';
          render();
          return;
        }
        const claimOrgs =
          onboardingState.status && Array.isArray(onboardingState.status.organizations)
            ? onboardingState.status.organizations
            : [];
        const isClaim =
          onboardingState.uiMode === 'claim' &&
          onboardingState.status &&
          onboardingState.status.claimAvailable &&
          claimOrgs.length > 0;
        const payload = {
          mode: isClaim ? 'claim' : 'create',
          ownerName: String(fd.get('ownerName') || '').trim(),
          email: String(fd.get('email') || '').trim(),
          password: password,
        };
        if (isClaim) {
          payload.organizationId = String(fd.get('organizationId') || '').trim();
        } else {
          payload.academyName = String(fd.get('academyName') || '').trim();
          payload.city = String(fd.get('city') || '').trim() || null;
          payload.address = String(fd.get('address') || '').trim() || null;
          payload.phone = String(fd.get('phone') || '').trim() || null;
          if (!payload.academyName || payload.academyName.length < 2) {
            onboardingState.errorKey = 'onboarding.invalidAcademyName';
            render();
            return;
          }
        }
        onboardingState.submitting = true;
        onboardingState.errorKey = '';
        render();
        FA.onboardingApi
          .bootstrap(payload)
          .then(function () {
            return FA.authService.bootstrap();
          })
          .then(function (result) {
            onboardingState.submitting = false;
            session = (result && result.session) || FA.authService.getSession();
            onboardingAvailable = false;
            if (!session.isAuthenticated) {
              onboardingState.errorKey = 'onboarding.error';
              render();
              return;
            }
            window.location.hash = FA.defaultPathForRole(session.user.role);
            render();
          })
          .catch(function (err) {
            onboardingState.submitting = false;
            var code = err && err.code;
            if (code === 'BOOTSTRAP_ALREADY_COMPLETED' || (err && err.status === 409)) {
              onboardingState.errorKey =
                code === 'ORG_ALREADY_HAS_OWNER'
                  ? 'onboarding.orgHasOwner'
                  : 'onboarding.emailTaken';
            } else if (err && err.errorKey) {
              onboardingState.errorKey = err.errorKey;
            } else if (err && err.status === 422) {
              onboardingState.errorKey = 'api.validation';
            } else {
              onboardingState.errorKey = 'onboarding.error';
            }
            loadOnboardingStatus().then(function () {
              render();
            });
          });
      });
    }

    function bindCabinetEvents(withSidebar) {
      bindLangButtons(root);

      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          logoutBtn.disabled = true;
          FA.authService
            .logout()
            .then(function () {
              loginErrorKey = '';
              session = FA.authService.getSession();
              FA._livePeopleKey = null;
              FA._livePeopleLoadingKey = null;
              FA._livePeopleError = null;
              if (FA.liveStore) {
                FA.liveStore.lastProgressQuery = null;
                FA.liveStore.progressList = [];
                FA.liveStore.progressById = {};
                FA.liveStore.notificationsList = [];
                FA.liveStore.notificationsById = {};
                FA.liveStore.notificationsUnreadCount = 0;
                FA.liveStore.lastNotificationsQuery = null;
                FA.liveStore.tasksList = [];
                FA.liveStore.tasksById = {};
                FA.liveStore.lastTasksQuery = null;
                FA.liveStore.attentionItems = [];
                FA.liveStore.lastAttentionQuery = null;
              }
              window.location.hash = '/login';
              render();
            })
            .catch(function () {
              loginErrorKey = '';
              FA._livePeopleKey = null;
              FA._livePeopleLoadingKey = null;
              window.location.hash = '/login';
              render();
            });
        });
      }

      if (!withSidebar) return;

      root.querySelectorAll('[data-demo-role]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var role = btn.getAttribute('data-demo-role');
          FA.authService.switchRole(role).then(function (result) {
            if (!result.ok) return;
            session = result.session;
            FA._livePeopleKey = null;
            window.location.hash = FA.defaultPathForRole(session.user.role);
            render();
          });
        });
      });

      const toggle = document.getElementById('menu-toggle');
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      const sidebarClose = document.getElementById('sidebar-close');

      function closeMenu() {
        if (sidebar) sidebar.classList.remove('is-open');
        if (backdrop) backdrop.hidden = true;
        document.body.classList.remove('nav-open');
      }

      function openMenu() {
        if (sidebar) sidebar.classList.add('is-open');
        if (backdrop) backdrop.hidden = false;
        document.body.classList.add('nav-open');
      }

      if (toggle) {
        toggle.addEventListener('click', function () {
          if (!sidebar) return;
          if (sidebar.classList.contains('is-open')) closeMenu();
          else openMenu();
        });
      }

      if (sidebarClose) sidebarClose.addEventListener('click', closeMenu);
      if (backdrop) backdrop.addEventListener('click', closeMenu);

      const notifBell = document.getElementById('notif-bell-btn');
      const notifCenter = document.getElementById('notif-center');
      const notifWrap = notifBell && notifBell.closest('.notif-bell-wrap');
      if (notifBell && notifCenter) {
        notifBell.addEventListener('click', function (e) {
          e.stopPropagation();
          const open = notifCenter.hasAttribute('hidden');
          if (open) notifCenter.removeAttribute('hidden');
          else notifCenter.setAttribute('hidden', '');
          notifBell.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        root.addEventListener('click', function (ev) {
          if (!notifCenter || notifCenter.hasAttribute('hidden')) return;
          if (notifWrap && notifWrap.contains(ev.target)) return;
          notifCenter.setAttribute('hidden', '');
          notifBell.setAttribute('aria-expanded', 'false');
        });
      }

      function refreshNotifAndTasks() {
        const orgId = FA.toOrganizationId
          ? FA.toOrganizationId(FA.getSelectedAcademyId(session.user))
          : null;
        const jobs = [];
        if (FA.notificationsApi) {
          jobs.push(
            FA.notificationsApi
              .list({ organizationId: orgId || undefined, limit: 50 })
              .then(function () {
                return FA.notificationsApi.unreadCount({ organizationId: orgId || undefined });
              }),
          );
        }
        if (FA.tasksApi && session.user.role !== 'parent') {
          jobs.push(
            FA.tasksApi.list({
              organizationId: orgId,
              limit: 100,
              scope: 'all',
            }),
          );
        }
        if (FA.attentionApi && session.user.role !== 'parent' && orgId) {
          jobs.push(
            FA.attentionApi.list({
              organizationId: orgId,
              today: new Date().toISOString().slice(0, 10),
            }),
          );
        }
        return Promise.all(jobs).then(function () {
          render();
        });
      }

      root.querySelectorAll('[data-notif-read]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          const id = btn.getAttribute('data-notif-read');
          if (!id || !FA.notificationsApi) return;
          FA.notificationsApi.markRead(id).then(function () {
            return FA.notificationsApi.unreadCount({
              organizationId: FA.toOrganizationId
                ? FA.toOrganizationId(FA.getSelectedAcademyId(session.user))
                : undefined,
            });
          }).then(function () {
            render();
          });
        });
      });

      root.querySelectorAll('[data-notif-open]').forEach(function (link) {
        link.addEventListener('click', function () {
          const id = link.getAttribute('data-notif-open');
          if (!id || !FA.notificationsApi) return;
          FA.notificationsApi.markRead(id).then(function () {
            return FA.notificationsApi.unreadCount({
              organizationId: FA.toOrganizationId
                ? FA.toOrganizationId(FA.getSelectedAcademyId(session.user))
                : undefined,
            });
          });
        });
      });

      const markAllBtn = document.getElementById('notif-mark-all');
      if (markAllBtn) {
        markAllBtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          const orgId = FA.toOrganizationId
            ? FA.toOrganizationId(FA.getSelectedAcademyId(session.user))
            : undefined;
          FA.notificationsApi.markAllRead({ organizationId: orgId }).then(function () {
            render();
          });
        });
      }

      root.querySelectorAll('[data-tasks-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA._tasksFilter = btn.getAttribute('data-tasks-filter') || 'open';
          render();
        });
      });

      const taskForm = document.getElementById('task-create-form');
      if (taskForm) {
        taskForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(taskForm);
          const orgId = FA.toOrganizationId
            ? FA.toOrganizationId(FA.getSelectedAcademyId(session.user))
            : null;
          const dueRaw = fd.get('dueAt');
          FA.tasksApi
            .create({
              organizationId: orgId,
              title: String(fd.get('title') || '').trim(),
              description: String(fd.get('description') || '').trim() || null,
              assigneeUserId: String(fd.get('assigneeUserId') || ''),
              priority: String(fd.get('priority') || 'normal'),
              dueAt: dueRaw ? new Date(String(dueRaw)).toISOString() : null,
            })
            .then(function () {
              return refreshNotifAndTasks();
            })
            .catch(function () {
              alert(FA.t('api.error'));
            });
        });
      }

      root.querySelectorAll('[data-task-complete]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA.tasksApi.complete(btn.getAttribute('data-task-complete')).then(refreshNotifAndTasks);
        });
      });
      root.querySelectorAll('[data-task-cancel]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA.tasksApi.cancel(btn.getAttribute('data-task-cancel')).then(refreshNotifAndTasks);
        });
      });
      root.querySelectorAll('[data-task-start]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA.tasksApi
            .update(btn.getAttribute('data-task-start'), { status: 'in_progress' })
            .then(refreshNotifAndTasks);
        });
      });

      root.querySelectorAll('.sidebar__link').forEach((link) => {
        link.addEventListener('click', function () {
          if (window.matchMedia('(max-width: 899px)').matches) closeMenu();
        });
      });

      const addExpenseBtn = document.getElementById('add-expense-btn');
      if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', function () {
          FA.modals.openExpenseForm();
        });
      }

      const addProgressBtn = document.getElementById('add-progress-btn');
      if (addProgressBtn) {
        addProgressBtn.addEventListener('click', function () {
          FA.modals.openProgressForm();
        });
      }

      const addApplicationBtn = document.getElementById('add-application-btn');
      if (addApplicationBtn) {
        addApplicationBtn.addEventListener('click', function () {
          FA.modals.openApplicationForm();
        });
      }

      const addAcademyBtn = document.getElementById('add-academy-btn');
      if (addAcademyBtn) {
        addAcademyBtn.addEventListener('click', function () {
          FA.modals.openAcademyForm();
        });
      }

      const academySettingsForm = document.getElementById('academy-settings-form');
      if (academySettingsForm) {
        academySettingsForm.addEventListener('submit', function (event) {
          event.preventDefault();
          const t = FA.t;
          const errEl = document.getElementById('academy-settings-error');
          const okEl = document.getElementById('academy-settings-ok');
          const saveBtn = document.getElementById('academy-settings-save');
          if (errEl) {
            errEl.hidden = true;
            errEl.textContent = '';
          }
          if (okEl) {
            okEl.hidden = true;
            okEl.textContent = '';
          }
          const orgId = academySettingsForm.getAttribute('data-organization-id');
          const fd = new FormData(academySettingsForm);
          const name = String(fd.get('name') || '').trim();
          if (!orgId || name.length < 2 || name.length > 100) {
            if (errEl) {
              errEl.hidden = false;
              errEl.textContent = t('settings.academy.invalidName');
            }
            return;
          }
          const apiSession =
            FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
          if (!apiSession || !FA.organizationsApi || !FA.organizationsApi.update) {
            if (errEl) {
              errEl.hidden = false;
              errEl.textContent = t('settings.academy.error');
            }
            return;
          }
          const payload = {
            name: name,
            city: String(fd.get('city') || '').trim() || null,
            address: String(fd.get('address') || '').trim() || null,
            phone: String(fd.get('phone') || '').trim() || null,
            description: String(fd.get('description') || '').trim() || null,
          };
          const statusVal = fd.get('status');
          if (statusVal) payload.status = String(statusVal);
          if (saveBtn) saveBtn.disabled = true;
          FA.organizationsApi
            .update(orgId, payload)
            .then(function () {
              if (okEl) {
                okEl.hidden = false;
                okEl.textContent = t('settings.academy.saved');
              }
              FA._livePeopleKey = null;
              if (typeof FA.refreshApp === 'function') FA.refreshApp();
              else render();
            })
            .catch(function (err) {
              if (errEl) {
                errEl.hidden = false;
                errEl.textContent =
                  err && err.errorKey ? t(err.errorKey) : t('settings.academy.error');
              }
            })
            .finally(function () {
              if (saveBtn) saveBtn.disabled = false;
            });
        });
      }

      root.querySelectorAll('[data-settings-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA._settingsTab = btn.getAttribute('data-settings-tab') || 'profile';
          FA._livePeopleKey = null;
          render();
        });
      });

      const meProfileForm = document.getElementById('me-profile-form');
      if (meProfileForm) {
        meProfileForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const t = FA.t;
          const errEl = document.getElementById('me-profile-error');
          const okEl = document.getElementById('me-profile-ok');
          if (errEl) {
            errEl.hidden = true;
            errEl.textContent = '';
          }
          if (okEl) okEl.hidden = true;
          const fd = new FormData(meProfileForm);
          FA.meApi
            .update({
              name: String(fd.get('name') || '').trim(),
              email: String(fd.get('email') || '').trim(),
              phone: String(fd.get('phone') || '').trim() || null,
            })
            .then(function (u) {
              FA._meProfile = u;
              if (session && session.user) {
                session.user.name = u.name;
                session.user.email = u.email;
                session.user.phone = u.phone;
              }
              if (okEl) {
                okEl.hidden = false;
                okEl.textContent = t('settings.saved');
              }
              FA._livePeopleKey = null;
              render();
            })
            .catch(function (err) {
              if (errEl) {
                errEl.hidden = false;
                errEl.textContent =
                  err && err.status === 409
                    ? t('settings.emailTaken')
                    : err && err.errorKey
                      ? t(err.errorKey)
                      : t('api.error');
              }
            });
        });
      }

      const mePasswordForm = document.getElementById('me-password-form');
      if (mePasswordForm) {
        mePasswordForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const t = FA.t;
          const errEl = document.getElementById('me-password-error');
          const okEl = document.getElementById('me-password-ok');
          if (errEl) {
            errEl.hidden = true;
            errEl.textContent = '';
          }
          if (okEl) okEl.hidden = true;
          const fd = new FormData(mePasswordForm);
          const next = String(fd.get('newPassword') || '');
          const confirm = String(fd.get('confirmPassword') || '');
          if (next !== confirm) {
            if (errEl) {
              errEl.hidden = false;
              errEl.textContent = t('settings.password.mismatch');
            }
            return;
          }
          FA.meApi
            .changePassword(String(fd.get('currentPassword') || ''), next)
            .then(function () {
              if (okEl) {
                okEl.hidden = false;
                okEl.textContent = t('settings.password.changed');
              }
              mePasswordForm.reset();
            })
            .catch(function (err) {
              if (errEl) {
                errEl.hidden = false;
                errEl.textContent =
                  err && err.status === 401
                    ? t('settings.password.wrong')
                    : err && err.errorKey
                      ? t(err.errorKey)
                      : t('api.error');
              }
            });
        });
      }

      const auditFiltersForm = document.getElementById('audit-filters-form');
      if (auditFiltersForm) {
        auditFiltersForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(auditFiltersForm);
          FA._auditFilters = {
            from: String(fd.get('from') || ''),
            to: String(fd.get('to') || ''),
            action: String(fd.get('action') || '').trim(),
            entityType: String(fd.get('entityType') || '').trim(),
          };
          FA._auditPage = 1;
          FA._livePeopleKey = null;
          render();
        });
      }
      const auditPrev = document.getElementById('audit-prev');
      if (auditPrev) {
        auditPrev.addEventListener('click', function () {
          FA._auditPage = Math.max(1, (FA._auditPage || 1) - 1);
          FA._livePeopleKey = null;
          render();
        });
      }
      const auditNext = document.getElementById('audit-next');
      if (auditNext) {
        auditNext.addEventListener('click', function () {
          FA._auditPage = (FA._auditPage || 1) + 1;
          FA._livePeopleKey = null;
          render();
        });
      }
      root.querySelectorAll('[data-audit-open]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA._auditDetailId = btn.getAttribute('data-audit-open');
          render();
        });
      });
      const auditClose = document.getElementById('audit-detail-close');
      if (auditClose) {
        auditClose.addEventListener('click', function () {
          FA._auditDetailId = null;
          render();
        });
      }

      const academyBackBtn = document.getElementById('academy-back-btn');
      if (academyBackBtn) {
        academyBackBtn.addEventListener('click', function () {
          FA._academyViewId = null;
          render();
        });
      }

      root.querySelectorAll('[data-open-academy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA._academyViewId = btn.getAttribute('data-open-academy');
          render();
        });
      });

      root.querySelectorAll('[data-edit-academy]').forEach(function (btn) {
        btn.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          FA.modals.openAcademyForm(btn.getAttribute('data-edit-academy'));
        });
      });

      root.querySelectorAll('[data-suspend-academy]').forEach(function (btn) {
        btn.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          FA.modals.confirmAcademyStatus(btn.getAttribute('data-suspend-academy'), 'suspended');
        });
      });

      root.querySelectorAll('[data-resume-academy]').forEach(function (btn) {
        btn.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          FA.modals.confirmAcademyStatus(btn.getAttribute('data-resume-academy'), 'active');
        });
      });

      root.querySelectorAll('[data-archive-academy]').forEach(function (btn) {
        btn.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          FA.modals.confirmAcademyStatus(btn.getAttribute('data-archive-academy'), 'archived');
        });
      });

      root.querySelectorAll('[data-set-academy]').forEach(function (link) {
        link.addEventListener('click', function () {
          const id = link.getAttribute('data-set-academy');
          if (id) FA.setSelectedAcademyId(session.user, id);
          FA._academyViewId = null;
        });
      });

      // Banner when selected academy is suspended
      const selectedAcad = FA.getSelectedAcademyId(session.user);
      if (selectedAcad && FA.getAcademyById(selectedAcad) && FA.getAcademyById(selectedAcad).status === 'suspended') {
        const contentEl = root.querySelector('.content');
        if (contentEl && !contentEl.querySelector('.acad-suspend-banner')) {
          const banner = document.createElement('p');
          banner.className = 'auth-error acad-suspend-banner';
          banner.setAttribute('role', 'status');
          banner.textContent = FA.t('owner.academies.suspendedToast');
          contentEl.insertBefore(banner, contentEl.firstChild);
        }
      }

      const addEmployeeBtn = document.getElementById('add-employee-btn');
      if (addEmployeeBtn) {
        addEmployeeBtn.addEventListener('click', function () {
          FA.modals.openEmployeeForm(session.user);
        });
      }

      const addChildBtn = document.getElementById('add-child-btn');
      if (addChildBtn) {
        addChildBtn.addEventListener('click', function () {
          FA.modals.openAddChildForm(session.user);
        });
      }

      const addGroupBtn = document.getElementById('add-group-btn');
      if (addGroupBtn) {
        addGroupBtn.addEventListener('click', function () {
          FA.modals.openGroupForm(session.user);
        });
      }

      root.querySelectorAll('[data-users-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA._usersTab = btn.getAttribute('data-users-tab') || 'staff';
          FA._livePeopleKey = null;
          render();
        });
      });

      root.querySelectorAll('[data-set-users-tab]').forEach(function (link) {
        link.addEventListener('click', function () {
          FA._usersTab = link.getAttribute('data-set-users-tab') || 'staff';
          FA._livePeopleKey = null;
        });
      });

      root.querySelectorAll('[data-edit-staff]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA.modals.openStaffEdit(btn.getAttribute('data-edit-staff'));
        });
      });

      root.querySelectorAll('[data-manage-parent]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          FA.modals.openParentAccess(btn.getAttribute('data-manage-parent'));
        });
      });

      const addParentBtn = document.getElementById('add-parent-btn');
      if (addParentBtn) {
        addParentBtn.addEventListener('click', function () {
          const academyId =
            session.user && FA.getSelectedAcademyId
              ? FA.getSelectedAcademyId(session.user)
              : null;
          FA.modals.openCreateParent(academyId);
        });
      }

      const addSessionBtn = document.getElementById('add-session-btn');
      if (addSessionBtn) {
        addSessionBtn.addEventListener('click', function () {
          FA.modals.openSessionForm();
        });
      }

      const scheduleFilterType = document.getElementById('schedule-filter-type');
      if (scheduleFilterType) {
        scheduleFilterType.addEventListener('change', function () {
          FA._scheduleFilter = { type: scheduleFilterType.value || 'all' };
          render();
        });
      }

      const academySelect = document.getElementById('academy-select');
      if (academySelect) {
        academySelect.addEventListener('change', function () {
          FA.setSelectedAcademyId(session.user, academySelect.value);
          FA._livePeopleKey = null;
          render();
        });
      }

      const appsSearch = document.getElementById('apps-search');
      const appsSource = document.getElementById('apps-filter-source');
      const appsStatus = document.getElementById('apps-filter-status');

      if (appsSearch) {
        let searchTimer = 0;
        appsSearch.addEventListener('input', function () {
          window.clearTimeout(searchTimer);
          searchTimer = window.setTimeout(function () {
            FA._appFilters = {
              q: appsSearch.value,
              source: appsSource ? appsSource.value : 'all',
              status: appsStatus ? appsStatus.value : 'all',
            };
            FA._restoreAppsSearchFocus = true;
            render();
          }, 220);
        });
      }
      if (appsSource) {
        appsSource.addEventListener('change', function () {
          FA._appFilters = {
            q: appsSearch ? appsSearch.value : '',
            source: appsSource.value,
            status: appsStatus ? appsStatus.value : 'all',
          };
          render();
        });
      }
      if (appsStatus) {
        appsStatus.addEventListener('change', function () {
          FA._appFilters = {
            q: appsSearch ? appsSearch.value : '',
            source: appsSource ? appsSource.value : 'all',
            status: appsStatus.value,
          };
          render();
        });
      }

      const paySearch = document.getElementById('pay-search');
      const payStatus = document.getElementById('pay-filter-status');
      const payMethod = document.getElementById('pay-filter-method');
      if (paySearch) {
        let payTimer = 0;
        paySearch.addEventListener('input', function () {
          window.clearTimeout(payTimer);
          payTimer = window.setTimeout(function () {
            FA._payFilters = {
              q: paySearch.value,
              status: payStatus ? payStatus.value : 'all',
              method: payMethod ? payMethod.value : 'all',
            };
            FA._restorePaySearchFocus = true;
            render();
          }, 220);
        });
      }
      if (payStatus) {
        payStatus.addEventListener('change', function () {
          FA._payFilters = {
            q: paySearch ? paySearch.value : '',
            status: payStatus.value,
            method: payMethod ? payMethod.value : 'all',
          };
          render();
        });
      }
      if (payMethod) {
        payMethod.addEventListener('change', function () {
          FA._payFilters = {
            q: paySearch ? paySearch.value : '',
            status: payStatus ? payStatus.value : 'all',
            method: payMethod.value,
          };
          render();
        });
      }

      const childrenSearch = document.getElementById('children-search');
      const childrenGroup = document.getElementById('children-filter-group');
      const childrenCoach = document.getElementById('children-filter-coach');
      const childrenStatus = document.getElementById('children-filter-status');
      const childrenSub = document.getElementById('children-filter-sub');
      function syncChildFilters() {
        FA._childFilters = {
          q: childrenSearch ? childrenSearch.value : '',
          groupId: childrenGroup ? childrenGroup.value : 'all',
          coachId: childrenCoach ? childrenCoach.value : 'all',
          status: childrenStatus ? childrenStatus.value : 'active',
          hasSub: childrenSub ? childrenSub.value : 'all',
        };
      }
      if (childrenSearch) {
        let childTimer = 0;
        childrenSearch.addEventListener('input', function () {
          window.clearTimeout(childTimer);
          childTimer = window.setTimeout(function () {
            syncChildFilters();
            FA._restoreChildrenSearchFocus = true;
            render();
          }, 220);
        });
      }
      [childrenGroup, childrenCoach, childrenStatus, childrenSub].forEach(function (el) {
        if (!el) return;
        el.addEventListener('change', function () {
          syncChildFilters();
          if (el === childrenStatus) {
            FA._livePeopleKey = null;
            if (FA.liveStore) FA.liveStore.lastChildrenQuery = null;
          }
          render();
        });
      });

      const analyticsPeriodKey = document.getElementById('analytics-period-key');
      const analyticsFrom = document.getElementById('analytics-period-from');
      const analyticsTo = document.getElementById('analytics-period-to');
      function syncAnalyticsPeriod() {
        const key = analyticsPeriodKey ? analyticsPeriodKey.value : 'month';
        FA._analyticsPeriod = {
          key: key,
          from: analyticsFrom ? analyticsFrom.value : '',
          to: analyticsTo ? analyticsTo.value : '',
        };
        if (FA.liveStore) {
          FA.liveStore.lastDashboardAnalyticsQuery = null;
          FA.liveStore.lastFinancialAnalyticsQuery = null;
          FA.liveStore.lastAttendanceAnalyticsQuery = null;
        }
        FA._livePeopleKey = null;
      }
      if (analyticsPeriodKey) {
        analyticsPeriodKey.addEventListener('change', function () {
          syncAnalyticsPeriod();
          render();
        });
      }
      if (analyticsFrom) {
        analyticsFrom.addEventListener('change', function () {
          if (analyticsPeriodKey) analyticsPeriodKey.value = 'custom';
          syncAnalyticsPeriod();
          render();
        });
      }
      if (analyticsTo) {
        analyticsTo.addEventListener('change', function () {
          if (analyticsPeriodKey) analyticsPeriodKey.value = 'custom';
          syncAnalyticsPeriod();
          render();
        });
      }
      if (FA._restorePaySearchFocus) {
        FA._restorePaySearchFocus = false;
        const payEl = document.getElementById('pay-search');
        if (payEl) {
          payEl.focus();
          const len = payEl.value.length;
          try {
            payEl.setSelectionRange(len, len);
          } catch (e) {
            /* ignore */
          }
        }
      }

      if (FA._restoreAppsSearchFocus) {
        FA._restoreAppsSearchFocus = false;
        const searchEl = document.getElementById('apps-search');
        if (searchEl) {
          searchEl.focus();
          const len = searchEl.value.length;
          try {
            searchEl.setSelectionRange(len, len);
          } catch (e) {
            /* ignore */
          }
        }
      }

      if (FA._restoreChildrenSearchFocus) {
        FA._restoreChildrenSearchFocus = false;
        const childSearchEl = document.getElementById('children-search');
        if (childSearchEl) {
          childSearchEl.focus();
          const len = childSearchEl.value.length;
          try {
            childSearchEl.setSelectionRange(len, len);
          } catch (e) {
            /* ignore */
          }
        }
      }

      FA.bindEntityLinks(root);

      root.querySelectorAll('.att-open-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sid = btn.getAttribute('data-att-session');
          if (sid && FA.modals && FA.modals.openSessionAttendance) {
            FA.modals.openSessionAttendance(sid);
          } else if (sid && FA.modals && FA.modals.openSession) {
            FA.modals.openSession(sid);
          }
        });
      });

      root.querySelectorAll('.att-status-select').forEach(function (select) {
        select.addEventListener('change', function () {
          const childId = select.getAttribute('data-att-child');
          const sessionId = select.getAttribute('data-att-session');
          const status = select.value;
          if (FA.attendanceApi && FA.attendanceApi.upsert) {
            FA.attendanceApi
              .upsert(sessionId, childId, status)
              .then(function () {
                if (FA.modals && FA.modals.toast) {
                  FA.modals.toast(FA.t('owner.attendance.saved'));
                }
              })
              .catch(function (err) {
                if (FA.modals && FA.modals.toast) {
                  FA.modals.toast(FA.t((err && err.errorKey) || 'api.error'));
                }
                if (typeof FA.refreshApp === 'function') FA.refreshApp();
              });
            return;
          }
          const result = FA.setAttendanceStatus(childId, sessionId, status);
          if (!result.ok) {
            if (FA.modals && FA.modals.toast) {
              FA.modals.toast(FA.t(result.errorKey || 'denied.title'));
            }
            return;
          }
          if (FA.modals && FA.modals.toast) {
            FA.modals.toast(FA.t('owner.attendance.saved'));
          }
          if (typeof FA.refreshApp === 'function') FA.refreshApp();
        });
      });

      const parentChildSelect = document.getElementById('parent-active-child');
      if (parentChildSelect) {
        parentChildSelect.addEventListener('change', function () {
          const nextId = parentChildSelect.value;
          const result = FA.setActiveChildId(session.user, nextId);
          if (!result.ok) {
            if (FA.modals && FA.modals.toast) FA.modals.toast(FA.t(result.errorKey || 'denied.title'));
            return;
          }
          if (typeof FA.refreshApp === 'function') FA.refreshApp();
        });
      }
      root.querySelectorAll('[data-select-child]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextId = btn.getAttribute('data-select-child');
          const result = FA.setActiveChildId(session.user, nextId);
          if (!result.ok) {
            if (FA.modals && FA.modals.toast) FA.modals.toast(FA.t(result.errorKey || 'denied.title'));
            return;
          }
          if (typeof FA.refreshApp === 'function') FA.refreshApp();
        });
      });
    }

    window.addEventListener('hashchange', function () {
      if (!bootReady) return;
      loginErrorKey = '';
      onboardingState.errorKey = '';
      var path = currentPath();
      if (
        !session.isAuthenticated &&
        path === '/onboarding' &&
        (!onboardingState.status || onboardingState.statusLoadError)
      ) {
        loadOnboardingStatus().then(function () {
          render();
        });
        return;
      }
      render();
    });

    root.innerHTML = renderAuthChecking();

    FA.authService
      .bootstrap()
      .then(function (result) {
        session = (result && result.session) || FA.authService.getSession();
        return loadOnboardingStatus().then(function () {
          bootReady = true;
          if (!window.location.hash || window.location.hash === '#') {
            window.location.hash = session.isAuthenticated
              ? FA.defaultPathForRole(session.user.role)
              : '/login';
          }
          render();
        });
      })
      .catch(function (err) {
        session = FA.authService.getSession();
        loginErrorKey = (err && err.errorKey) || 'login.network';
        return loadOnboardingStatus().then(function () {
          bootReady = true;
          if (!window.location.hash || window.location.hash === '#') {
            window.location.hash = '/login';
          }
          render();
        });
      });
  };
})(window.FootballAcademy);
