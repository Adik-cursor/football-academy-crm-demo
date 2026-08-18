/* global FootballAcademy */
(function (FA) {
  FA.hrefForEntity = function (user, entityType, entityId, extra) {
    if (!user) return '#';
    var role = user.role;
    var prefix = FA.rolePathPrefix ? FA.rolePathPrefix(role) : '/owner';
    var type = String(entityType || '').toLowerCase();
    var id = entityId ? String(entityId) : '';

    if (type === 'task') return '#' + prefix + '/tasks' + (id ? '?task=' + encodeURIComponent(id) : '');
    if (type === 'application') {
      return '#' + prefix + '/applications' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (type === 'payment') {
      return '#' + prefix + '/payments' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (type === 'subscription') {
      return '#' + prefix + '/subscriptions' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (type === 'session') {
      return '#' + prefix + '/schedule' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (type === 'attendance') return '#' + prefix + '/attendance';
    if (type === 'group') {
      return '#' + prefix + '/groups' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (type === 'child') {
      return '#' + prefix + '/children' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (type === 'parent') {
      return '#' + prefix + '/users' + (id ? '?id=' + encodeURIComponent(id) : '');
    }
    if (extra && extra.href) return extra.href;
    return '#' + prefix;
  };

  FA.notificationDeepLink = function (user, n) {
    if (!n) return '#';
    return FA.hrefForEntity(user, n.entityType, n.entityId);
  };

  /**
   * Open entity modal from hash query (?id= / ?task=) after live data is ready.
   * Safe on F5: same hash consumed once per navigation key.
   */
  FA.consumeHashEntityQuery = function (user) {
    if (!user || !FA.modals) return;
    var raw = String(window.location.hash || '').replace(/^#/, '');
    var qi = raw.indexOf('?');
    if (qi < 0) return;
    var path = raw.slice(0, qi);
    var qs = new URLSearchParams(raw.slice(qi + 1));
    var id = qs.get('id') || qs.get('task');
    if (!id) return;
    if (FA._consumedDeepLink === raw) return;
    FA._consumedDeepLink = raw;

    window.setTimeout(function () {
      if (path.indexOf('/children') >= 0 && FA.modals.openChild) FA.modals.openChild(id);
      else if (path.indexOf('/groups') >= 0 && FA.modals.openGroup) FA.modals.openGroup(id);
      else if (path.indexOf('/applications') >= 0 && FA.modals.openApplication) {
        FA.modals.openApplication(id);
      } else if (path.indexOf('/subscriptions') >= 0 && FA.modals.openSubscription) {
        FA.modals.openSubscription(id);
      } else if (path.indexOf('/payments') >= 0 && FA.modals.openPayment) {
        FA.modals.openPayment(id);
      } else if (path.indexOf('/schedule') >= 0 && FA.modals.openSession) {
        FA.modals.openSession(id);
      } else if (path.indexOf('/users') >= 0 && FA.modals.openParentAccess) {
        FA.modals.openParentAccess(id);
      }
      // task=? keeps tasks page; no modal opener required
    }, 0);
  };
})(window.FootballAcademy);
