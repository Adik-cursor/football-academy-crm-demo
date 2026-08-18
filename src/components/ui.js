/* global FootballAcademy */
(function (FA) {
  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  FA.ui = {
    escapeHtml,

    pageHeader(title, subtitle, actionsHtml) {
      return `
        <header class="page-header">
          <div class="page-header__main">
            <div>
              <h1>${escapeHtml(title)}</h1>
              ${subtitle ? `<p class="page-header__sub">${escapeHtml(subtitle)}</p>` : ''}
            </div>
            ${actionsHtml ? `<div class="page-header__actions">${actionsHtml}</div>` : ''}
          </div>
        </header>
      `;
    },

    /**
     * @param {{label:string,value:string|number,hint?:string,href?:string}[]} items
     */
    statGrid(items) {
      return `
        <div class="stat-grid">
          ${items
            .map((item) => {
              const inner = `
                <p class="stat-card__label">${escapeHtml(item.label)}</p>
                <p class="stat-card__value">${escapeHtml(String(item.value))}</p>
                ${item.hint ? `<p class="stat-card__hint">${escapeHtml(item.hint)}</p>` : ''}
                ${item.href ? `<span class="stat-card__go">${escapeHtml(FA.t('common.open'))}</span>` : ''}
              `;
              if (item.href) {
                return `<a class="stat-card stat-card--link" href="${escapeHtml(item.href)}"${
                  item.tab ? ` data-set-users-tab="${escapeHtml(item.tab)}"` : ''
                }${item.academySwitch ? ` data-set-academy="${escapeHtml(item.academySwitch)}"` : ''}>${inner}</a>`;
              }
              return `<article class="stat-card">${inner}</article>`;
            })
            .join('')}
        </div>
      `;
    },

    /**
     * Cells may be string/number or { html: string }.
     * @param {string[]} columns
     * @param {Array<Array<string|number|{html:string}>>} rows
     */
    dataTable(columns, rows) {
      return `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>${columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map((row) => {
                        const cells = row
                          .map((cell) => {
                            if (cell && typeof cell === 'object' && Object.prototype.hasOwnProperty.call(cell, 'html')) {
                              return `<td>${cell.html}</td>`;
                            }
                            return `<td>${escapeHtml(cell)}</td>`;
                          })
                          .join('');
                        return `<tr>${cells}</tr>`;
                      })
                      .join('')
                  : `<tr><td colspan="${columns.length}">${escapeHtml(FA.t('common.noData'))}</td></tr>`
              }
            </tbody>
          </table>
        </div>
      `;
    },

    panel(title, bodyHtml) {
      return `
        <section class="panel">
          <h2 class="panel__title">${escapeHtml(title)}</h2>
          <div class="panel__body">${bodyHtml}</div>
        </section>
      `;
    },

    bulletList(items) {
      return `<ul class="bullet-list">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`;
    },

    attendanceLabel(status) {
      return FA.statusLabel(status);
    },

    sessionTypeLabel(type) {
      const code = type === 'game' ? 'game' : 'training';
      return FA.t('sessionType.' + code);
    },

    sessionTypeBadge(type) {
      const code = type === 'game' ? 'game' : 'training';
      return {
        html:
          `<span class="session-type session-type--${code}">` +
          escapeHtml(FA.ui.sessionTypeLabel(code)) +
          '</span>',
      };
    },

    weekdayLabel(day) {
      return FA.t('day.' + day);
    },

    /**
     * @param {'child'|'group'|'coach'|'application'} type
     * @param {string} id
     * @param {string} label
     */
    entityLink(type, id, label) {
      return {
        html: `<button type="button" class="entity-link" data-open="${escapeHtml(type)}" data-id="${escapeHtml(id)}">${escapeHtml(label)}</button>`,
      };
    },
  };
})(window.FootballAcademy);
