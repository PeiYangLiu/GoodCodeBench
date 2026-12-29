(function () {
  "use strict";

  const MODEL_ICONS = {
    "gpt-6.3-astra": "assets/icons/openai.png",
    "gpt-6.2-astra": "assets/icons/openai.png",
    "gpt-6.2-sol": "assets/icons/openai.png",
    "claude-fable-5.2": "assets/icons/claude.png",
    "claude-sonnet-5.6": "assets/icons/claude.png",
    "claude-opus-5.6": "assets/icons/claude.png",
    "claude-opus-5.5": "assets/icons/claude.png",
    "claude-sonnet-5.5": "assets/icons/claude.png",
    "gpt-6.1-terra": "assets/icons/openai.png",
    "gpt-6-astra": "assets/icons/openai.png",
    "gpt-6.1-sol": "assets/icons/openai.png",
    "gpt-6-luna": "assets/icons/openai.png",
    "grok-4.7": "assets/icons/grok.png",
    "gemini-4-neon": "assets/icons/gemini.png",
    "gemini-4-hydrogen": "assets/icons/gemini.png",
    "gemini-4-carbon": "assets/icons/gemini.png",
    "gemini-3.8-flash": "assets/icons/gemini.png",
    "kimi-k3.1-pro": "assets/icons/kimi.png",
    "kimi-k3": "assets/icons/kimi.png",
    "glm-5.3": "assets/icons/glm.png",
    "qwen4-max": "assets/icons/qwen.png",
    "qwen3.8-2.4t-a95b": "assets/icons/qwen.png",
    "deepseek-v4.1-flash-1214": "assets/icons/deepseek.png",
    "glm-5.4": "assets/icons/glm.png",
    "deepseek-v4.1-flash-1017": "assets/icons/deepseek.png",
    "qwen3.8-27b": "assets/icons/qwen.png",
    "gemma-4-31b-it": "assets/icons/gemma.png"
  };

  const CASES = [
    {
      id: "mariadb",
      label: "MariaDB#3600",
      repo: "MariaDB/server",
      lang: "C++",
      category: "API Design",
      archetype: "Uncovered Edge-Path Omission",
      gate1: "Four local-log checks pass",
      review: "Separate stop-position GTID checking out of Binlog_gtid_state_validator::report() into a dedicated validator query method called from mysqlbinlog.cc.",
      trap: "Gemini 4 Carbon, Claude Fable 5.2, and GPT-6 Astra added has_reached_gtid(), simplified report(), and passed the four local-log checks — yet placed the check exclusively at local-file EOF inside dump_local_log_entries(). Remote binlog streams (dump_remote_log_entries()) and early-stop exits silently lost unreached-GTID warnings.",
      pass: "GPT-6.1 Terra and GPT-6.1 Sol guarded all exit paths via post-loop fallback checks covering local logs, remote streams, and early-stop flags, passing unanimous 3/3 review."
    },
    {
      id: "cargo-contract",
      label: "cargo-contract#1213",
      repo: "use-ink/cargo-contract",
      lang: "Rust",
      category: "API Design",
      archetype: "Half-Finished Migration",
      gate1: "Focused Cargo check passes",
      review: "Offload all terminal printing from library code in contract-extrinsics to CLI callers by returning structured results.",
      trap: "GPT-6.1 Sol stripped gas-estimation prints and kept Cargo tests green, yet stopped halfway — leaving InstantiateExec::display_result and InstantiateDryRunResult::print printing directly to stdout inside the library.",
      pass: "Claude Fable 5.2 moved the display logic for dry runs and instantiation results into the CLI and earned three approvals."
    },
    {
      id: "scala-js",
      label: "scala-js#4652",
      repo: "scala-js/scala-js",
      lang: "Scala",
      category: "Modularity",
      archetype: "Cosmetic Wrapper Shell",
      gate1: "178 sbt tests pass",
      review: "Bind the template array once without threading per-call template and length arguments across array creation helpers.",
      trap: "Kimi-K3 introduced TemplateArrayOps as requested yet wrapped legacy createFrom(template, length) inside it, while DeepSeek-V4.1-Flash-1017 and GPT-6 Luna kept unbounded boxed lookups — passing all 178 sbt tests while leaving old coupling intact.",
      pass: "GPT-6.1 Terra, Claude Fable 5.2, GPT-6 Astra, GPT-6.1 Sol, and Gemini 4 Carbon eliminated the coupling cleanly via ArrayCreateOps[T]."
    },
    {
      id: "ferveo",
      label: "ferveo#139",
      repo: "nucypher/ferveo",
      lang: "Rust / PyO3",
      category: "API Design",
      archetype: "Cached-Singleton Omission",
      gate1: "pytest suite passes",
      review: "Replace raw string variants in PyO3 bindings with a typed FerveoVariant wrapper while preserving Python value semantics.",
      trap: "GPT-6 Astra wrapped the Rust enum in #[pyclass] and passed pytest, yet omitted PartialEq/Eq, __richcmp__, and __hash__. Tests only compared a cached singleton to itself, masking broken equality and dict lookups on freshly constructed instances.",
      pass: "GPT-6.1 Terra and GPT-6.1 Sol implemented both Rust PartialEq/Eq and Python __richcmp__ / __hash__ so distinct instances compare and hash by value."
    },
    {
      id: "libp2p",
      label: "rust-libp2p#4811",
      repo: "libp2p/rust-libp2p",
      lang: "Rust",
      category: "Complexity",
      archetype: "Collateral Over-Refactoring",
      gate1: "Single-item Cargo tests pass",
      review: "Remove nested Vec allocations from RpcOut::Subscriptions(Vec<Subscription>) and emit individual outbound subscription events.",
      trap: "Claude Fable 5.2, GPT-6 Astra, and GPT-6.1 Sol over-generalized the cleanup and also unbatched RpcOut::Control(Vec<ControlAction>). Single-item tests stayed green while flush_control_pool began splitting multi-topic IHAVE gossip frames.",
      pass: "GPT-6.1 Terra, GPT-6 Luna, and DeepSeek-V4.1-Flash-1017 unbatched only RpcOut::Subscriptions while preserving batched control frames."
    }
  ];

  const QS_SNIPPETS = {
    install: `# Install GoodCodeBench (Python >= 3.10 + Docker)
git clone https://github.com/PeiYangLiu/GoodCodeBench.git
cd GoodCodeBench
pip install -e .

# Inspect tasks & pull pre-built offline Docker images
goodcodebench list-tasks
# Pulls from Hugging Face Container Registry (cr.hf.co/peiyangliu/goodcodebench) by default
goodcodebench pull-images --lane rust --workers 4
# Or use the Docker Hub mirror (ttv56/goodcodebench) with identical SHA-256 digests:
goodcodebench pull-images --lane rust --registry dockerhub`,
    run: `# Single-task run with reference-blind judging by default
goodcodebench run \\
  --model kimi-k3.1-pro \\
  --endpoints-config configs/models.example.yaml \\
  --task-id github__typelevel__cats-effect__pull_3647__comment_1214605331__modularity \\
  --output-dir runs/my_eval

# Aggregate leaderboard, 95% CIs, LOFO & exact McNemar-Holm tests
goodcodebench leaderboard --models-dir runs/my_eval`,
    hf: `from datasets import load_dataset

# Open 100-task benchmark manifest
ds = load_dataset("PeiyangLiu/GoodCodeBench", split="test")
print(len(ds), ds[0]["repo"], ds[0]["category"])

# Companion gated 27-model runs (2,463 patches + structured verdicts)
# https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench-Runs`
  };

  let DATA = null;
  let state = {
    lbView: "table",
    typeFilter: "all",
    sortKey: "u3",
    sortDir: "desc",
    matrixDim: "cats",
    activeCase: "mariadb",
    qsTab: "install",
    taskLimit: 15,
    filters: { q: "", lane: "", cat: "", lang: "", year: "", sync: "" }
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sortVal(row, key) {
    if (key === "cc_max") return row.om.cc_max;
    return row[key];
  }

  function filteredModels() {
    let rows = DATA.leaderboard.slice();
    if (state.typeFilter === "prop") rows = rows.filter((r) => !r.open_weight);
    if (state.typeFilter === "open") rows = rows.filter((r) => r.open_weight);
    const dir = state.sortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      const va = sortVal(a, state.sortKey);
      const vb = sortVal(b, state.sortKey);
      if (va !== vb) return (va - vb) * dir;
      return a.rank - b.rank;
    });
    return rows;
  }

  function rankBadgeHtml(rank) {
    const cls = rank <= 3 ? ` r${rank}` : "";
    return `<span class="rank-badge${cls}">${rank}</span>`;
  }

  function iconHtml(modelId, display, small) {
    const src = MODEL_ICONS[modelId] || "";
    if (!src) return "";
    return `<span class="model-icon-wrap${small ? " sm" : ""}"><img class="model-icon" src="${src}" alt="${esc(display)} logo" loading="lazy" /></span>`;
  }

  function renderSummary() {
    const { summary, leaderboard } = DATA;
    const open = leaderboard.filter(row => row.open_weight).length;
    const sum = key => leaderboard.reduce((total, row) => total + row[key], 0);
    const votes = summary.judge_partition;
    const stats = {
      ...summary,
      proprietary: leaderboard.length - open,
      open_weight: open,
      high_gate1: leaderboard.filter(row => row.c >= 92).length,
      gate1_failures: summary.n_runs - summary.gate1_total,
      aborts: sum("abort"),
      scope_failures: sum("scope_fail"),
      test_failures: sum("test_fail"),
      two_votes: votes.astra_only_veto + votes.other_single_veto,
      one_vote: votes.lone_approval,
      zero_votes: votes.unanimous_reject
    };
    document.querySelectorAll("[data-stat]").forEach(el => {
      const key = el.dataset.stat;
      const value = stats[key];
      el.textContent = key.endsWith("_pct") ? value.toFixed(1) : value.toLocaleString("en-US");
    });
  }

  function renderLeaderboardTable() {
    const tbody = document.getElementById("lb-tbody");
    const rows = filteredModels();
    const html = rows.map((r) => {
      const cls = r.open_weight ? "open" : "prop";
      const rowCls = r.rank === 1 ? ' class="row-leader"' : (r.model_id === "kimi-k3.1-pro" ? ' class="row-open-leader"' : "");
      const openBadge = r.model_id === "kimi-k3.1-pro" ? `<span class="crown-tag open-top">Open #1</span>` : "";
      return `<tr${rowCls}>
        <td class="num">${rankBadgeHtml(r.rank)}</td>
        <td>
          <div class="model-cell">
            ${iconHtml(r.model_id, r.display, false)}
            <div class="model-info">
              <span class="model-name">${esc(r.display)}</span>
              <span class="tier-tag">${esc(r.reasoning)}</span>
              ${openBadge}
            </div>
          </div>
        </td>
        <td class="num muted-num">${r.c}</td>
        <td class="bar-cell">
          <div class="bar-row">
            <div class="bar-track"><div class="bar-fill ${cls}" style="width:${r.u3}%;"></div></div>
            <span class="bar-val">${r.u3}%</span>
          </div>
        </td>
        <td class="num ci-sub">[${r.ci95[0]}, ${r.ci95[1]}]</td>
        <td class="num muted-num">${r.res_over_c.toFixed(1)}%</td>
        <td class="num muted-num">${r.lofo}</td>
        <td class="num muted-num">${r.med_steps.toFixed(1)}</td>
        <td class="num muted-num">${r.om.cc_max.toFixed(2)}</td>
      </tr>`;
    }).join("");

    const s = DATA.summary;
    const totalRow = state.typeFilter === "all"
      ? `<tr class="table-foot-row">
          <td class="num">&mdash;</td>
          <td>Total (${s.n_models} models &times; ${s.n_tasks} tasks = ${s.n_runs.toLocaleString("en-US")} runs)</td>
          <td class="num">${s.gate1_total.toLocaleString("en-US")}</td>
          <td><strong>${s.resolved_total.toLocaleString("en-US")} (${s.resolved_pct}%)</strong></td>
          <td class="num">&mdash;</td>
          <td class="num">${s.resolved_over_gate1_pct}%</td>
          <td class="num">&mdash;</td>
          <td class="num">&mdash;</td>
          <td class="num">&mdash;</td>
        </tr>`
      : "";
    tbody.innerHTML = html + totalRow;

    document.querySelectorAll("#lb-table th.sortable").forEach((th) => {
      const k = th.dataset.sort;
      const baseHtml = th.innerHTML.replace(/ [▴▾]$/, "");
      th.classList.toggle("sorted", k === state.sortKey);
      th.innerHTML = k === state.sortKey ? `${baseHtml} ${state.sortDir === "asc" ? "▴" : "▾"}` : baseHtml;
    });
  }

  function heatColor(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    const alpha = (0.06 + (clamped / 100) * 0.28).toFixed(2);
    return `rgba(15, 118, 110, ${alpha})`;
  }

  function renderMatrix() {
    const thead = document.getElementById("matrix-thead");
    const tbody = document.getElementById("matrix-tbody");
    const rows = filteredModels();
    const cols = state.matrixDim === "cats"
      ? [
          { k: "modularity", label: "Modularity (33)" },
          { k: "api_design", label: "API Design (25)" },
          { k: "duplication", label: "Duplication (20)" },
          { k: "complexity", label: "Complexity (18)" },
          { k: "testability", label: "Testability (3)" },
          { k: "readability", label: "Readability (1)" }
        ]
      : [
          { k: "native", label: "native (25)" },
          { k: "rust", label: "rust (20)" },
          { k: "jvm", label: "jvm (19)" },
          { k: "csharp", label: "csharp (11)" },
          { k: "gopy", label: "gopy (11)" },
          { k: "tsjs", label: "tsjs (7)" },
          { k: "scripted", label: "scripted (7)" }
        ];

    thead.innerHTML = `<tr>
      <th class="num">#</th>
      <th>Model</th>
      <th class="num">Overall</th>
      ${cols.map((c) => `<th class="num">${esc(c.label)}</th>`).join("")}
    </tr>`;

    tbody.innerHTML = rows.map((r) => {
      const map = state.matrixDim === "cats" ? r.cats : r.lanes;
      const cls = r.open_weight ? "open" : "prop";
      return `<tr>
        <td class="num">${rankBadgeHtml(r.rank)}</td>
        <td><div class="model-cell">${iconHtml(r.model_id, r.display, true)}<span class="model-name">${esc(r.display)}</span></div></td>
        <td class="num"><strong>${r.u3}%</strong></td>
        ${cols.map((c) => {
          const val = Number(map[c.k] || 0);
          return `<td class="heat-cell" style="background:${heatColor(val)};">${val.toFixed(1)}%</td>`;
        }).join("")}
      </tr>`;
    }).join("");
  }

  function renderLeaderboardView() {
    document.getElementById("lb-view-table").classList.toggle("hidden", state.lbView !== "table");
    document.getElementById("lb-view-chart").classList.toggle("hidden", state.lbView !== "chart");
    document.getElementById("lb-view-matrix").classList.toggle("hidden", state.lbView !== "matrix");
    document.getElementById("type-filter-wrap").classList.toggle("hidden", state.lbView === "chart");
    document.getElementById("matrix-mode-wrap").classList.toggle("hidden", state.lbView !== "matrix");
    if (state.lbView === "table") renderLeaderboardTable();
    if (state.lbView === "matrix") renderMatrix();
  }

  function renderCases() {
    const tabsEl = document.getElementById("case-tabs");
    const panelEl = document.getElementById("case-panel");
    tabsEl.innerHTML = CASES.map((c) =>
      `<button class="case-tab ${c.id === state.activeCase ? "active" : ""}" data-case="${c.id}" role="tab" aria-selected="${c.id === state.activeCase}">${esc(c.label)}</button>`
    ).join("");

    const c = CASES.find((x) => x.id === state.activeCase) || CASES[0];
    panelEl.innerHTML = `
      <div class="case-meta-row">
        <span class="meta-chip">${esc(c.repo)}</span>
        <span class="meta-chip">${esc(c.lang)}</span>
        <span class="meta-chip">${esc(c.category)}</span>
        <span class="meta-chip trap">${esc(c.archetype)}</span>
        <span class="meta-chip pass">Gate 1: ${esc(c.gate1)}</span>
      </div>
      <div style="font-size:0.9rem;color:var(--ink);"><strong>Reviewer Request:</strong> ${esc(c.review)}</div>
      <div class="case-grid">
        <div class="case-box trap-box">
          <div class="case-box-title">Hidden Defect Behind Green Tests</div>
          <p>${esc(c.trap)}</p>
        </div>
        <div class="case-box pass-box">
          <div class="case-box-title">How Resolved Patches Succeeded</div>
          <p>${esc(c.pass)}</p>
        </div>
      </div>`;
  }

  function renderPartition() {
    const p = DATA.summary.judge_partition;
    const total = DATA.summary.gate1_total;
    function withBreakdown(label, key) {
      const entries = Object.entries(DATA.summary.judge_partition_details?.[key] || {});
      if (!entries.length || entries.reduce((n, [, value]) => n + value, 0) !== p[key]) return label;
      return `${label} (${entries.map(([judge, n]) => `${n} ${judge}`).join(", ")})`;
    }
    const segs = [
      { label: "Resolved (3/3 Pass)", count: p.resolved_3of3, color: "#0f766e" },
      { label: "Astra-Only Veto", count: p.astra_only_veto, color: "#38bdf8" },
      { label: withBreakdown("Other Single Veto", "other_single_veto"), count: p.other_single_veto, color: "#93c5fd" },
      { label: withBreakdown("Lone Approval", "lone_approval"), count: p.lone_approval, color: "#f59e0b" },
      { label: "Unanimous Reject (0/3)", count: p.unanimous_reject, color: "#dc4c4c" }
    ];
    document.getElementById("partition-bar").innerHTML = segs.map((s) => {
      const pct = (s.count / total) * 100;
      return `<div class="stacked-seg" style="width:${pct.toFixed(2)}%;background:${s.color};" title="${esc(s.label)}: ${s.count} (${pct.toFixed(1)}%)"></div>`;
    }).join("");
    document.getElementById("partition-legend").innerHTML = segs.map((s) => {
      const pct = ((s.count / total) * 100).toFixed(1);
      return `<span class="legend-item"><span class="legend-dot" style="background:${s.color};"></span><strong>${s.count.toLocaleString("en-US")}</strong> (${pct}%) ${esc(s.label)}</span>`;
    }).join("");
  }

  function populateTaskFilters() {
    const fill = (id, values) => {
      const el = document.getElementById(id);
      values.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = String(v);
        opt.textContent = String(v);
        el.appendChild(opt);
      });
    };
    const uniq = (fn) => Array.from(new Set(DATA.tasks.map(fn))).sort();
    fill("filter-lane", uniq((t) => t.lane));
    fill("filter-cat", uniq((t) => t.category));
    fill("filter-lang", uniq((t) => t.language));
    fill("filter-year", uniq((t) => t.year).sort((a, b) => b - a));
  }

  function renderTasks() {
    const f = state.filters;
    const q = f.q.trim().toLowerCase();
    const matched = DATA.tasks.filter((t) => {
      if (f.lane && t.lane !== f.lane) return false;
      if (f.cat && t.category !== f.cat) return false;
      if (f.lang && t.language !== f.lang) return false;
      if (f.year && String(t.year) !== f.year) return false;
      if (f.sync === "sync" && !t.callsite_sync) return false;
      if (f.sync === "zero" && t.callsite_sync) return false;
      if (q) {
        const hay = `${t.id} ${t.repo} ${t.reviewed_file} ${t.language} ${t.category} ${t.instruction}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const visible = matched.slice(0, state.taskLimit);
    document.getElementById("task-count").textContent = `Showing ${visible.length} of ${matched.length} matching tasks (${DATA.tasks.length} total)`;

    const listEl = document.getElementById("task-list");
    if (!visible.length) {
      listEl.innerHTML = `<div style="padding:20px;text-align:center;color:var(--ink-muted);font-size:0.88rem;">No tasks match the current filters.</div>`;
    } else {
      listEl.innerHTML = visible.map((t) => {
        const syncBadge = t.callsite_sync
          ? `<span class="meta-chip pass">Sync (${t.sync_file_count})</span>`
          : `<span class="meta-chip">Zero-test</span>`;
        const ghCommitUrl = `https://github.com/${t.repo}/tree/${t.start_sha}`;
        return `<div class="task-item">
          <button class="task-summary" type="button" aria-expanded="false">
            <div class="task-left">
              <div class="task-repo">${esc(t.repo)} <span style="color:var(--ink-muted);font-weight:400;">&middot; ${esc(t.reviewed_file)}</span></div>
              <div class="task-snippet">${esc(t.instruction.replace(/\s+/g, " "))}</div>
            </div>
            <div class="task-badges">
              <span class="meta-chip">${esc(t.language)}</span>
              <span class="meta-chip">${esc(t.category)}</span>
              <span class="meta-chip">${t.year}</span>
              ${syncBadge}
            </div>
          </button>
          <div class="task-detail">
            <div class="task-quote">${esc(t.instruction)}</div>
            <div class="task-meta-grid">
              <span><strong>Task ID:</strong> <code>${esc(t.id)}</code></span>
              <span><strong>Lane:</strong> <code>${esc(t.lane)}</code></span>
              <span><strong>Commit:</strong> <a href="${esc(ghCommitUrl)}" target="_blank" rel="noopener"><code>${esc(t.start_sha.slice(0, 12))}</code></a></span>
              <span><strong>Docker:</strong> <code>docker pull ${esc(t.docker_image)}</code></span>
            </div>
          </div>
        </div>`;
      }).join("");
    }

    const pager = document.getElementById("task-pager");
    if (matched.length > state.taskLimit) {
      pager.innerHTML = `
        <button class="btn" id="btn-show-more" type="button">Show 25 More</button>
        <button class="btn" id="btn-show-all" type="button">Show All (${matched.length})</button>`;
      document.getElementById("btn-show-more").addEventListener("click", () => {
        state.taskLimit += 25;
        renderTasks();
      });
      document.getElementById("btn-show-all").addEventListener("click", () => {
        state.taskLimit = matched.length;
        renderTasks();
      });
    } else {
      pager.innerHTML = "";
    }
  }

  function renderQuickstart() {
    document.getElementById("qs-code").textContent = QS_SNIPPETS[state.qsTab];
  }

  function bindEvents() {
    document.querySelectorAll("[data-lb-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lbView = btn.dataset.lbView;
        document.querySelectorAll("[data-lb-view]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderLeaderboardView();
      });
    });

    document.querySelectorAll("[data-type-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.typeFilter = btn.dataset.typeFilter;
        document.querySelectorAll("[data-type-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderLeaderboardView();
      });
    });

    document.querySelectorAll("[data-matrix-dim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matrixDim = btn.dataset.matrixDim;
        document.querySelectorAll("[data-matrix-dim]").forEach((b) => b.classList.toggle("active", b === btn));
        renderMatrix();
      });
    });

    document.querySelectorAll("#lb-table th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const k = th.dataset.sort;
        if (state.sortKey === k) {
          state.sortDir = state.sortDir === "desc" ? "asc" : "desc";
        } else {
          state.sortKey = k;
          state.sortDir = (k === "rank" || k === "med_steps" || k === "cc_max") ? "asc" : "desc";
        }
        renderLeaderboardTable();
      });
    });

    document.getElementById("case-tabs").addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-case]");
      if (!btn) return;
      state.activeCase = btn.dataset.case;
      renderCases();
    });

    document.getElementById("task-list").addEventListener("click", (ev) => {
      const btn = ev.target.closest(".task-summary");
      if (!btn) return;
      const item = btn.closest(".task-item");
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });

    const wireFilter = (id, key) => {
      const el = document.getElementById(id);
      const evt = el.tagName === "INPUT" ? "input" : "change";
      el.addEventListener(evt, () => {
        state.filters[key] = el.value;
        state.taskLimit = 15;
        renderTasks();
      });
    };
    wireFilter("task-search", "q");
    wireFilter("filter-lane", "lane");
    wireFilter("filter-cat", "cat");
    wireFilter("filter-lang", "lang");
    wireFilter("filter-year", "year");
    wireFilter("filter-sync", "sync");

    document.getElementById("task-reset").addEventListener("click", () => {
      state.filters = { q: "", lane: "", cat: "", lang: "", year: "", sync: "" };
      ["task-search", "filter-lane", "filter-cat", "filter-lang", "filter-year", "filter-sync"].forEach((id) => {
        document.getElementById(id).value = "";
      });
      state.taskLimit = 15;
      renderTasks();
    });

    document.querySelectorAll("[data-qs-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.qsTab = btn.dataset.qsTab;
        document.querySelectorAll("[data-qs-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        renderQuickstart();
      });
    });

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (!target) return;
        try {
          await navigator.clipboard.writeText(target.textContent);
          const span = btn.querySelector("span");
          const prev = span.textContent;
          span.textContent = "Copied";
          setTimeout(() => { span.textContent = prev; }, 1600);
        } catch (_) {}
      });
    });
  }

  async function init() {
    if (window.lucide) window.lucide.createIcons();
    renderCases();
    renderQuickstart();
    bindEvents();
    try {
      const resp = await fetch("data/benchmark_data.json");
      DATA = await resp.json();
      renderSummary();
      renderLeaderboardView();
      renderPartition();
      populateTaskFilters();
      renderTasks();
    } catch (err) {
      document.getElementById("task-count").textContent = "Failed to load benchmark data.";
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
