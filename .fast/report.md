# ⚡ portofolio landing page: 2.6× faster

Measured 2026-12-02 on 11th Gen Intel(R) Core(TM) i5-11400H @ 2.70GHz (6 logical CPUs), Windows x86_64.

`node scripts/fast-workload.mjs` went from **314ms** to **117ms** (median of 5 rounds, each running the original twice and Rust once in rotated order; middle half of the rounds 2.5–2.8×).

- CPU time 3.6×: **438ms** → **125ms** (user + system, the app and the processes it waits for)
- A/A control, the original against itself in the same rounds: -3.1% (middle half -12.0% to +1.5%); the Rust ports' change is clearly beyond that

![fast-anything report](report.svg)

| function | per call | checked against |
|---|---|---|
| `api._rag-engine.extractFitMarkdownContent` | **6.9×** (995.2µs → 143.7µs) | 294/294 replay cases, 48 recorded real calls |
| `api._rag-engine.filterRelevantMemories` | **1.4×** (1.3ms → 975.0µs) | 299/299 replay cases, 36 recorded real calls |
| `scripts.ferric-lens-kernel.computeLensDisplacementField` | **3.9×** (1.5ms → 377.1µs) | 160/160 replay cases, 60 recorded real calls |

## How the ports were chosen

The last scan profiled `node scripts/fast-workload.mjs`, which took **300ms** under the profiler. Shares are of that profiled run (`total` includes callees; `self` is the function's own body). They are not direct ratios: the profiler slows some code more than the rest, so a share isn't the part of the original's time a port can save.

| # | function | total | self | calls | outcome |
|---|---|---|---|---|---|
| 1 | `scripts.ferric-lens-kernel.computeLensDisplacementField` | 38.5% | 31.0% | - | ported and enabled |
| 2 | `api._rag-engine.filterRelevantMemories` | 20.8% | 17.8% | - | ported and enabled |
| 3 | `api._rag-engine.extractFitMarkdownContent` | 18.8% | 5.2% | - | ported and enabled |
| 4 | `scripts.ferric-lens-kernel.gradSdRoundedRect` | 3.8% | 3.8% | - | method or nested function (top-level functions and static methods only for now) |
| 5 | `scripts.ferric-lens-kernel.sdRoundedRect` | 1.8% | 1.8% | - | method or nested function (top-level functions and static methods only for now) |
| 6 | `api._rag-engine.tokenJaccard` | 1.5% | 1.4% | - | method or nested function (top-level functions and static methods only for now) |
| 7 | `scripts.ferric-lens-kernel.clamp` | 0.7% | 0.7% | - | method or nested function (top-level functions and static methods only for now) |
| 8 | `scripts.ferric-lens-kernel.smoothCircleMap` | 0.4% | 0.4% | - | method or nested function (top-level functions and static methods only for now) |

1 more functions from the scan ranked lower.

The original code stays in place: set `FAST_ANYTHING_DISABLE=1` to run it, or `fast-anything disable <id>` to remove the switch.

<sub>Made with [fast-anything](https://github.com/EL4CTEO/fast-anything)</sub>
