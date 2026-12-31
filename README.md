# External Reference Mirrors Catalog (`tupynambalucas-dev/external`)

Centralized, read-only catalog and Mani (`>= 0.36.0`) orchestrator for third-party documentation and source code repositories consulted across `tupynambalucas-dev`.

All mirrors are cloned on demand into a single flat gitignored container (`mirrors/<slug>/`), following Google's One Version Rule (default branch only, zero vendor folders, zero `docs/`/`src/` nesting, zero versioned worktrees) and keeping first-party repositories and their Diataxis `references/` hubs completely clean of third-party source trees, Git submodules (`160000` gitlinks), and Git subtrees.

---

## 1. Quickstart (From `org/` Root or `external/`)

```bash
# Hydrate all external mirrors from org/ root without cd
mani run external-sync
mani run external-setup
mani run external-overview

# Hydrate only mirrors matching a specific consumer or facet tag
mani run external-sync tags=foundation
mani run external-sync tags=workstation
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
| `mani` | `mirrors/mani` | `alajmo/mani` | `MIT` | Shallow HEAD | `org`, `agent-mesh`, `foundation` | `org`, `tools`, `src` |
| `terminal` | `mirrors/terminal` | `microsoft/terminal` | `MIT` | Shallow HEAD | `foundation` | `foundation`, `workstation`, `terminal`, `src` |
| `terminal-docs` | `mirrors/terminal-docs` | `MicrosoftDocs/terminal` | `CC-BY-4.0` | Shallow HEAD | `foundation` | `foundation`, `workstation`, `terminal`, `docs` |
| `wsl` | `mirrors/wsl` | `microsoft/WSL` | `MIT` | Shallow HEAD | `foundation` | `foundation`, `workstation`, `wsl`, `src` |
| `wsl-docs` | `mirrors/wsl-docs` | `MicrosoftDocs/WSL` | `CC-BY-4.0` | Shallow HEAD | `foundation` | `foundation`, `workstation`, `wsl`, `docs` |
| `wsl2-linux-kernel` | `mirrors/wsl2-linux-kernel` | `microsoft/WSL2-Linux-Kernel` | `GPL-2.0-only` | Shallow Sparse (`Microsoft`, `Documentation`) | `foundation` | `foundation`, `workstation`, `wsl`, `src`, `sparse` |
| `wslg` | `mirrors/wslg` | `microsoft/wslg` | `MIT` | Shallow HEAD | `foundation` | `foundation`, `workstation`, `wsl`, `src` |

---

## 3. Architecture & Governance Principles

- **Why `external/mirrors/<slug>` (not `upstream/`, `vendor/`, or nested vendor/version trees)**:
  - `upstream/` implies a direct fork/patch relationship; these mirrors are strictly read-only (`pushurl=DISABLED`).
  - `vendor/` is reserved for compiled/vendored build dependencies (e.g., Go `vendor/`).
  - `<repo>/references/` is reserved strictly for first-party Diataxis documentation (`tutorials/`, `how-to-guides/`, `reference/`, `explanation/`).
  - A flat `mirrors/<slug>/` container (modeled on AOSP `external/` and Google's One Version Rule) avoids vendor/category taxonomy conflicts, eliminates versioned directories, and requires only a single `.gitignore` and IDE exclusion rule forever; multi-dimensional grouping lives in `mani.yaml` `tags:`.
- **Why Mani + `catalog.yaml` (not Git Submodules or Subtrees)**:
  - Preserves the organization-wide **zero `160000` gitlinks** invariant.
  - Supports `--filter=blob:none --sparse` (`wsl2-linux-kernel`) natively.
  - Keeps `git status` clean during day-to-day consultation while allowing explicit, auditable SHA snapshots via `external.lock.json`.
- **Local Indexing Triad**:
  - [`.gitignore`](./.gitignore) excludes `mirrors/` from Git.
  - [`.ignore`](./.ignore) and [`.rgignore`](./.rgignore) un-ignore `mirrors/` for `ripgrep` and Antigravity `@` mentions.

---

## 4. Navigation

- [Agent Context Router (`AGENTS.md`)](./AGENTS.md)
- [Mani Manifest (`mani.yaml`)](./mani.yaml)
- [Metadata Catalog (`catalog.yaml`)](./catalog.yaml)
- [SHA Snapshot Lock (`external.lock.json`)](./external.lock.json)
