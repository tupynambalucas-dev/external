# External Reference Mirrors Catalog (`tupynambalucas-dev/external`)

Centralized, read-only catalog and Mani (`>= 0.36.0`) orchestrator for third-party documentation and source code repositories consulted across `tupynambalucas-dev`.

All mirrors are cloned on demand into gitignored directories (`microsoft/`, `tools/`), keeping first-party repositories and their Diataxis `references/` hubs completely clean of third-party source trees, Git submodules (`160000` gitlinks), and Git subtrees.

---

## 1. Quickstart (From `org/` Root or `external/`)

```bash
# Hydrate all external mirrors from org/ root without cd
mani run external-sync
mani run external-setup
mani run external-overview

# Hydrate only mirrors consumed by a specific repository or domain
mani run external-sync tags=foundation
mani run external-sync tags=tools
mani run external-sync tags=wsl

# Refresh already-cloned mirrors to latest shallow HEAD
mani run external-update

# Audit manifest <-> catalog parity, pushurl=DISABLED, and zero gitlinks
mani run external-audit
```

Running directly inside `external/`:

```bash
mani sync --parallel
mani run setup
mani run overview
node ./scripts/audit-external.mjs --check
node ./scripts/audit-external.mjs --write-lock
```

---

## 2. External Reference Catalog

Authoritative machine-readable metadata lives in [`catalog.yaml`](./catalog.yaml) and verified commit snapshots live in [`external.lock.json`](./external.lock.json).

| Project | Local Path | Upstream Repository | License | Tracking | Consumed By | Tags |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `wsl-docs` | `microsoft/wsl/docs/WSL` | `MicrosoftDocs/WSL` | `CC-BY-4.0` | Shallow HEAD | `foundation` | `foundation`, `wsl`, `docs` |
| `wsl-src` | `microsoft/wsl/src/WSL` | `microsoft/WSL` | `MIT` | Shallow HEAD | `foundation` | `foundation`, `wsl`, `src` |
| `wslg-src` | `microsoft/wsl/src/wslg` | `microsoft/wslg` | `MIT` | Shallow HEAD | `foundation` | `foundation`, `wsl`, `src` |
| `wsl2-kernel` | `microsoft/wsl/src/WSL2-Linux-Kernel` | `microsoft/WSL2-Linux-Kernel` | `GPL-2.0-only` | Shallow Sparse (`Microsoft`, `Documentation`) | `foundation` | `foundation`, `wsl`, `src`, `sparse` |
| `terminal-docs` | `microsoft/terminal/docs/terminal` | `MicrosoftDocs/terminal` | `CC-BY-4.0` | Shallow HEAD | `foundation` | `foundation`, `terminal`, `docs` |
| `terminal-src` | `microsoft/terminal/src/terminal` | `microsoft/terminal` | `MIT` | Shallow HEAD | `foundation` | `foundation`, `terminal`, `src` |
| `mani` | `tools/mani/main` (+ `tools/mani/v0.36.0`) | `alajmo/mani` | `MIT` | `main` + Pinned Worktree (`v0.36.0`) | `org`, `agent-mesh`, `foundation` | `org`, `tools`, `src` |

---

## 3. Architecture & Governance Principles

- **Why `external/` (not `upstream/`, `vendor/`, or `references/external/`)**:
  - `upstream/` implies a direct fork/patch relationship; these mirrors are strictly read-only (`pushurl=DISABLED`).
  - `vendor/` is reserved for compiled/vendored build dependencies (e.g., Go `vendor/`).
  - `<repo>/references/` is reserved strictly for first-party Diataxis documentation (`tutorials/`, `how-to-guides/`, `reference/`, `explanation/`).
- **Why Mani + `catalog.yaml` (not Git Submodules or Subtrees)**:
  - Preserves the organization-wide **zero `160000` gitlinks** invariant.
  - Supports `--filter=blob:none --sparse` (`WSL2-Linux-Kernel`) and multi-version `worktrees` (`mani v0.36.0`) natively.
  - Keeps `git status` clean during day-to-day consultation while allowing explicit, auditable SHA snapshots via `external.lock.json`.
- **Local Indexing Triad**:
  - [`.gitignore`](./.gitignore) excludes cloned directories (`microsoft/`, `tools/`) from Git.
  - [`.ignore`](./.ignore) and [`.rgignore`](./.rgignore) un-ignore them for `ripgrep` and Antigravity `@` mentions.

---

## 4. Navigation

- [Agent Context Router (`AGENTS.md`)](./AGENTS.md)
- [Mani Manifest (`mani.yaml`)](./mani.yaml)
- [Metadata Catalog (`catalog.yaml`)](./catalog.yaml)
- [SHA Snapshot Lock (`external.lock.json`)](./external.lock.json)
