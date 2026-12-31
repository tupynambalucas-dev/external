# External Reference Mirrors Catalog (`tupynambalucas-dev/external`)

Layer-1 root context router for the centralized, read-only external reference mirrors catalog and Mani orchestrator (`org/external/`). Hosts third-party documentation and source code mirrors used strictly for consultation, schema verification, and AI grounding across `tupynambalucas-dev` repositories.

## Verification Commands (Commands-First)

```bash
# Validate Mani manifest and catalog parity
mani check
node ./scripts/audit-external.mjs --check

# Hydrate mirrors selectively (or all) and enforce read-only pushurl
mani sync --parallel --tags foundation
mani run setup
mani run overview

# Refresh existing mirrors and optionally snapshot SHAs into external.lock.json
mani run update
node ./scripts/audit-external.mjs --write-lock
```

## Architectural Boundaries & Ubiquitous Language

- **Centralized Read-Only Mirrors**: Every cloned repository under `microsoft/` and `tools/` is strictly read-only (`remote.origin.pushurl=DISABLED`). Never modify, commit to, or push upstream to these mirrors.
- **Separation from First-Party `references/`**: First-party repositories (`org`, `foundation`, `agent-mesh`, `platform`) keep their Layer-2 `references/` folders strictly pure for Diataxis documentation (`tutorials/`, `how-to-guides/`, `reference/`, `explanation/`) and point declaratively to `../external/`.
- **Declarative Metadata SSOT**: [`catalog.yaml`](./catalog.yaml) (modeled on Google's `METADATA` convention) and [`mani.yaml`](./mani.yaml) MUST stay in strict 1:1 parity, verified by [`scripts/audit-external.mjs`](./scripts/audit-external.mjs).
- **Zero `160000` Gitlinks**: Never add Git submodules or Git subtrees. All external trees are gitignored and managed exclusively via Mani (`sync_gitignore: false`).

## Navigation Table

| Unit | Path | Responsibility |
| :--- | :--- | :--- |
| **Documentation Hub** | [`README.md`](./README.md) | Master external reference catalog, tag matrix, and consumer usage guide. |
| **Mani Manifest** | [`mani.yaml`](./mani.yaml) | Declarative clone specs, sparse-checkout, worktrees, and cross-OS tasks. |
| **Metadata Catalog** | [`catalog.yaml`](./catalog.yaml) | Authoritative license, consumer (`used_by`), rationale, and pin metadata. |
| **Audit & Lock Script** | [`scripts/audit-external.mjs`](./scripts/audit-external.mjs) | Deterministic parity check, pushurl check, and on-demand `external.lock.json` generator. |
| **SHA Snapshot Lock** | [`external.lock.json`](./external.lock.json) | Auditable snapshot of verified commit SHAs and dates for cloned mirrors. |

## Operational & Security Guardrails

- **Git Isolation & Local Indexing Triad**: [`.gitignore`](./.gitignore) ignores `microsoft/` and `tools/` so zero third-party blobs or `160000` gitlinks enter Git; [`.ignore`](./.ignore) and [`.rgignore`](./.rgignore) un-ignore them for `ripgrep` and Antigravity `@` discovery.
- **3-Layer Ceiling**: Never create `AGENTS.md` files inside category folders (`microsoft/`, `tools/`) or cloned third-party trees.
- **Decoupled from `org/mani.yaml` `import:`**: `org/mani.yaml` clones `external` as a lightweight metadata repo (~50 KB) and invokes `external/mani.yaml` via explicit `external-*` tasks, never via top-level `import:`.

## Required Skills

- `mani-operator`, `router-architect`, `readme-architect`, `readme-auditor`, `github-repo-architect`.
