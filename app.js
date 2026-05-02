const STORAGE_KEY = "lantu_pm_state_v1";

const statusOrder = ["待办", "进行中", "评审", "完成"];

const seedState = {
  activeProjectId: "p1",
  view: "board",
  projects: [
    {
      id: "p1",
      name: "客户成功平台升级",
      owner: "林若",
      budget: 360000,
      spent: 214000,
      deadline: "2026-06-18",
      summary: "统一客户画像、续约提醒与服务工单，让客户团队在一个工作台完成日常运营。"
    },
    {
      id: "p2",
      name: "供应链可视化",
      owner: "周岚",
      budget: 520000,
      spent: 188000,
      deadline: "2026-07-10",
      summary: "建立订单、库存、物流的实时追踪视图，降低跨部门沟通成本。"
    },
    {
      id: "p3",
      name: "移动端体验优化",
      owner: "沈珂",
      budget: 180000,
      spent: 94000,
      deadline: "2026-05-28",
      summary: "优化高频路径的交互细节，提升移动端下单与审批效率。"
    }
  ],
  tasks: [
    {
      id: "t1",
      projectId: "p1",
      title: "梳理客户旅程关键节点",
      assignee: "陈一",
      status: "完成",
      priority: "高",
      dueDate: "2026-05-02",
      tags: ["需求", "访谈"],
      description: "沉淀售前、交付、续约三个阶段的主流程与异常路径。"
    },
    {
      id: "t2",
      projectId: "p1",
      title: "服务工单字段模型评审",
      assignee: "赵明",
      status: "评审",
      priority: "中",
      dueDate: "2026-05-09",
      tags: ["数据", "评审"],
      description: "和客服、实施、产品确认字段含义、必填规则与历史迁移策略。"
    },
    {
      id: "t3",
      projectId: "p1",
      title: "续约风险评分原型",
      assignee: "林若",
      status: "进行中",
      priority: "高",
      dueDate: "2026-05-15",
      tags: ["算法", "原型"],
      description: "先用规则引擎输出可解释分数，后续再接入机器学习模型。"
    },
    {
      id: "t4",
      projectId: "p1",
      title: "权限矩阵与审计日志",
      assignee: "何宇",
      status: "待办",
      priority: "中",
      dueDate: "2026-05-20",
      tags: ["安全"],
      description: "覆盖客户数据查看、导出、批量修改等敏感操作。"
    },
    {
      id: "t5",
      projectId: "p2",
      title: "库存同步延迟告警",
      assignee: "周岚",
      status: "进行中",
      priority: "高",
      dueDate: "2026-05-14",
      tags: ["告警", "接口"],
      description: "对接 WMS 与 ERP，同步超过阈值时提醒供应链负责人。"
    },
    {
      id: "t6",
      projectId: "p2",
      title: "物流轨迹地图组件",
      assignee: "马辰",
      status: "待办",
      priority: "中",
      dueDate: "2026-05-22",
      tags: ["前端"],
      description: "提供订单粒度的路线、节点到达时间与异常状态展示。"
    },
    {
      id: "t7",
      projectId: "p3",
      title: "审批详情页信息重排",
      assignee: "沈珂",
      status: "评审",
      priority: "低",
      dueDate: "2026-05-06",
      tags: ["体验", "移动端"],
      description: "让金额、提交人、审批链和附件在首屏可快速识别。"
    },
    {
      id: "t8",
      projectId: "p3",
      title: "移动端性能基准测试",
      assignee: "唐宁",
      status: "待办",
      priority: "高",
      dueDate: "2026-05-12",
      tags: ["性能"],
      description: "建立列表页、详情页、搜索页的加载指标与回归阈值。"
    }
  ]
};

let state = loadState();

const els = {
  projectList: document.querySelector("#projectList"),
  workload: document.querySelector("#workload"),
  pageTitle: document.querySelector("#pageTitle"),
  metrics: document.querySelector("#metrics"),
  projectHero: document.querySelector("#projectHero"),
  board: document.querySelector("#board"),
  taskTable: document.querySelector("#taskTable"),
  timeline: document.querySelector("#timeline"),
  risks: document.querySelector("#risks"),
  searchInput: document.querySelector("#searchInput"),
  priorityFilter: document.querySelector("#priorityFilter"),
  newTaskBtn: document.querySelector("#newTaskBtn"),
  newProjectBtn: document.querySelector("#newProjectBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  taskDialog: document.querySelector("#taskDialog"),
  projectDialog: document.querySelector("#projectDialog"),
  taskForm: document.querySelector("#taskForm"),
  projectForm: document.querySelector("#projectForm"),
  taskProjectSelect: document.querySelector("#taskProjectSelect"),
  taskDialogTitle: document.querySelector("#taskDialogTitle"),
  deleteTaskBtn: document.querySelector("#deleteTaskBtn"),
  toast: document.querySelector("#toast")
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(seedState);
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) {
      return structuredClone(seedState);
    }
    return {
      ...structuredClone(seedState),
      ...parsed,
      activeProjectId: parsed.activeProjectId || parsed.projects[0]?.id || "all"
    };
  } catch {
    return structuredClone(seedState);
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", { month: "2-digit", day: "2-digit" }).format(new Date(`${value}T00:00:00`));
}

function daysUntil(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${value}T00:00:00`);
  return Math.round((target - today) / 86400000);
}

function money(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0
  }).format(value || 0);
}

function getActiveProject() {
  return state.projects.find((project) => project.id === state.activeProjectId) || state.projects[0];
}

function getVisibleTasks() {
  const query = els.searchInput.value.trim().toLowerCase();
  const priority = els.priorityFilter.value;
  return state.tasks.filter((task) => {
    const inProject = task.projectId === state.activeProjectId;
    const inPriority = priority === "all" || task.priority === priority;
    const haystack = [task.title, task.assignee, task.description, ...(task.tags || [])].join(" ").toLowerCase();
    return inProject && inPriority && (!query || haystack.includes(query));
  });
}

function getProjectTasks(projectId) {
  return state.tasks.filter((task) => task.projectId === projectId);
}

function completionRate(tasks) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((task) => task.status === "完成").length / tasks.length) * 100);
}

function render() {
  if (!state.projects.length) {
    state = structuredClone(seedState);
    persist();
  }

  const activeProject = getActiveProject();
  state.activeProjectId = activeProject.id;

  renderProjectList();
  renderTaskProjectOptions();
  renderWorkload();
  renderMetrics();
  renderProjectHero();
  renderBoard();
  renderTable();
  renderViewTabs();
  renderTimeline();
  renderRisks();
  persist();
}

function renderProjectList() {
  els.projectList.innerHTML = state.projects
    .map((project) => {
      const tasks = getProjectTasks(project.id);
      const percent = completionRate(tasks);
      return `
        <button class="project-tab ${project.id === state.activeProjectId ? "active" : ""}" type="button" data-project-id="${project.id}">
          <strong>${escapeHtml(project.name)}</strong>
          <span class="project-meta"><span>${escapeHtml(project.owner)}</span><span>${percent}%</span></span>
          <span class="progress" aria-label="项目完成度 ${percent}%"><span style="width:${percent}%"></span></span>
        </button>
      `;
    })
    .join("");
}

function renderTaskProjectOptions() {
  els.taskProjectSelect.innerHTML = state.projects
    .map((project) => `<option value="${project.id}">${escapeHtml(project.name)}</option>`)
    .join("");
}

function renderWorkload() {
  const openTasks = state.tasks.filter((task) => task.status !== "完成");
  const people = openTasks.reduce((acc, task) => {
    acc[task.assignee] = (acc[task.assignee] || 0) + 1;
    return acc;
  }, {});
  const entries = Object.entries(people).sort((a, b) => b[1] - a[1]).slice(0, 5);

  els.workload.innerHTML = entries.length
    ? entries
        .map(([name, count]) => {
          const width = Math.min(100, count * 28);
          return `
            <div class="person">
              <div class="person-row"><strong>${escapeHtml(name)}</strong><span>${count} 项</span></div>
              <div class="loadbar"><span style="width:${width}%"></span></div>
            </div>
          `;
        })
        .join("")
    : '<div class="empty">暂无进行中的任务</div>';
}

function renderMetrics() {
  const project = getActiveProject();
  const tasks = getProjectTasks(project.id);
  const overdue = tasks.filter((task) => task.status !== "完成" && daysUntil(task.dueDate) < 0).length;
  const dueSoon = tasks.filter((task) => task.status !== "完成" && daysUntil(task.dueDate) <= 7 && daysUntil(task.dueDate) >= 0).length;
  const spendRate = project.budget ? Math.round((project.spent / project.budget) * 100) : 0;

  els.pageTitle.textContent = project.name;
  els.metrics.innerHTML = [
    ["完成度", `${completionRate(tasks)}%`],
    ["开放任务", tasks.filter((task) => task.status !== "完成").length],
    ["7 天内到期", dueSoon],
    ["预算使用", `${spendRate}%`]
  ]
    .map(([label, value]) => `<article class="metric"><span>${label}</span><strong>${value}</strong></article>`)
    .join("");

  if (overdue > 0) {
    els.metrics.insertAdjacentHTML("beforeend", `<article class="metric"><span>逾期任务</span><strong>${overdue}</strong></article>`);
  }
}

function renderProjectHero() {
  const project = getActiveProject();
  const tasks = getProjectTasks(project.id);
  const deadlineDays = daysUntil(project.deadline);
  const deadlineText = deadlineDays >= 0 ? `剩余 ${deadlineDays} 天` : `已逾期 ${Math.abs(deadlineDays)} 天`;

  els.projectHero.innerHTML = `
    <div class="hero-main">
      <p class="eyebrow">当前项目</p>
      <h2>${escapeHtml(project.name)}</h2>
      <p>${escapeHtml(project.summary || "暂无项目说明。")}</p>
    </div>
    <div class="hero-stats">
      <div class="stat-line"><span>负责人</span><strong>${escapeHtml(project.owner)}</strong></div>
      <div class="stat-line"><span>截止日期</span><strong>${project.deadline} · ${deadlineText}</strong></div>
      <div class="stat-line"><span>预算</span><strong>${money(project.spent)} / ${money(project.budget)}</strong></div>
      <div class="stat-line"><span>任务总数</span><strong>${tasks.length}</strong></div>
    </div>
  `;
}

function renderBoard() {
  const tasks = getVisibleTasks();
  els.board.classList.toggle("hidden", state.view !== "board");
  els.taskTable.classList.toggle("hidden", state.view !== "table");

  els.board.innerHTML = statusOrder
    .map((status) => {
      const columnTasks = tasks.filter((task) => task.status === status);
      return `
        <section class="column" aria-label="${status}">
          <div class="column-head"><span>${status}</span><span class="count">${columnTasks.length}</span></div>
          ${
            columnTasks.length
              ? columnTasks.map((task) => taskCard(task)).join("")
              : '<div class="empty">暂无任务</div>'
          }
        </section>
      `;
    })
    .join("");
}

function taskCard(task) {
  const dueDays = daysUntil(task.dueDate);
  const dueClass = dueDays < 0 && task.status !== "完成" ? "late" : "ok";
  const dueText = dueDays < 0 ? `逾期 ${Math.abs(dueDays)} 天` : `${formatDate(task.dueDate)} 到期`;
  const priorityClass = task.priority === "高" ? "high" : task.priority === "中" ? "mid" : "low";

  return `
    <button class="task-card" type="button" data-task-id="${task.id}">
      <span class="task-title">${escapeHtml(task.title)}</span>
      <p class="task-desc">${escapeHtml(task.description || "暂无说明。")}</p>
      <span class="task-meta">
        <span>${escapeHtml(task.assignee)}</span>
        <span class="pill ${priorityClass}">${task.priority}</span>
        <span class="pill ${dueClass}">${dueText}</span>
      </span>
      <span class="tag-row">${(task.tags || []).map((tag) => `<span class="pill">${escapeHtml(tag)}</span>`).join("")}</span>
    </button>
  `;
}

function renderTable() {
  const tasks = getVisibleTasks();
  els.taskTable.innerHTML = tasks.length
    ? `
      <table>
        <thead>
          <tr>
            <th>任务</th>
            <th>负责人</th>
            <th>状态</th>
            <th>优先级</th>
            <th>截止日期</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${tasks
            .map(
              (task) => `
              <tr>
                <td><strong>${escapeHtml(task.title)}</strong><br><span class="task-desc">${escapeHtml(task.description || "")}</span></td>
                <td>${escapeHtml(task.assignee)}</td>
                <td>${task.status}</td>
                <td>${task.priority}</td>
                <td>${task.dueDate}</td>
                <td><button class="row-action" type="button" data-task-id="${task.id}">编辑</button></td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table>
    `
    : '<div class="empty">没有匹配的任务</div>';
}

function renderViewTabs() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });
}

function renderTimeline() {
  const project = getActiveProject();
  const tasks = getProjectTasks(project.id)
    .filter((task) => task.status !== "完成")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  els.timeline.innerHTML = tasks.length
    ? tasks
        .map(
          (task) => `
          <div class="milestone">
            <strong>${escapeHtml(task.title)}</strong>
            <span>${task.dueDate} · ${escapeHtml(task.assignee)} · ${task.status}</span>
          </div>
        `
        )
        .join("")
    : '<div class="empty">近期没有未完成节点</div>';
}

function renderRisks() {
  const project = getActiveProject();
  const tasks = getProjectTasks(project.id);
  const risks = [];
  const overdue = tasks.filter((task) => task.status !== "完成" && daysUntil(task.dueDate) < 0);
  const highOpen = tasks.filter((task) => task.priority === "高" && task.status !== "完成");
  const spendRate = project.budget ? project.spent / project.budget : 0;
  const rate = completionRate(tasks);

  if (overdue.length) risks.push(["交付延期", `${overdue.length} 个任务已超过计划日期，建议优先处理阻塞原因。`]);
  if (highOpen.length >= 2) risks.push(["高优先级集中", `${highOpen.length} 个高优先级任务仍未完成，需要确认资源分配。`]);
  if (spendRate > 0.8 && rate < 70) risks.push(["预算压力", `预算已使用 ${Math.round(spendRate * 100)}%，当前完成度为 ${rate}%。`]);
  if (!risks.length) risks.push(["运行平稳", "当前项目没有明显的进度、预算或优先级风险。"]);

  els.risks.innerHTML = risks
    .map(
      ([title, detail]) => `
      <div class="risk">
        <strong>${title}</strong>
        <span>${detail}</span>
      </div>
    `
    )
    .join("");
}

function openTaskDialog(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  els.taskForm.reset();
  els.taskDialogTitle.textContent = task ? "编辑任务" : "新建任务";
  els.deleteTaskBtn.classList.toggle("hidden", !task);

  if (task) {
    els.taskForm.elements.id.value = task.id;
    els.taskForm.elements.title.value = task.title;
    els.taskForm.elements.projectId.value = task.projectId;
    els.taskForm.elements.assignee.value = task.assignee;
    els.taskForm.elements.status.value = task.status;
    els.taskForm.elements.priority.value = task.priority;
    els.taskForm.elements.dueDate.value = task.dueDate;
    els.taskForm.elements.tags.value = (task.tags || []).join(", ");
    els.taskForm.elements.description.value = task.description || "";
  } else {
    els.taskForm.elements.projectId.value = state.activeProjectId;
    els.taskForm.elements.status.value = "待办";
    els.taskForm.elements.priority.value = "中";
    els.taskForm.elements.dueDate.value = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  }

  els.taskDialog.showModal();
}

function saveTask(event) {
  event.preventDefault();
  const form = new FormData(els.taskForm);
  const id = form.get("id") || uid("t");
  const task = {
    id,
    title: form.get("title").trim(),
    projectId: form.get("projectId"),
    assignee: form.get("assignee").trim(),
    status: form.get("status"),
    priority: form.get("priority"),
    dueDate: form.get("dueDate"),
    tags: form
      .get("tags")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    description: form.get("description").trim()
  };

  const index = state.tasks.findIndex((item) => item.id === id);
  if (index >= 0) {
    state.tasks[index] = task;
    showToast("任务已更新");
  } else {
    state.tasks.unshift(task);
    showToast("任务已创建");
  }
  state.activeProjectId = task.projectId;
  els.taskDialog.close();
  render();
}

function saveProject(event) {
  event.preventDefault();
  const form = new FormData(els.projectForm);
  const project = {
    id: uid("p"),
    name: form.get("name").trim(),
    owner: form.get("owner").trim(),
    budget: Number(form.get("budget")),
    spent: 0,
    deadline: form.get("deadline"),
    summary: form.get("summary").trim()
  };

  state.projects.unshift(project);
  state.activeProjectId = project.id;
  els.projectDialog.close();
  els.projectForm.reset();
  showToast("项目已创建");
  render();
}

function deleteCurrentTask() {
  const id = els.taskForm.elements.id.value;
  if (!id) return;
  const task = state.tasks.find((item) => item.id === id);
  const confirmed = confirm(`确认删除「${task?.title || "该任务"}」？`);
  if (!confirmed) return;
  state.tasks = state.tasks.filter((item) => item.id !== id);
  els.taskDialog.close();
  showToast("任务已删除");
  render();
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lantu-pm-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("数据备份已导出");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

els.projectList.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-project-id]");
  if (!tab) return;
  state.activeProjectId = tab.dataset.projectId;
  render();
});

document.addEventListener("click", (event) => {
  const taskButton = event.target.closest("[data-task-id]");
  if (taskButton) openTaskDialog(taskButton.dataset.taskId);
});

els.newTaskBtn.addEventListener("click", () => openTaskDialog());
els.newProjectBtn.addEventListener("click", () => {
  els.projectForm.reset();
  els.projectForm.elements.deadline.value = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  els.projectDialog.showModal();
});
els.exportBtn.addEventListener("click", exportData);
els.searchInput.addEventListener("input", render);
els.priorityFilter.addEventListener("change", render);
els.taskForm.addEventListener("submit", saveTask);
els.projectForm.addEventListener("submit", saveProject);
els.deleteTaskBtn.addEventListener("click", deleteCurrentTask);

document.querySelectorAll("[data-close-task]").forEach((button) => {
  button.addEventListener("click", () => els.taskDialog.close());
});

document.querySelectorAll("[data-close-project]").forEach((button) => {
  button.addEventListener("click", () => els.projectDialog.close());
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    state.view = button.dataset.view;
    document.querySelectorAll("[data-view]").forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

render();
