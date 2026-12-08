const minutesAgo = minutes => new Date(Date.now() - minutes * 60 * 1000).toISOString();

const createGatewayMock = ({ delay }) => {
  let routeSeq = 3;
  let instanceSeq = 3;

  const routes = [
    {
      id: 'r-1',
      name: 'hr-jobs',
      path: '/hr/jobs/*',
      serviceName: 'hr-portal',
      methods: ['GET', 'POST'],
      hosts: [],
      headers: {},
      stripPath: true,
      regexPriority: 0,
      protocol: 'http',
      timeout: 10000,
      retries: 0,
      algorithm: 'round-robin',
      healthCheck: null,
      fallbackTargets: [],
      plugins: [{ name: 'cors', config: { origins: ['*'], methods: ['GET', 'POST'] } }],
      syncStatus: 'synced',
      pendingAction: null,
      activeVersion: 2,
      desiredVersion: 2,
      hasPendingChange: false,
      version: 2,
      createdAt: minutesAgo(60 * 24),
      updatedAt: minutesAgo(30)
    },
    {
      id: 'r-2',
      name: 'interview-api',
      path: '/interview/*',
      serviceName: 'interview-scheduler',
      methods: ['GET'],
      hosts: ['api.example.com'],
      headers: {},
      stripPath: false,
      regexPriority: 0,
      protocol: 'http',
      timeout: 15000,
      retries: 1,
      algorithm: 'weighted',
      healthCheck: { path: '/health' },
      fallbackTargets: [],
      plugins: [{ name: 'rate-limit', config: { minute: 60, key: 'ip' } }],
      syncStatus: 'failed',
      pendingAction: 'update',
      activeVersion: 1,
      desiredVersion: 2,
      hasPendingChange: true,
      lastError: 'Kong Admin timeout',
      retryCount: 3,
      nextRetryAt: minutesAgo(-5),
      version: 4,
      createdAt: minutesAgo(60 * 12),
      updatedAt: minutesAgo(5)
    }
  ];

  const instances = [
    {
      id: 'i-1',
      serviceName: 'hr-portal',
      url: 'http://127.0.0.1:4001',
      weight: 100,
      status: 'healthy',
      healthPath: '/health',
      metadata: { region: 'local' },
      syncStatus: 'synced',
      pendingAction: null,
      activeVersion: 1,
      lastCheckedAt: minutesAgo(1),
      version: 1,
      createdAt: minutesAgo(60 * 24),
      updatedAt: minutesAgo(1)
    },
    {
      id: 'i-2',
      serviceName: 'interview-scheduler',
      url: 'http://127.0.0.1:4002',
      weight: 50,
      status: 'unhealthy',
      healthPath: '/health',
      metadata: {},
      syncStatus: 'pending',
      pendingAction: 'update',
      activeVersion: 1,
      lastCheckedAt: minutesAgo(3),
      retryCount: 1,
      nextRetryAt: minutesAgo(-1),
      lastError: 'connection refused',
      version: 2,
      createdAt: minutesAgo(60 * 12),
      updatedAt: minutesAgo(3)
    }
  ];

  const matchUrl = (url, pattern) => {
    const path = String(url || '').split('?')[0];
    if (pattern.includes('{id}')) {
      const re = new RegExp(`^${pattern.replace('{id}', '([^/]+)')}$`);
      const m = path.match(re);
      return m ? { id: decodeURIComponent(m[1]) } : null;
    }
    return path === pattern || path.endsWith(pattern) ? {} : null;
  };

  const pageSlice = (list, query = {}) => {
    const currentPage = Math.max(1, Number(query.currentPage) || 1);
    const perPage = Math.max(1, Number(query.perPage) || 20);
    const start = (currentPage - 1) * perPage;
    return { pageData: list.slice(start, start + perPage), totalCount: list.length };
  };

  const filterRoutes = query => {
    const filter = query.filter || {};
    let list = routes.slice();
    if (filter.serviceName) {
      list = list.filter(item => item.serviceName === filter.serviceName);
    }
    if (filter.includePending === true || filter.includePending === 'true') {
      list = list.filter(item => item.hasPendingChange || item.syncStatus !== 'synced');
    }
    const keyword = query.keyword || filter.keyword;
    if (keyword) {
      const q = String(keyword).toLowerCase();
      list = list.filter(item =>
        [item.name, item.path, item.serviceName].some(v =>
          String(v || '')
            .toLowerCase()
            .includes(q)
        )
      );
    }
    return list;
  };

  const filterInstances = query => {
    const filter = query.filter || {};
    let list = instances.slice();
    if (filter.serviceName) {
      list = list.filter(item => item.serviceName === filter.serviceName);
    }
    const keyword = query.keyword || filter.keyword;
    if (keyword) {
      const q = String(keyword).toLowerCase();
      list = list.filter(item =>
        [item.serviceName, item.url].some(v =>
          String(v || '')
            .toLowerCase()
            .includes(q)
        )
      );
    }
    return list;
  };

  const handleAjax = async props => {
    const { url, method = 'GET', params, data } = props || {};
    const m = String(method).toUpperCase();
    const path = String(url || '').split('?')[0];

    if (m === 'GET' && matchUrl(path, '/api/gateway/route/list')) {
      return delay(pageSlice(filterRoutes(params || {}), params || {}));
    }
    if (m === 'GET' && matchUrl(path, '/api/gateway/route/detail')) {
      const row = routes.find(item => item.id === params?.id);
      return delay(row || null);
    }
    if (m === 'POST' && matchUrl(path, '/api/gateway/route/create')) {
      const row = Object.assign(
        {
          id: `r-${++routeSeq}`,
          syncStatus: 'pending',
          pendingAction: 'create',
          activeVersion: 0,
          desiredVersion: 1,
          hasPendingChange: true,
          version: 1,
          methods: ['GET'],
          hosts: [],
          headers: {},
          stripPath: false,
          plugins: [],
          createdAt: minutesAgo(0),
          updatedAt: minutesAgo(0)
        },
        data || {}
      );
      routes.unshift(row);
      return delay(row);
    }
    if (m === 'POST' && matchUrl(path, '/api/gateway/route/save')) {
      const idx = routes.findIndex(item => item.id === data?.id);
      if (idx < 0) {
        return delay({ __biz: true, code: 404, msg: 'NotFound', data: null });
      }
      const next = Object.assign({}, routes[idx], data, {
        desiredVersion: (routes[idx].desiredVersion || 0) + 1,
        hasPendingChange: true,
        syncStatus: 'pending',
        pendingAction: 'update',
        version: (routes[idx].version || 0) + 1,
        updatedAt: minutesAgo(0)
      });
      routes[idx] = next;
      return delay(next);
    }
    if (m === 'POST' && matchUrl(path, '/api/gateway/route/remove')) {
      const idx = routes.findIndex(item => item.id === data?.id);
      if (idx < 0) {
        return delay({ __biz: true, code: 404, msg: 'NotFound', data: null });
      }
      const removed = routes.splice(idx, 1)[0];
      return delay(removed);
    }

    if (m === 'GET' && matchUrl(path, '/api/gateway/instance/list')) {
      return delay(pageSlice(filterInstances(params || {}), params || {}));
    }
    if (m === 'GET' && matchUrl(path, '/api/gateway/instance/detail')) {
      const row = instances.find(item => item.id === params?.id);
      return delay(row || null);
    }
    if (m === 'POST' && matchUrl(path, '/api/gateway/instance/create')) {
      const row = Object.assign(
        {
          id: `i-${++instanceSeq}`,
          weight: 100,
          status: 'healthy',
          healthPath: '/health',
          metadata: {},
          syncStatus: 'pending',
          pendingAction: 'create',
          activeVersion: 0,
          lastCheckedAt: null,
          version: 1,
          createdAt: minutesAgo(0),
          updatedAt: minutesAgo(0)
        },
        data || {}
      );
      instances.unshift(row);
      return delay(row);
    }
    if (m === 'POST' && matchUrl(path, '/api/gateway/instance/save')) {
      const idx = instances.findIndex(item => item.id === data?.id);
      if (idx < 0) {
        return delay({ __biz: true, code: 404, msg: 'NotFound', data: null });
      }
      const next = Object.assign({}, instances[idx], { weight: data.weight, version: (instances[idx].version || 0) + 1, updatedAt: minutesAgo(0) });
      instances[idx] = next;
      return delay(next);
    }
    if (m === 'POST' && matchUrl(path, '/api/gateway/instance/remove')) {
      const idx = instances.findIndex(item => item.id === data?.id);
      if (idx < 0) {
        return delay({ __biz: true, code: 404, msg: 'NotFound', data: null });
      }
      return delay(instances.splice(idx, 1)[0]);
    }

    if (m === 'GET' && matchUrl(path, '/api/gateway/sync-status')) {
      return delay({
        routes: routes.filter(item => item.syncStatus !== 'synced'),
        instances: instances.filter(item => item.syncStatus !== 'synced')
      });
    }

    const retryMatch = matchUrl(path, '/api/gateway/sync-status/{id}/retry');
    if (m === 'POST' && retryMatch) {
      const route = routes.find(item => item.id === retryMatch.id);
      if (route) {
        Object.assign(route, { syncStatus: 'pending', lastError: null, updatedAt: minutesAgo(0) });
        return delay(route);
      }
      const inst = instances.find(item => item.id === retryMatch.id);
      if (inst) {
        Object.assign(inst, { syncStatus: 'pending', lastError: null, updatedAt: minutesAgo(0) });
        return delay(inst);
      }
      return delay({ __biz: true, code: 404, msg: 'NotFound', data: null });
    }

    const abandonMatch = matchUrl(path, '/api/gateway/sync-status/{id}/abandon');
    if (m === 'POST' && abandonMatch) {
      const route = routes.find(item => item.id === abandonMatch.id);
      if (!route) {
        return delay({ __biz: true, code: 404, msg: 'NotFound', data: null });
      }
      Object.assign(route, {
        syncStatus: 'synced',
        pendingAction: null,
        hasPendingChange: false,
        desiredVersion: route.activeVersion,
        abandonedAt: minutesAgo(0),
        abandonReason: data?.reason || null,
        updatedAt: minutesAgo(0)
      });
      return delay(route);
    }

    if (m === 'POST' && matchUrl(path, '/api/gateway/sync')) {
      routes.forEach(item => {
        if (item.syncStatus !== 'synced') {
          Object.assign(item, { syncStatus: 'synced', pendingAction: null, hasPendingChange: false, activeVersion: item.desiredVersion });
        }
      });
      instances.forEach(item => {
        if (item.syncStatus !== 'synced') {
          Object.assign(item, { syncStatus: 'synced', pendingAction: null });
        }
      });
      return delay({ triggered: true, reconcile: 'started' });
    }

    return null;
  };

  return { handleAjax };
};

export default createGatewayMock;
