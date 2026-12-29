<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo_dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="assets/logo_light.png" />
  <img src="assets/logo_light.png" alt="GoodCodeBench" width="460" />
</picture>

<h3>Evaluating Repository-Level Maintainability Agents from Real Code Reviews</h3>

<p>
  <em>Passing existing tests is necessary — but far from sufficient — for merge-ready production code.</em>
</p>

<p>
  <a href="https://arxiv.org/abs/2612.07307"><img src="https://img.shields.io/badge/arXiv-2612.07307-B31B1B?logo=arxiv&logoColor=white" alt="arXiv 2612.07307" /></a>
  <a href="https://peiyangliu.github.io/GoodCodeBench/"><img src="https://img.shields.io/badge/Project%20Page-Live%20Leaderboard-0F766E?logo=githubpages&logoColor=white" alt="Project Page" /></a>
  <a href="https://github.com/PeiYangLiu/GoodCodeBench/actions/workflows/ci.yml"><img src="https://github.com/PeiYangLiu/GoodCodeBench/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench"><img src="https://img.shields.io/badge/HF%20Dataset-100%20Tasks-FFD21E?logo=huggingface&logoColor=black" alt="HF Dataset" /></a>
  <a href="https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench-Runs"><img src="https://img.shields.io/badge/HF%20Runs-2%2C463%20Gated%20Patches-F59E0B?logo=huggingface&logoColor=white" alt="Gated Runs" /></a>
  <a href="https://huggingface.co/containers/PeiyangLiu/goodcodebench"><img src="https://img.shields.io/badge/HF%20Containers-100%20Offline%20Images-1E3A5F?logo=docker&logoColor=white" alt="HF Containers" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-334155" alt="MIT License" /></a>
</p>

<p>
  <a href="#why-goodcodebench"><strong>Why GoodCodeBench?</strong></a> &nbsp;&middot;&nbsp;
  <a href="#leaderboard"><strong>Leaderboard</strong></a> &nbsp;&middot;&nbsp;
  <a href="#three-stage-evaluation-protocol"><strong>Evaluation</strong></a> &nbsp;&middot;&nbsp;
  <a href="#inside-the-green-test-trap"><strong>Green-Test Trap</strong></a> &nbsp;&middot;&nbsp;
  <a href="#benchmark-composition"><strong>Composition</strong></a> &nbsp;&middot;&nbsp;
  <a href="#quickstart"><strong>Quickstart</strong></a> &nbsp;&middot;&nbsp;
  <a href="#reproducibility--anti-leakage"><strong>Reproducibility</strong></a> &nbsp;&middot;&nbsp;
  <a href="#citation"><strong>Citation</strong></a>
</p>

</div>

---

**[December 29, 2026 results · 27 Models](https://arxiv.org/abs/2612.07307)** — 27 models (19 proprietary and 8 open-weight) ran 100 tasks each. Of 2,700 runs, 2,487 passed Gate 1 and 1,323 earned all three approvals (adding `Claude Sonnet 5.6` at 68%, `Claude Opus 5.6` at 67%, and `Gemini 4 Hydrogen` at 49%).

## Resource Hub

GoodCodeBench is organized into four complementary public resources (code & issues live on **GitHub**; datasets, gated candidate runs, and offline container images live on **Hugging Face**):

| Resource | Location | Contents & Access |
|---|---|---|
| **Code, CLI & Project Page** | [GitHub `PeiYangLiu/GoodCodeBench`](https://github.com/PeiYangLiu/GoodCodeBench) · [Project Page](https://peiyangliu.github.io/GoodCodeBench/) | Evaluation harness (`goodcodebench`), static analyzer, tests, interactive 27-model leaderboard & 100-task explorer (MIT). |
| **Benchmark Dataset & Leaderboard** | [HF `PeiyangLiu/GoodCodeBench`](https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench) | Public 100-task Parquet / JSONL (`load_dataset`), 27-model leaderboard tables, and Axis 3 run-level telemetry (MIT). |
| **Gated Candidate Runs & Patches** | [HF `PeiyangLiu/GoodCodeBench-Runs`](https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench-Runs) | Auto-gated `2,487` Gate-1 runs (`2,463` redistributable patches + structured 3-family verdicts, no free-text rationales; upstream `start_sha` licenses). |
| **100 Offline Docker Images** | [HF `cr.hf.co/peiyangliu/goodcodebench`](https://huggingface.co/containers/PeiyangLiu/goodcodebench) · [Docker Hub mirror](https://hub.docker.com/r/ttv56/goodcodebench) | 100 self-contained `network=none` environments with identical pinned SHA-256 digests (`95.4 GB` deduplicated on HF; anonymous pull). |

---

## Why GoodCodeBench?

### The Blind Spot: Benchmarks Reward Passing Tests, Not Good Engineering

Coding agents now write and revise production software every day. Yet nearly every coding benchmark — from function synthesis to repository-level bug fixing — evaluates **Fail-to-Pass** correctness: turn a failing test green, and the task is solved. Because post-training, agent harnesses, and model selection optimize for what benchmarks measure, modern models have become remarkably strong at keeping tests green while **code maintainability goes largely unmeasured**.

In real software engineering, a green CI build is only the starting line. Empirical studies of code review consistently show that most maintainer critiques target **Pass-to-Pass maintainability** on branches whose tests *already pass*: decoupling entangled modules, cleaning up leaky APIs, removing subtle duplication, and simplifying complex control flow without breaking downstream callers. When coding agents edit an already-passing repository, incomplete test coverage creates a **Green-Test Trap** — patches compile, keep every existing test passing, and look "solved" to test-only checks while silently introducing regression risk or technical debt that maintainers reject.

### A Real Example: When All Three Flagship Models Keep Tests Green and Still Fail Review

Consider pull request **`MariaDB#3600`** in MariaDB's C++ `mysqlbinlog` utility. On a branch whose test suite already passed, `Binlog_gtid_state_validator::report()` mixed audit reporting with checking whether a requested `stop-position` GTID was reached. A maintainer asked the author to decouple that check into a dedicated validator query method called from `mysqlbinlog.cc`.

> **What happened inside our offline container:**
> All three flagship judge models — **Claude Fable 5.2**, **GPT-6 Astra**, and **Gemini 4 Carbon** — added `has_reached_gtid()`, simplified `report()`, and passed **all four focused local-log checks**. Yet all three placed the check exclusively at end-of-file inside `dump_local_log_entries()`. Because existing tests only exercised local log files, the build stayed green while **remote binlog streams (`dump_remote_log_entries()`) and early-stop exits silently lost unreached-GTID warnings**. `GPT-6.1 Terra` and `GPT-6.1 Sol` guarded all exit paths via post-loop fallback checks and passed review.

<div align="center">
  <img src="assets/pipeline.png" alt="GoodCodeBench workflow and three-stage evaluation pipeline on MariaDB#3600" width="100%" />
</div>

<br />

### What We Found Across 2,700 Runs (27 Models × 100 Real PR Reviews)

| **92.1%** *(2,487 / 2,700)* | **46.8%** *(1,164 / 2,487)* | **49.0%** *(1,323 / 2,700)* |
| :---: | :---: | :---: |
| **Keep Existing Tests Green (Gate 1)**<br>21 of 27 models pass Gate 1 on 92–99 tasks | **Fall Into the Green-Test Trap**<br>646 received two approvals, 206 received one and 312 received none | **Unanimously Resolved (3/3)**<br>Models with 96%–97% green builds can score as low as **26%–28%** |

Even the frontier leaders (`GPT-6.2 Astra` at **79%**, `GPT-6.2 Sol` at **75%**, `Claude Fable 5.2` at **72%**) fail maintainability review on **18%–27%** of their green builds — typically stopping once tests pass while leaving callers half-migrated, wrapping old coupling in cosmetic shells, or breaking untested edge paths.

### Why Evaluating Maintainability Is Hard — and How GoodCodeBench Solves It

Measuring Pass-to-Pass maintainability at repository scale breaks three assumptions baked into standard benchmarks:

1. **There is no single canonical diff.** Real maintainer comments are brief design nudges (median **322.5 characters**), leaving helper boundaries and naming open. Text-overlap metrics penalize valid alternative designs, while existing unit tests miss structural shortcuts.
2. **Checking cross-file completeness without leaking answers.** Refactoring ripples across headers, dependency injection, caches, and edge paths omitted from the review comment. GoodCodeBench runs agents in **network-isolated Docker containers** with post-review Git history stripped, while supplying unmodified downstream callers and the upstream human follow-up commit strictly to host-side graders as a non-exclusive completeness anchor.
3. **Single LLM judges skew reviews.** Individual judges favor verbose diffs and their own model family (`Claude Fable 5.2` approves **100%** of its own green builds; `Gemini 4 Carbon` approves **92.7%**). GoodCodeBench pairs deterministic build/test execution (**Gate 1**) with **unanimous 3/3 cross-family approval** across OpenAI, Anthropic, and Google (**Gate 2**) and deterministic static complexity/clone telemetry (**Axis 3**).

### How GoodCodeBench Compares to Existing Benchmarks

| Benchmark | Primary Task | Tasks | Languages | Offline Repo Docker | Real PR Review | Multi-Family Judge Panel | Static Telemetry |
|---|---|---:|---:|:---:|:---:|:---:|:---:|
| HumanEval / BigCodeBench | Function synthesis | 164 / 1,140 | 1 | No | No | No | No |
| SWE-bench | Fail-to-Pass bug repair | 2,294 | 1 | Yes | No | No | No |
| SWE-CI / MigrationBench | CI repair / migration | 100 / 300 | 1 | Yes | No | No | No |
| CodeReviewer / CodeEditorBench | Snippet review / edit | 1,000+ | 1–9 | No | Yes | No | No |
| RefactorBench / SWE-Refactor | Synthetic / Java refactor | 100+ | 1 | Yes | No | No | Yes |
| SWE-Atlas Refactoring | Prompted refactoring | 70 | Multi | Yes | No | No | No |
| **GoodCodeBench (Ours)** | **Pass-to-Pass PR review** | **100** | **13** | **Yes** | **Yes** | **Yes** | **Yes** |

---

## Leaderboard

<div align="center">
  <img src="assets/leaderboard.png" alt="GoodCodeBench Leaderboard across 27 models (2,700 runs)" width="98%" />
</div>

<br />

Official **27-model** results on **GoodCodeBench** (`N = 100` tasks across 91 repositories, `2,700` runs; counts equal percentages; machine-readable tables in [`leaderboard/`](leaderboard/); gated candidate patches and structured verdicts at [`PeiyangLiu/GoodCodeBench-Runs`](https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench-Runs)). Every model runs in identical offline `mini-swe-agent` containers at its highest natively supported reasoning setting. A patch is **Resolved** only when it clears **Gate 1 (`C`)** (clean submission, non-empty in-scope diff, offline build & existing tests) and receives unanimous **3/3 approval** from all three judge families (`gpt-6-astra`, `claude-fable-5.2`, `gemini-4-carbon`). **LOFO** reports Leave-One-Family-Out agreement excluding any same-vendor judge.

| # | Model | Type | Gate 1 (`C`) | Resolved (`3/3`) | 95% CI | Res. / Gate 1 | LOFO |
|---:|---|---|---:|---:|:---:|---:|---:|
| 1 | **GPT-6.2 Astra** | Proprietary | 96 | **79** | [71, 87] | **82.3%** | **93** |
| 2 | **GPT-6.2 Sol** | Proprietary | 95 | **75** | [66, 83] | 78.9% | 88 |
| 3 | **Claude Fable 5.2** | Proprietary | 98 | **72** | [63, 81] | 73.5% | 72 |
| 4 | GPT-6.1 Terra | Proprietary | 98 | 71 | [62, 80] | 72.4% | 82 |
| 5 | GPT-6 Astra | Proprietary | 97 | 70 | [61, 79] | 72.2% | 84 |
| 6 | GPT-6.1 Sol | Proprietary | 97 | 69 | [60, 78] | 71.1% | 84 |
| 7 | Claude Sonnet 5.6 | Proprietary | **99** | 68 | [59, 77] | 68.7% | 69 |
| 8 | Claude Opus 5.6 | Proprietary | 96 | 67 | [58, 76] | 69.8% | 68 |
| 9 | GPT-6.3 Astra | Proprietary | 94 | 67 | [58, 76] | 71.3% | 87 |
| 10 | Claude Opus 5.5 | Proprietary | 88 | 58 | [48, 67] | 65.9% | 58 |
| 11 | Gemini 4 Neon | Proprietary | 97 | 54 | [44, 64] | 55.7% | 54 |
| 12 | Gemini 4 Hydrogen | Proprietary | 97 | 49 | [40, 59] | 50.5% | 49 |
| 13 | Grok-4.7 | Proprietary | 94 | 49 | [39, 59] | 52.1% | 49 |
| 14 | Gemini 4 Carbon | Proprietary | 96 | 46 | [36, 56] | 47.9% | 46 |
| 15 | Qwen4-Max | Proprietary | **99** | 46 | [36, 56] | 46.5% | 46 |
| 16 | Claude Sonnet 5.5 | Proprietary | 83 | 44 | [34, 54] | 53.0% | 44 |
| 17 | **Kimi-K3.1-Pro** | Open-weight | 97 | **41** | [31, 51] | 42.3% | 41 |
| 18 | GPT-6 Luna | Proprietary | 96 | 40 | [30, 50] | 41.7% | 61 |
| 19 | Qwen3.8-2.4T-A95B | Open-weight | 92 | 38 | [29, 48] | 41.3% | 38 |
| 20 | Kimi-K3 | Open-weight | 93 | 38 | [29, 48] | 40.9% | 38 |
| 21 | DeepSeek-V4.1-Flash-1214 | Open-weight | 95 | 34 | [25, 43] | 35.8% | 34 |
| 22 | GLM-5.4 | Proprietary | 87 | 33 | [24, 42] | 37.9% | 33 |
| 23 | GLM-5.3 | Open-weight | 78 | 33 | [24, 42] | 42.3% | 33 |
| 24 | DeepSeek-V4.1-Flash-1017 | Open-weight | 96 | 28 | [20, 37] | 29.2% | 28 |
| 25 | Gemini 3.8 Flash | Proprietary | 97 | 26 | [18, 35] | 26.8% | 27 |
| 26 | Qwen3.8-27B | Open-weight | 75 | 24 | [16, 33] | 32.0% | 24 |
| 27 | Gemma-4-31B-IT | Open-weight | 57 | 4 | [1, 8] | 7.0% | 4 |
| | **Total (2,700 runs)** | | **2,487 (92.1%)** | **1,323 (49.0%)** | | **53.2%** | |

> **Key Findings**
> - **Green builds mask an over 3x quality gap**: Twenty-one of 27 models pass Gate 1 on **92–99** tasks (`Claude Sonnet 5.6` and `Qwen4-Max` co-lead Gate 1 at `99`), yet green-build conversion (`Res. / Gate 1`) plunges from **82.3%** (`GPT-6.2 Astra`) and **78.9%** (`GPT-6.2 Sol`) to **26.8%** (`Gemini 3.8 Flash`) and **29.2%** (`DeepSeek-V4.1-Flash-1017`).
> - **Sharp tier separation & generational leaps**: The 9-model frontier tier spans **67%–79%**, led by `GPT-6.2 Astra` (**79%**) and `GPT-6.2 Sol` (**75%**), followed by `Claude Fable 5.2` (**72%**), `GPT-6.1 Terra` (**71%**), `GPT-6 Astra` (**70%**), `GPT-6.1 Sol` (**69%**), `Claude Sonnet 5.6` (**68%**, up **+24** over `Sonnet 5.5`, `p_Holm = 0.015`), `Claude Opus 5.6` (**67%**, up **+9** over `Opus 5.5`), and `GPT-6.3 Astra` (**67%**), ahead of mid-tier models (`33%–58%`, including `Claude Opus 5.5` `58%`, `Gemini 4 Neon` `54%`, `Gemini 4 Hydrogen` & `Grok-4.7` `49%`, `Gemini 4 Carbon` & `Qwen4-Max` `46%`, `Claude Sonnet 5.5` `44%`, and open-weight leaders `Kimi-K3.1-Pro` `41%`, `Qwen3.8-2.4T-A95B` & `Kimi-K3` `38%`, and `DeepSeek-V4.1-Flash-1214` `34%`). Exact two-sided McNemar tests with Holm-Bonferroni correction separate **155 of 351** pairs (`p_Holm < 0.05`).
> - **Cross-file design is the bottleneck**: Average resolution drops from localized **Duplication** (`58.9%`) and **Complexity** (`55.8%`) down to cross-file **Modularity** (`46.2%`) and **API Design** (`40.3%`), where top-3 proprietary models beat top-3 open-weight models by **33.3 points** (`65.3%` vs. `32.0%`).
> - **Temporal robustness**: Across 2022–2026 PRs (`27` tasks from `2025–2026`), 26 of 27 models show no significant correlation with PR date (`Spearman rho in [-0.260, +0.101]`, all `p_Holm > 0.23`), with only `Claude Opus 5.6` showing a negative correlation on unanimous 3/3 (`rho = -0.331`, `p_Holm = 0.027`; non-significant on majority 2/3, `rho = -0.124`, `p = 0.219`).
> - **Note on Dec 28 extension completeness**: Two of 876 judge ballots in the three-model Dec 28 extension (`Claude Opus 5.6` on `dotnet/efcore#39369` and `Gemini 4 Hydrogen` on `dafny-lang/dafny#4342`) could not be retrieved from `claude-fable-5.2` due to upstream API unavailability and are conservatively counted as fail (`0`). Both tasks were already vetoed by `gpt-6-astra`, so unanimous 3/3 resolution scores and LOFO scores are strictly unaffected.

---

## Three-Stage Evaluation Protocol

1. **Gate 1 — Build, Scope, and Existing Tests (`C`)**: Replays `candidate.patch` onto a clean offline container (`--network=none`) at pre-review commit `s`, restores standalone test files outside scope while preserving whitelisted mechanical call-site sync edits on **23 designated tasks** (`allow_test_callsite_sync_files`), runs offline build and test commands, and verifies minimum executed test counts across Cargo, CTest, Go, Maven, Gradle, sbt, .NET, PHPUnit, pytest, and Bazel logs. Gate 1 filters 213 broken runs across our 2,700 evaluations (28 aborts, 83 empty/out-of-scope diffs, 102 build/test failures).
2. **Gate 2 — Three-Family Unanimous Judge Panel (`J`)**: Audits every Gate-1-passing diff (`C = 1`) independently with **GPT-6 Astra** (OpenAI), **Claude Fable 5.2** (Anthropic), and **Gemini 4 Carbon** (Google). Each anonymized packet includes the verbatim review, full pre-review source files, candidate diff, Gate 1 test counts, AST-extracted unmodified downstream callers, and (in the paper's reference-guided protocol) the host-only upstream human follow-up patch.
   - **Completeness without design lock-in**: On `llama.cpp#32669` (C++), the reference commit exposes all six target graph builders so a patch missing `build_moe_ffn` is caught; conversely, alternative designs on `typedb#6632` (Java) and `iroha#2582` (Rust) pass review despite differing in structure from the human commit.
   - **Bias control & bug detection**: Requiring all four boolean checks (`fulfills_review`, `behavior_preserved`, `substantive_improvement`, `no_regression`), `quality_score >= 4`, and **3/3 unanimity** blocks all **10 lone self-approvals** from lenient judges (`Fable 5.2` 100% self-pass, `Carbon` 92.7% self-pass) and catches subtle defects that slip past peers (such as an uniterated lazy `IEnumerable` turning traversal into a silent no-op on `dafny#4342`).
3. **Axis 3 — Static Code Metrics (`O`)**: Runs deterministic Lizard and Pygments analysis on each task's reviewed target file across the `2,407` green builds with measurable target-file functions (`97/100` tasks; `80` runs on 3 declaration-only target files excluded — see [`leaderboard/axis3_runs.csv`](leaderboard/axis3_runs.csv) and [`leaderboard/axis3_exclusions.csv`](leaderboard/axis3_exclusions.csv)) to measure paired shifts in peak and mean cyclomatic complexity (`ΔCC_max`, `ΔCC_mean`), maximum function length (`ΔNLOC_max`), and Type-1 token clone ratio.

---

## Inside the Green-Test Trap

<div align="center">
  <img src="assets/failure_anatomy.png" alt="Failure defect rates and static maintainability deltas on 2,407 green builds" width="98%" />
</div>

<br />

Across the **1,164 Green-Test Traps** (`46.8%` of Gate-1-passing runs), static analysis confirms that **Resolved** patches (`n = 1,267`) cut structural complexity and clones significantly further than unapproved green builds (`n = 1,140`): `ΔCC_max = -1.63` vs. `-0.95` (`p = 7.7e-3` one-sided, `1.5e-2` two-sided), `ΔCC_mean = -0.306` vs. `-0.165` (`p = 1.5e-7`), `ΔNLOC_max = -9.88` vs. `-7.68` (`p = 4.5e-7`), and clone ratio `-2.16` vs. `-0.76` pp (`p = 1.1e-7`). At the same time, raw shrinkage alone is gameable (`Qwen3.8-2.4T-A95B` at `-11.60` and `GLM-5.3` at `-9.77` post the steepest `ΔNLOC_max` cuts yet resolve only `38%` and `33%`), underscoring why execution, static metrics, and semantic review belong together.

Case inspection across identical pull requests exposes four recurring shortcuts behind green tests:

| Failure Archetype | Anchor Task | Why Gate 1 Passes | Hidden Defect |
|---|---|---|---|
| **Half-Finished Migration** | `cargo-contract#1213` (Rust) | Focused Cargo check passes | Strips some prints but leaves library methods printing instead of offloading to callers |
| **Cosmetic Wrapper Shell** | `scala-js#4652` (Scala) | 178 sbt tests pass | Wraps legacy `createFrom(template, length)` inside a new class instead of removing coupling |
| **Uncovered Path Omission** | `ferveo#139` (Rust/PyO3) | Cached-singleton pytest passes | Omits `__richcmp__` / `__hash__`, breaking equality & dict lookups on fresh enum instances |
| **Collateral Over-Refactor** | `rust-libp2p#4811` (Rust) | Single-item tests pass | Over-generalizes unbatching to `RpcOut::Control`, splitting multi-topic `IHAVE` frames |

---

## Benchmark Composition

<div align="center">
  <img src="assets/composition.png" alt="GoodCodeBench composition across 7 Docker lanes, 13 languages, 6 categories, and 2022-2026 PRs" width="98%" />
</div>

<br />

GoodCodeBench covers **100 tasks** from **100 real pull requests** across **91 repositories** (`86%` statically typed languages; `median review length: 322.5 chars`; `23` tasks permitting whitelisted test call-site sync; `27` tasks from `2025–2026` PRs):

- **7 Offline Docker Lanes (13 languages)**: `native` (`25`: C++ 17, C/C++ 8), `rust` (`20`: Rust), `jvm` (`19`: Java 9, Scala 8, Kotlin 2), `csharp` (`11`: C#), `gopy` (`11`: Go), `tsjs` (`7`: TypeScript 5, JavaScript 2), and `scripted` (`7`: PHP 5, Ruby 1, Swift 1).
- **6 Maintainability Categories**: `modularity` (`33`), `api_design` (`25`), `duplication` (`20`), `complexity` (`18`), `testability` (`3`), and `readability` (`1`).
- **Temporal Coverage (2022–2026)**: `2022` (`27`), `2023` (`27`), `2024` (`19`), `2025` (`13`), `2026` (`14`).

<details>
<summary><strong>Inspect 3 Example Real PR Review Tasks</strong></summary>

| Task ID | Language | Category | Test Policy | Authentic Review Request |
|---|---|---|---|---|
| `github__typelevel__cats-effect__pull_3647__comment_1214605331__modularity` | Scala | `modularity` | Zero-test-edit | *"Can we move this implementation into a `private[effect] def unsafeSecuritySecureRandom[F[_]: Sync]: SecureRandom[F]`? Then we can use that method in `IO.randomUUID` to get a secure random."* |
| `github__DLR-FT__wasm-interpreter__pull_99__comment_1857404043__complexity` | Rust | `complexity` | Call-site sync | *"This feels quite similar to the implementation of `ElemMode::Passive`. Could we perhaps merge the two and handle the differences with a handful of `if let` / small nested `match` statements between the common code?"* |
| `github__typedb__typedb__pull_6632__comment_947751869__api_design` | Java | `api_design` | Call-site sync | *"Choose either just `applicableRules` returning the `Map`, or two APIs, one which returns `Rules` and the other which returns `Unifiers`."* |

</details>

---

## Quickstart

> The published 27-model leaderboard uses reference-guided grading with downstream caller context. The public CLI defaults to reference-blind grading. `--reference-patches-dir` adds host-side references when available. The public CLI does not automatically supply the unmodified caller context used for the published scores.

### Load via Hugging Face `datasets`

```python
from datasets import load_dataset

ds = load_dataset("PeiyangLiu/GoodCodeBench", split="test")
```

### 1. Install

Requires **Python >= 3.10** and **Docker**. All dependencies are public PyPI packages.

```bash
git clone https://github.com/PeiYangLiu/GoodCodeBench.git
cd GoodCodeBench
pip install -e .
```

Configure OpenAI-compatible endpoints (OpenAI, Anthropic, Google, xAI, DeepSeek, OpenRouter, LiteLLM, vLLM, or SGLang):

```bash
cp .env.example .env
# Edit .env or pass --endpoints-config configs/models.example.yaml
```

### 2. Inspect Tasks & Pull Pre-Built Offline Images

All 100 self-contained images are hosted publicly with identical SHA-256 digests on both **Hugging Face Container Registry** ([`cr.hf.co/peiyangliu/goodcodebench:<task_id>`](https://huggingface.co/containers/PeiyangLiu/goodcodebench), recommended to avoid Docker Hub anonymous pull rate limits) and **Docker Hub** ([`ttv56/goodcodebench:<task_id>`](https://hub.docker.com/r/ttv56/goodcodebench)):

```bash
# List all 100 tasks (optionally filter by --lane or --category)
goodcodebench list-tasks

# Pull from Hugging Face Container Registry by default (`--registry hf`, anonymous, no Docker Hub rate limits)
goodcodebench pull-images --task-id github__typelevel__cats-effect__pull_3647__comment_1214605331__modularity
goodcodebench pull-images --lane rust --workers 4

# Or switch to the Docker Hub mirror (`ttv56/goodcodebench`) with identical SHA-256 digests
goodcodebench pull-images --lane rust --registry dockerhub
```

### 3. Run Rollouts & Three-Stage Grading

```bash
# Single-task evaluation (offline rollout + Gate 1 + 3/3 judges + static metrics)
goodcodebench run \
  --model gpt-6.1-terra \
  --endpoints-config configs/models.example.yaml \
  --task-id github__typelevel__cats-effect__pull_3647__comment_1214605331__modularity \
  --output-dir runs/my_eval

# Local 100-task evaluation with the three judges and reference-blind grading by default
goodcodebench run \
  --model deepseek-v4.1-flash-1017 \
  --api-base https://api.deepseek.com/v1 \
  --endpoints-config configs/models.example.yaml \
  --judges gpt-6-astra,claude-fable-5.2,gemini-4-carbon \
  --output-dir runs/my_eval \
  --workers 4
```

Key flags:
- `--solve-only`: run offline `mini-swe-agent` rollouts and save `candidate.patch` + `trajectory.json`.
- `--grade-only`: re-grade saved patches in fresh offline containers.
- `--skip-judges`: run deterministic Gate 1 (`C`) + static metrics (`O`) without LLM judge calls.
- `--reference-patches-dir <dir>`: supply host-only `<task_id>.patch` reference patches for reference-guided judging (never mounted into solver containers).

### 4. Aggregate Leaderboard & Static Telemetry

```bash
# Compute Gate 1, Resolved (3/3), 95% bootstrap CIs, Res./Gate 1, LOFO, and exact McNemar-Holm tests
goodcodebench leaderboard --models-dir runs/my_eval --json-out runs/my_eval/leaderboard.json

# Run standalone static maintainability analyzer (Lizard + Radon + Pygments)
python -m goodcodebench.objective_metrics --before before.cpp --after after.cpp --filename foo.cpp
```

---

## Reproducibility & Anti-Leakage

- **Pinned Offline Docker Images**: All 100 environments — with compilers, package caches, and container-local services — are pre-built and mirrored with identical pinned SHA-256 digests at [`cr.hf.co/peiyangliu/goodcodebench`](https://huggingface.co/containers/PeiyangLiu/goodcodebench) and [`ttv56/goodcodebench`](https://hub.docker.com/r/ttv56/goodcodebench) (digests in [`data/dockerhub-images.json`](data/dockerhub-images.json)). No local `docker build` is required.
- **Highest Model-Supported Reasoning & Output Budgets**: Different providers expose different native reasoning tiers (for example, Gemini 4 Carbon and Gemini 3.8 Flash top out at `high` and do not expose a `max` tier, Grok-4.7 tops out at `xhigh`, and several open-weight models enable thinking natively or via `chat_template_kwargs` rather than `reasoning_effort`). Every candidate rollout and judge call runs at its **highest natively supported reasoning/thinking setting** and full context/output limits (configured automatically in [`goodcodebench/judges.py`](goodcodebench/judges.py) and customizable via [`configs/models.example.yaml`](configs/models.example.yaml)):

| Model(s) | Highest Native Reasoning / Thinking Setting | Max Output Tokens | Context Window |
|---|---|---:|---:|
| `claude-fable-5.2`, `claude-sonnet-5.6`, `claude-opus-5.6`, `claude-opus-5.5`, `claude-sonnet-5.5` | `effort="max"` (adaptive thinking) | 128,000 | 1M |
| `gpt-6.3-astra`, `gpt-6.2-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-astra`, `gpt-6.1-sol`, `gpt-6-luna` | `reasoning_effort="max"` | 128,000 | 872K–1.05M |
| `gemini-4-neon`, `gemini-4-hydrogen` | `reasoning_effort="xhigh"` *(highest tier; no `max`)* | 128,000 / 65,536 | 1M |
| `grok-4.7` | `reasoning_effort="xhigh"` *(highest tier; no `max`)* | 128,000 | 372K |
| `gemini-4-carbon`, `gemini-3.8-flash` | `reasoning_effort="high"` *(highest tier; no `max`)* | 64,000 / 65,536 | 1M |
| `qwen4-max`, `qwen3.8-2.4t-a95b`, `glm-5.4` | `reasoning_effort="max"` | 131,072 | 1M |
| `deepseek-v4.1-flash-1214` | `reasoning_effort="max"` | 128,000 | 1M |
| `deepseek-v4.1-flash-1017` | `reasoning_effort="max"` | 65,536 | 1M |
| `kimi-k3.1-pro` | `reasoning_effort="max"` | 128,000 | 1M |
| `kimi-k3` | `reasoning_effort="max"` | 65,536 | 262K |
| `glm-5.3` | `reasoning_effort="max"` | 65,536 | 202K |
| `qwen3.8-27b` | Native default `xhigh` + `chat_template_kwargs: {enable_thinking: true, clear_thinking: false, preserve_thinking: true}` | 65,536 | 262K |
| `gemma-4-31b-it` | `chat_template_kwargs: {enable_thinking: true, clear_thinking: false, preserve_thinking: true}` | 65,536 | 262K |

- **Reference-Blind Default vs. Reference-Guided Paper Protocol**: Solver containers never receive `/opt/oracle`, grading harnesses, or upstream follow-up patches, and Git remotes/post-review history are stripped. To prevent benchmark contamination, upstream human follow-up patches are excluded from this public repository: `goodcodebench run` performs **reference-blind** 3/3 judging by default (passing reviewed before/after source, candidate diff, and Gate 1 test status), and accepts host-only `<task_id>.patch` files via `--reference-patches-dir` for reference-guided grading.
- **Gated Candidate Patches & Structured Verdicts**: To support independent grader and failure-mode research while blocking anonymous pretraining crawlers and honoring upstream repository licenses, all 2,487 Gate-1 runs (`2,463` redistributable candidate patches across 99/100 tasks + structured 3-family verdicts under `judge_protocol="reference_guided"` without free-text rationales, plus full per-repo `start_sha` license attribution) are hosted in the auto-gated dataset [`PeiyangLiu/GoodCodeBench-Runs`](https://huggingface.co/datasets/PeiyangLiu/GoodCodeBench-Runs).

<details>
<summary><strong>Repository Structure</strong></summary>

```text
GoodCodeBench/
├── .github/workflows/ci.yml      # Automated unit & schema CI across Python 3.10 / 3.12
├── assets/                       # Light/dark logo assets and paper figures
├── configs/
│   └── models.example.yaml       # Example OpenAI-compatible solver & judge endpoint config
├── leaderboard/                  # Official 27-model leaderboard & Axis 3 run-level telemetry CSVs
├── data/
│   ├── scope.ids                 # 100 benchmark task IDs
│   ├── tasks.jsonl               # Unified 100-task manifest with years, Docker tags & SHA-256 digests
│   ├── dockerhub-images.json     # Pinned Docker Hub manifest (100/100 offline images)
│   ├── prompt-enrichments.json   # PR context, call-site sync metadata & calibrated line anchors
│   └── tasks/<task_id>/          # Task specs, evaluation configs, PR base diffs & grading harnesses
├── goodcodebench/
│   ├── cli.py                    # Unified CLI (`list-tasks | pull-images | run | leaderboard`)
│   ├── tasks.py                  # Task loader & reference-blind solver prompt builder
│   ├── runner.py                 # Offline Docker rollout runner (`mini-swe-agent >= 2.0`)
│   ├── grader.py                 # Three-stage grading pipeline (Gate 1 + Gate 2 + Axis 3)
│   ├── judges.py                 # Official 3-family judge client & strict verdict validator
│   ├── scoring.py                # Unanimous 3/3 resolution, Green-Test Trap & LOFO scoring
│   ├── leaderboard.py            # Leaderboard aggregation, bootstrap CIs & exact McNemar-Holm tests
│   ├── evidence.py               # Scope checker, diff parser & multi-runner test-count parser
│   ├── p2p_case_parser.py        # Multi-framework test-case log parser
│   ├── oracle_repairs.py         # Audited task-level offline grader harness repairs
│   └── objective_metrics/        # Deterministic Lizard + Radon + Pygments static analyzer
└── tests/                        # Unit, scoring, schema, digest & cleanliness test suite
```

</details>

---

## Running Tests

```bash
python -m unittest discover -s tests -v
```

---

## Citation

```bibtex
@misc{liu2026goodcodebench,
  title         = {GoodCodeBench: Evaluating Repository-Level Maintainability Agents from Real Code Reviews},
  author        = {Peiyang Liu and Liang Wang and Nan Yang and Furu Wei and Xi Wang and Wei Ye},
  year          = {2026},
  eprint        = {2612.07307},
  archivePrefix = {arXiv},
  primaryClass  = {cs.SE},
  url           = {https://arxiv.org/abs/2612.07307}
}
```

## License

This framework and benchmark metadata are released under the [MIT License](LICENSE). Repository snapshots inside task containers retain their respective upstream open-source licenses.
