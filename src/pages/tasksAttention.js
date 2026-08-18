/* global FootballAcademy */
(function (FA) {
  function esc(s) {
    return FA.ui.escapeHtml(String(s == null ? '' : s));
  }

  function taskStatusLabel(status) {
    var key = 'task.status.' + status;
    var label = FA.t(key);
    return label === key ? status : label;
  }

  function taskPriorityLabel(priority) {
    var key = 'task.priority.' + priority;
    var label = FA.t(key);
    return label === key ? priority : label;
  }

  function formatDue(dueAt) {
    if (!dueAt) return '—';
    var d = String(dueAt);
    return d.indexOf('T') >= 0 ? d.slice(0, 16).replace('T', ' ') : d.slice(0, 10);
  }

  FA.renderAttentionPanel = function (user) {
    var t = FA.t;
    if (!user || user.role === 'parent') return '';
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    var items = apiSession
      ? FA.getLiveAttention
        ? FA.getLiveAttention()
        : FA.liveStore && FA.liveStore.attentionItems
          ? FA.liveStore.attentionItems
          : []
      : [];
    var err =
      apiSession && FA.liveStore && FA.liveStore.attentionError
        ? `<p class="muted">${esc(t('api.error'))}</p>`
        : '';
    if (!items.length) {
      return FA.ui.panel(
        t('attention.title'),
        err + `<p class="muted">${esc(t('attention.empty'))}</p>`,
      );
    }
    var rows = items.slice(0, 12).map(function (item) {
      var href =
        FA.hrefForEntity && item.entityType
          ? FA.hrefForEntity(user, item.entityType, item.entityId)
          : '#';
      return [
        esc(item.severity || '—'),
        item.entityType && item.entityId
          ? { html: `<a href="${esc(href)}">${esc(item.title)}</a>` }
          : item.title || '—',
        item.description || '—',
        item.occurredAt ? String(item.occurredAt).slice(0, 10) : '—',
      ];
    });
    return FA.ui.panel(
      t('attention.title'),
      err +
        FA.ui.dataTable(
          [t('attention.severity'), t('col.title'), t('col.description'), t('col.date')],
          rows,
        ),
    );
  };

  FA.renderMyTasksPanel = function (user) {
    var t = FA.t;
    if (!user || user.role === 'parent') return '';
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    var all = apiSession ? (FA.getLiveTasks ? FA.getLiveTasks() : []) : [];
    var mine = all.filter(function (task) {
      return task.assigneeUserId === user.id && !['completed', 'cancelled'].includes(task.status);
    });
    var href = FA.hrefFor ? FA.hrefFor(user, 'tasks') : '#';
    if (!mine.length) {
      return FA.ui.panel(
        t('tasks.mine'),
        `<p class="muted">${esc(t('tasks.empty'))}</p>
         <p class="child-block__actions"><a class="btn btn--ghost" href="${esc(href)}">${esc(
          t('nav.tasks'),
        )}</a></p>`,
      );
    }
    return FA.ui.panel(
      t('tasks.mine'),
      FA.ui.dataTable(
        [t('col.title'), t('tasks.priority'), t('tasks.due'), t('col.status')],
        mine.slice(0, 8).map(function (task) {
          return [
            task.title + (task.overdue ? '!' : ''),
            taskPriorityLabel(task.priority),
            formatDue(task.dueAt),
            taskStatusLabel(task.status),
          ];
        }),
      ) +
        `<p class="child-block__actions"><a class="btn btn--ghost" href="${esc(href)}">${esc(
          t('nav.tasks'),
        )}</a></p>`,
    );
  };

  FA.renderTasksPage = function (ctx) {
    var t = FA.t;
    var user = ctx.user;
    if (!user || user.role === 'parent') {
      return `<div class="denied-page"><h1>${esc(t('denied.title'))}</h1></div>`;
    }
    var apiSession =
      FA.authService && FA.authService.isAuthenticated && FA.authService.isAuthenticated();
    var filter = FA._tasksFilter || 'open';
    var tasks = apiSession ? (FA.getLiveTasks ? FA.getLiveTasks() : []) : [];
    var now = Date.now();

    function matchFilter(task) {
      if (filter === 'mine') return task.assigneeUserId === user.id;
      if (filter === 'all') return true;
      if (filter === 'open') return task.status === 'open';
      if (filter === 'in_progress') return task.status === 'in_progress';
      if (filter === 'completed') return task.status === 'completed';
      if (filter === 'cancelled') return task.status === 'cancelled';
      if (filter === 'overdue') {
        return (
          !!task.dueAt &&
          !['completed', 'cancelled'].includes(task.status) &&
          new Date(task.dueAt).getTime() < now
        );
      }
      return true;
    }

    var list = tasks.filter(matchFilter);
    var canCreate = user.role === 'owner' || user.role === 'co_owner' || user.role === 'admin';
    var employees =
      FA.liveStore && Array.isArray(FA.liveStore.employeesList)
        ? FA.liveStore.employeesList.filter(function (e) {
            return e && e.id && e.status !== 'blocked' && e.role !== 'parent';
          })
        : [];

    var filters = [
      ['mine', t('tasks.filter.mine')],
      ['all', t('tasks.filter.all')],
      ['open', t('tasks.filter.open')],
      ['in_progress', t('tasks.filter.inProgress')],
      ['completed', t('tasks.filter.completed')],
      ['overdue', t('tasks.filter.overdue')],
      ['cancelled', t('tasks.filter.cancelled')],
    ]
      .map(function (f) {
        var active = filter === f[0] ? ' is-active' : '';
        return `<button type="button" class="btn btn--ghost tasks-filter${active}" data-tasks-filter="${esc(
          f[0],
        )}">${esc(f[1])}</button>`;
      })
      .join('');

    var createForm = canCreate
      ? `
      <form class="tasks-create" id="task-create-form">
        <h3>${esc(t('tasks.create'))}</h3>
        <label class="form-field"><span>${esc(t('col.title'))}</span>
          <input name="title" required maxlength="200" /></label>
        <label class="form-field"><span>${esc(t('col.description'))}</span>
          <textarea name="description" rows="2" maxlength="2000"></textarea></label>
        <label class="form-field"><span>${esc(t('tasks.assignee'))}</span>
          <select name="assigneeUserId" required>
            <option value="">—</option>
            ${employees
              .map(function (e) {
                return `<option value="${esc(e.id)}">${esc(e.name || e.email || e.id)}</option>`;
              })
              .join('')}
          </select></label>
        <label class="form-field"><span>${esc(t('tasks.priority'))}</span>
          <select name="priority">
            <option value="low">${esc(t('task.priority.low'))}</option>
            <option value="normal" selected>${esc(t('task.priority.normal'))}</option>
            <option value="high">${esc(t('task.priority.high'))}</option>
            <option value="urgent">${esc(t('task.priority.urgent'))}</option>
          </select></label>
        <label class="form-field"><span>${esc(t('tasks.due'))}</span>
          <input name="dueAt" type="datetime-local" /></label>
        <button type="submit" class="btn">${esc(t('tasks.create'))}</button>
      </form>`
      : '';

    var table = list.length
      ? FA.ui.dataTable(
          [
            t('col.title'),
            t('tasks.assignee'),
            t('tasks.priority'),
            t('tasks.due'),
            t('col.status'),
            t('col.actions'),
          ],
          list.map(function (task) {
            var actions = [];
            if (task.status === 'open' || task.status === 'in_progress') {
              actions.push(
                `<button type="button" class="btn btn--ghost btn--sm" data-task-complete="${esc(
                  task.id,
                )}">${esc(t('tasks.complete'))}</button>`,
              );
              actions.push(
                `<button type="button" class="btn btn--ghost btn--sm" data-task-cancel="${esc(
                  task.id,
                )}">${esc(t('tasks.cancel'))}</button>`,
              );
            }
            if (task.status === 'open') {
              actions.push(
                `<button type="button" class="btn btn--ghost btn--sm" data-task-start="${esc(
                  task.id,
                )}">${esc(t('tasks.start'))}</button>`,
              );
            }
            var entity =
              task.entityType && task.entityId
                ? FA.hrefForEntity
                  ? `<a href="${esc(
                      FA.hrefForEntity(user, task.entityType, task.entityId),
                    )}">${esc(task.entityType)}</a>`
                  : esc(task.entityType)
                : '—';
            return [
              (task.overdue ? '! ' : '') + task.title,
              task.assigneeName || '—',
              taskPriorityLabel(task.priority),
              formatDue(task.dueAt),
              taskStatusLabel(task.status) + (entity !== '—' ? ' · ' + entity : ''),
              { html: actions.join(' ') || '—' },
            ];
          }),
        )
      : `<p class="muted">${esc(t('tasks.empty'))}</p>`;

    return `
      ${FA.ui.pageHeader(t('nav.tasks'), t('tasks.sub'))}
      <div class="tasks-toolbar">${filters}</div>
      ${createForm}
      ${table}
    `;
  };

  FA.renderNotificationsPanelHtml = function (user) {
    var t = FA.t;
    var items = FA.getLiveNotifications ? FA.getLiveNotifications() : [];
    var unread = (FA.liveStore && FA.liveStore.notificationsUnreadCount) || 0;
    var list = items.length
      ? items
          .slice(0, 30)
          .map(function (n) {
            var href = FA.notificationDeepLink ? FA.notificationDeepLink(user, n) : '#';
            var unreadCls = n.readAt ? '' : ' is-unread';
            return `<li class="notif-item${unreadCls}" data-notif-id="${esc(n.id)}">
              <a class="notif-item__link" href="${esc(href)}" data-notif-open="${esc(n.id)}">
                <strong>${esc(n.title)}</strong>
                <span class="notif-item__body">${esc(n.body || '')}</span>
                <span class="notif-item__meta">${esc(
                  n.createdAt ? String(n.createdAt).slice(0, 16).replace('T', ' ') : '',
                )}</span>
              </a>
              ${
                n.readAt
                  ? ''
                  : `<button type="button" class="btn btn--ghost btn--sm" data-notif-read="${esc(
                      n.id,
                    )}">${esc(t('notif.markRead'))}</button>`
              }
            </li>`;
          })
          .join('')
      : `<li class="notif-empty">${esc(t('notif.empty'))}</li>`;

    return `
      <div class="notif-center" id="notif-center" hidden>
        <div class="notif-center__head">
          <strong>${esc(t('notif.title'))}</strong>
          <span class="muted">${esc(t('notif.unread'))}: ${unread}</span>
          <button type="button" class="btn btn--ghost btn--sm" id="notif-mark-all">${esc(
            t('notif.markAll'),
          )}</button>
        </div>
        <ul class="notif-center__list">${list}</ul>
      </div>
    `;
  };

  FA.renderNotifBellHtml = function (user) {
    var t = FA.t;
    var count = (FA.liveStore && FA.liveStore.notificationsUnreadCount) || 0;
    var badge =
      count > 0
        ? `<span class="notif-bell__badge" aria-hidden="true">${count > 99 ? '99+' : count}</span>`
        : '';
    return `
      <div class="notif-bell-wrap">
        <button type="button" class="notif-bell" id="notif-bell-btn" aria-label="${esc(
          t('notif.title'),
        )}" aria-expanded="false">
          <span class="notif-bell__icon" aria-hidden="true"></span>${badge}
        </button>
        ${FA.renderNotificationsPanelHtml(user)}
      </div>
    `;
  };
})(window.FootballAcademy);
