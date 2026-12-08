const minutesAgo = minutes => new Date(Date.now() - minutes * 60 * 1000).toISOString();

const page = (list, params = {}) => {
  const currentPage = Number(params.currentPage) || 1;
  const perPage = Number(params.perPage) || 20;
  const start = (currentPage - 1) * perPage;
  return {
    pageData: list.slice(start, start + perPage),
    totalCount: list.length,
    currentPage,
    perPage
  };
};

const matchUrl = (url, path) =>
  String(url || '')
    .split('?')[0]
    .endsWith(path);

const createApprovalMock = ({ delay }) => {
  let typeSeq = 2;
  let defSeq = 2;
  let versionSeq = 2;
  let bindingSeq = 2;
  let delegationSeq = 2;

  const types = [
    {
      id: 't-1',
      typeCode: 'expense',
      name: '费用报销',
      description: '差旅与日常费用',
      inputSchema: { type: 'object', properties: { amount: { type: 'number' }, reason: { type: 'string' } } },
      displaySchema: [
        {
          type: 'descriptions',
          title: '申请信息',
          fields: [
            { label: '金额', path: 'input.amount' },
            { label: '事由', path: 'input.reason' }
          ]
        }
      ],
      status: 'active'
    },
    {
      id: 't-2',
      typeCode: 'leave',
      name: '请假申请',
      description: '年假 / 事假',
      inputSchema: { type: 'object', properties: { days: { type: 'number' }, reason: { type: 'string' } } },
      displaySchema: [
        {
          type: 'descriptions',
          title: '请假信息',
          fields: [
            { label: '天数', path: 'input.days' },
            { label: '事由', path: 'input.reason' }
          ]
        }
      ],
      status: 'active'
    }
  ];

  const definitions = [
    { id: 'd-1', typeCode: 'expense', name: '费用标准流', status: 'active', createdAt: minutesAgo(60 * 24) },
    { id: 'd-2', typeCode: 'leave', name: '请假标准流', status: 'active', createdAt: minutesAgo(60 * 12) }
  ];

  // react-flow-chart：顶层为节点数组；children 只能是节点对象（或分支数组），不能是 id 字符串
  const expenseGraph = [
    { id: 'start', key: 'start', type: 'start', title: '发起人' },
    {
      id: 'n1',
      key: 'n1',
      type: 'approval',
      title: '直属上级',
      config: { approvers: [{ source: 'superior', level: 1 }] }
    },
    { id: 'end', key: 'end', type: 'end', title: '结束' }
  ];
  const leaveGraph = [
    { id: 'start', key: 'start', type: 'start', title: '发起人' },
    {
      id: 'n1',
      key: 'n1',
      type: 'approval',
      title: '部门负责人',
      config: { approvers: [{ source: 'role', items: [{ value: 'dept_leader', label: '部门负责人' }] }] }
    },
    { id: 'end', key: 'end', type: 'end', title: '结束' }
  ];

  const versions = [
    {
      id: 'v-1',
      definitionId: 'd-1',
      typeCode: 'expense',
      versionNo: 1,
      status: 'published',
      graph: expenseGraph,
      updatedAt: minutesAgo(60)
    },
    {
      id: 'v-2',
      definitionId: 'd-2',
      typeCode: 'leave',
      versionNo: 1,
      status: 'draft',
      graph: leaveGraph,
      updatedAt: minutesAgo(30)
    }
  ];

  const bindings = [
    { id: 'b-1', typeCode: 'expense', versionId: 'v-1', kind: 'default', priority: 0 },
    { id: 'b-2', typeCode: 'leave', versionId: 'v-2', kind: 'default', priority: 0 }
  ];

  const instances = [
    {
      id: 'ins-1',
      instanceNo: 'AP-20260308-001',
      typeCode: 'expense',
      typeName: '费用报销',
      summary: '差旅 1280 元',
      status: 'running',
      bizKey: 'expense-1001',
      initiatorId: 'u-1',
      initiatorName: '张三',
      taskId: 'task-1',
      currentTaskId: 'task-1',
      startedAt: minutesAgo(120),
      updatedAt: minutesAgo(10),
      input: { amount: 1280, reason: '上海客户拜访' },
      display: { amount: 1280, reason: '上海客户拜访' },
      displaySchema: types[0].displaySchema,
      graph: expenseGraph,
      nodeStatus: { n1: { status: 'pending' } },
      timeline: [
        { id: 'tl-1', action: 'submit', operatorName: '张三', createdAt: minutesAgo(120), opinion: '提交申请' },
        { id: 'tl-2', action: 'pending', operatorName: '李四', createdAt: minutesAgo(110), opinion: '待审批' }
      ],
      currentTask: { id: 'task-1', nodeKey: 'n1', status: 'pending', claimable: false, formSchema: null }
    },
    {
      id: 'ins-2',
      instanceNo: 'AP-20260307-014',
      typeCode: 'leave',
      typeName: '请假申请',
      summary: '年假 2 天',
      status: 'approved',
      bizKey: 'leave-88',
      initiatorId: 'u-1',
      initiatorName: '张三',
      taskId: null,
      startedAt: minutesAgo(60 * 24),
      updatedAt: minutesAgo(60 * 20),
      input: { days: 2, reason: '回家探亲' },
      display: { days: 2, reason: '回家探亲' },
      displaySchema: types[1].displaySchema,
      graph: leaveGraph,
      nodeStatus: { n1: { status: 'approved' } },
      timeline: [
        { id: 'tl-3', action: 'submit', operatorName: '张三', createdAt: minutesAgo(60 * 24) },
        { id: 'tl-4', action: 'approve', operatorName: '王五', createdAt: minutesAgo(60 * 20), opinion: '同意' }
      ],
      currentTask: null
    },
    {
      id: 'ins-3',
      instanceNo: 'AP-20260308-002',
      typeCode: 'expense',
      typeName: '费用报销',
      summary: '团建餐费 860',
      status: 'running',
      bizKey: 'expense-1002',
      initiatorId: 'u-2',
      initiatorName: '赵六',
      taskId: 'task-2',
      currentTaskId: 'task-2',
      startedAt: minutesAgo(80),
      updatedAt: minutesAgo(5),
      input: { amount: 860, reason: '季度团建' },
      display: { amount: 860, reason: '季度团建' },
      displaySchema: types[0].displaySchema,
      graph: expenseGraph,
      nodeStatus: { n1: { status: 'pending' } },
      timeline: [{ id: 'tl-5', action: 'submit', operatorName: '赵六', createdAt: minutesAgo(80) }],
      currentTask: { id: 'task-2', nodeKey: 'n1', status: 'pending', claimable: true, formSchema: null }
    }
  ];

  const attachments = [
    {
      id: 'att-1',
      instanceId: 'ins-1',
      fileId: 'file-100',
      filename: 'invoice.pdf',
      size: 102400,
      source: 'submit',
      uploaderName: '张三',
      createdAt: minutesAgo(120)
    },
    {
      id: 'att-2',
      instanceId: 'ins-1',
      fileId: 'file-101',
      filename: 'itinerary.png',
      size: 204800,
      source: 'opinion',
      uploaderName: '张三',
      createdAt: minutesAgo(115)
    }
  ];

  const delegations = [
    {
      id: 'del-1',
      ownerId: 'u-1',
      ownerName: '张三',
      delegateId: 'u-9',
      delegateName: '钱七',
      typeCodes: ['expense'],
      startAt: minutesAgo(60 * 24),
      endAt: minutesAgo(-60 * 24 * 3),
      status: 'active'
    }
  ];

  const directoryUsers = [
    { id: 'u-1', name: '张三', type: 'user' },
    { id: 'u-2', name: '赵六', type: 'user' },
    { id: 'u-4', name: '李四', type: 'user' },
    { id: 'u-9', name: '钱七', type: 'user' },
    { id: 'manager', name: '经理角色', type: 'role' },
    { id: 'dept_leader', name: '部门负责人', type: 'role' },
    { id: 'dept-hr', name: '人力资源部', type: 'dept' }
  ];

  const filterByType = (list, params) => {
    const typeCode = params?.filter?.typeCode || params?.typeCode;
    if (!typeCode) return list;
    return list.filter(item => item.typeCode === typeCode);
  };

  const filterByStatus = (list, params) => {
    const status = params?.filter?.status || params?.status;
    if (!status) return list;
    return list.filter(item => item.status === status);
  };

  const handleAjax = async props => {
    const method = String(props.method || 'GET').toUpperCase();
    const url = props.url || '';
    const params = props.params || {};
    const body = props.data || {};

    if (method === 'GET' && matchUrl(url, '/todo/list')) {
      return delay(
        page(
          instances.filter(i => i.status === 'running' && i.taskId),
          params
        )
      );
    }
    if (method === 'GET' && matchUrl(url, '/done/list')) {
      return delay(
        page(
          instances.filter(i => ['approved', 'rejected', 'cancelled'].includes(i.status)),
          params
        )
      );
    }
    if (method === 'GET' && matchUrl(url, '/mine/list')) {
      return delay(
        page(
          instances.filter(i => i.initiatorId === 'u-1'),
          params
        )
      );
    }
    if (method === 'GET' && matchUrl(url, '/cc/list')) {
      return delay(page([], params));
    }
    if (method === 'GET' && matchUrl(url, '/admin/instance/list')) {
      return delay(page(filterByStatus(filterByType(instances, params), params), params));
    }
    if (method === 'GET' && matchUrl(url, '/instance/detail')) {
      const item = instances.find(i => i.id === params.instanceId) || instances[0];
      return delay(item);
    }
    if (method === 'GET' && matchUrl(url, '/attachment/list')) {
      return delay(attachments.filter(a => a.instanceId === params.instanceId));
    }
    if (method === 'GET' && matchUrl(url, '/instance/children')) {
      return delay([]);
    }
    if (method === 'GET' && matchUrl(url, '/instance/context-log')) {
      return delay(page([], params));
    }
    if (method === 'POST' && matchUrl(url, '/task/batch-approve')) {
      const ids = body.taskIds || [];
      instances.forEach(item => {
        if (ids.includes(item.taskId) || ids.includes(item.currentTaskId)) {
          item.status = 'approved';
          item.taskId = null;
          item.currentTaskId = null;
          item.currentTask = null;
        }
      });
      return delay({ total: ids.length, succeeded: ids.length, failed: 0 });
    }
    if (method === 'POST' && /\/task\//.test(url)) {
      const taskId = body.taskId;
      const item = instances.find(i => i.taskId === taskId || i.currentTaskId === taskId || i.currentTask?.id === taskId);
      if (item && matchUrl(url, '/task/approve')) {
        item.status = 'approved';
        item.taskId = null;
        item.currentTask = null;
      }
      if (item && matchUrl(url, '/task/reject')) {
        item.status = 'rejected';
        item.taskId = null;
        item.currentTask = null;
      }
      if (item && matchUrl(url, '/task/claim')) {
        item.currentTask = Object.assign({}, item.currentTask, { claimable: false, assigneeId: 'u-me' });
      }
      if (item && matchUrl(url, '/task/unclaim')) {
        item.currentTask = Object.assign({}, item.currentTask, { claimable: true, assigneeId: null });
      }
      return delay({ ok: true });
    }
    if (method === 'POST' && matchUrl(url, '/instance/cancel')) {
      const item = instances.find(i => i.id === body.instanceId);
      if (item) item.status = 'cancelled';
      return delay({ ok: true });
    }
    if (method === 'POST' && matchUrl(url, '/instance/urge')) {
      return delay({ ok: true });
    }
    if (method === 'POST' && /\/admin\/instance\//.test(url)) {
      const item = instances.find(i => i.id === body.instanceId);
      if (item && matchUrl(url, '/admin/instance/suspend')) item.status = 'suspended';
      if (item && matchUrl(url, '/admin/instance/resume')) item.status = 'running';
      if (item && matchUrl(url, '/admin/instance/force')) item.status = body.result === 'reject' ? 'rejected' : 'approved';
      return delay({ ok: true });
    }
    if (method === 'GET' && matchUrl(url, '/type/list')) {
      return delay(page(types, params));
    }
    if (method === 'GET' && matchUrl(url, '/type/detail')) {
      return delay(types.find(t => t.typeCode === params.typeCode) || types[0]);
    }
    if (method === 'POST' && matchUrl(url, '/type/register')) {
      const next = {
        id: `t-${++typeSeq}`,
        typeCode: body.typeCode || `type_${typeSeq}`,
        name: body.name || body.typeCode,
        description: body.description || '',
        inputSchema: body.inputSchema || {},
        displaySchema: body.displaySchema || [],
        status: 'active'
      };
      types.push(next);
      return delay(next);
    }
    if (method === 'GET' && matchUrl(url, '/flow/definitions')) {
      return delay(page(filterByType(definitions, params), params));
    }
    if (method === 'GET' && matchUrl(url, '/flow/versions')) {
      const list = params.definitionId ? versions.filter(v => v.definitionId === params.definitionId) : versions;
      return delay(page(list, params));
    }
    if (method === 'POST' && matchUrl(url, '/flow/create')) {
      const def = {
        id: `d-${++defSeq}`,
        typeCode: body.typeCode,
        name: body.name || `流程 ${defSeq}`,
        status: 'active',
        createdAt: minutesAgo(0)
      };
      definitions.push(def);
      const ver = {
        id: `v-${++versionSeq}`,
        definitionId: def.id,
        typeCode: body.typeCode,
        versionNo: 1,
        status: 'draft',
        graph: body.graph || [],
        updatedAt: minutesAgo(0)
      };
      versions.push(ver);
      return delay({ definition: def, version: ver });
    }
    if (method === 'POST' && matchUrl(url, '/flow/save-draft')) {
      const ver = versions.find(v => v.id === body.versionId);
      if (ver) {
        ver.graph = body.graph || ver.graph;
        ver.updatedAt = minutesAgo(0);
      }
      return delay(ver || { ok: true });
    }
    if (method === 'POST' && matchUrl(url, '/flow/publish')) {
      const ver = versions.find(v => v.id === body.versionId);
      if (ver) ver.status = 'published';
      return delay(ver || { ok: true });
    }
    if (method === 'POST' && matchUrl(url, '/flow/disable')) {
      const ver = versions.find(v => v.id === body.versionId);
      if (ver) ver.status = 'disabled';
      return delay(ver || { ok: true });
    }
    if (method === 'POST' && matchUrl(url, '/flow/clone')) {
      const src = versions.find(v => v.id === body.versionId);
      const ver = {
        id: `v-${++versionSeq}`,
        definitionId: src?.definitionId || body.definitionId,
        typeCode: src?.typeCode,
        versionNo: (src?.versionNo || 0) + 1,
        status: 'draft',
        graph: src?.graph || [],
        updatedAt: minutesAgo(0)
      };
      versions.push(ver);
      return delay(ver);
    }
    if (method === 'POST' && matchUrl(url, '/flow/validate')) {
      return delay({ issues: [] });
    }
    if (method === 'POST' && matchUrl(url, '/flow/definition/remove')) {
      const idx = definitions.findIndex(d => d.id === body.definitionId || d.id === body.id);
      if (idx >= 0) definitions.splice(idx, 1);
      return delay({ ok: true });
    }
    if (method === 'GET' && matchUrl(url, '/binding/list')) {
      return delay(
        page(
          bindings.filter(b => !params.typeCode || b.typeCode === params.typeCode),
          params
        )
      );
    }
    if (method === 'POST' && matchUrl(url, '/binding/default')) {
      const next = { id: `b-${++bindingSeq}`, typeCode: body.typeCode, versionId: body.versionId, kind: 'default', priority: 0 };
      bindings.push(next);
      return delay(next);
    }
    if (method === 'POST' && matchUrl(url, '/binding/rule')) {
      const next = {
        id: `b-${++bindingSeq}`,
        typeCode: body.typeCode,
        versionId: body.versionId,
        kind: 'rule',
        condition: body.condition,
        priority: body.priority || 10
      };
      bindings.push(next);
      return delay(next);
    }
    if (method === 'POST' && matchUrl(url, '/binding/remove')) {
      const idx = bindings.findIndex(b => b.id === body.id);
      if (idx >= 0) bindings.splice(idx, 1);
      return delay({ ok: true });
    }
    if (method === 'GET' && matchUrl(url, '/designer/capabilities')) {
      return delay({ capabilities: ['user', 'role', 'dept', 'superior'] });
    }
    if (method === 'GET' && matchUrl(url, '/directory/search')) {
      const keyword = String(params.keyword || '').toLowerCase();
      const type = params.type;
      const list = directoryUsers
        .filter(item => (!type || item.type === type) && (!keyword || item.name.toLowerCase().includes(keyword)))
        .map(item => ({ value: item.id, label: item.name, type: item.type }));
      return delay(list);
    }
    if (method === 'GET' && matchUrl(url, '/delegation/list')) {
      return delay(page(delegations, params));
    }
    if (method === 'POST' && matchUrl(url, '/delegation/create')) {
      const next = {
        id: `del-${++delegationSeq}`,
        ownerId: body.ownerId || 'u-1',
        ownerName: '张三',
        delegateId: body.delegateId,
        delegateName: directoryUsers.find(u => u.id === body.delegateId)?.name || body.delegateId,
        typeCodes: body.typeCodes || [],
        startAt: body.startAt || minutesAgo(0),
        endAt: body.endAt,
        status: 'active'
      };
      delegations.push(next);
      return delay(next);
    }
    if (method === 'POST' && matchUrl(url, '/delegation/update')) {
      const item = delegations.find(d => d.id === body.id);
      if (item) Object.assign(item, body);
      return delay(item || { ok: true });
    }
    if (method === 'POST' && matchUrl(url, '/delegation/remove')) {
      const idx = delegations.findIndex(d => d.id === body.id);
      if (idx >= 0) delegations.splice(idx, 1);
      return delay({ ok: true });
    }
    if (method === 'GET' && matchUrl(url, '/handover/referencing')) {
      return delay({ flows: definitions.slice(0, 1), tasks: instances.filter(i => i.status === 'running').slice(0, 1) });
    }
    if (method === 'POST' && matchUrl(url, '/handover/resign')) {
      return delay({ transferred: 1 });
    }
    if (method === 'POST' && matchUrl(url, '/handover/batch-transfer')) {
      return delay({ transferred: (body.taskIds || []).length || 1 });
    }
    if (method === 'GET' && matchUrl(url, '/admin/report/instance-stats')) {
      return delay({ pageData: [], totalCount: 0, groups: [] });
    }
    if (method === 'GET' && matchUrl(url, '/admin/report/node-stats')) {
      return delay({ pageData: [], totalCount: 0, groups: [] });
    }
    if (method === 'GET' && matchUrl(url, '/admin/subprocess/list')) {
      return delay(page([], params));
    }

    return null;
  };

  return { handleAjax };
};

export default createApprovalMock;
