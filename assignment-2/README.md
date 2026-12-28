# Binary String Divisibility Checker Using DFA (BCS503 – Assignment 2)

**Institution:** Bangalore Institute of Technology, Dept. of Computer Science and Engineering  
**Course:** BCS503 – Theory of Computation (V Sem CSE 'C', 2026–27)  
**Team Members:**
- `1BI24CS152` — **PRAJWAL M K**
- `1BI24CS153` — **PRAKHAR KASHYAP**

## Overview

A standalone application that checks whether any binary string $w \in \{0, 1\}^*$ is divisible by a positive integer $k \ge 1$ by explicitly constructing and simulating the formal Deterministic Finite Automaton:

$$M_k = (Q, \Sigma, \delta, q_0, F)$$

where $Q = \{q_0, q_1, \dots, q_{k-1}\}$, $\Sigma = \{0, 1\}$, $\delta(q_r, b) = q_{(2r + b) \bmod k}$, start state is $q_0$, and accepting set is $F = \{q_0\}$.

**No binary-to-integer conversion or modulo-on-parsed-integer shortcut is used anywhere** in either the Python CLI or the vanilla JavaScript web UI.

## Files

```text
assignment-2/
├── dfa_checker.py        # Standalone Python CLI + explicit DFA engine
├── test_dfa_checker.py   # 16 unit & CLI integration tests (unittest)
├── report_draft.md       # Complete 11-section report draft (A4 TNR spec)
├── README.md             # Quick-start guide
└── web/
    ├── index.html        # Offline zero-dependency web UI
    ├── styles.css        # Responsive academic styling
    └── app.js            # JS DFA engine + interactive SVG state diagram
```

## Quick Start

### 1. Python CLI

From the `project/` folder (or inside `assignment-2/`):

```powershell
# Interactive menu mode
python assignment-2/dfa_checker.py

# Check a single binary string with 5-tuple, transition table, and trace
python assignment-2/dfa_checker.py -k 3 --table -i 1101

# Batch evaluation for multiple strings
python assignment-2/dfa_checker.py -k 5 --batch 0 101 1010 1011

# Test pure automata-theoretic empty-string acceptance delta*(q0, eps) = q0
python assignment-2/dfa_checker.py -k 3 --allow-empty -i ""
```

Exit codes: `0` (Accepted / success), `1` (Rejected), `2` (Invalid input or divisor).

### 2. Automated Unit Tests

```powershell
python -m unittest discover -s assignment-2 -t assignment-2 -v
```

Latest verified result: **16 tests passed (0.870s)**.

### 3. Minimal Vanilla Web UI

Open `assignment-2/web/index.html` directly in any modern browser (Chrome, Edge, Firefox) — no server, build tool, or internet connection required.

Features:
- Quick divisor selector (`k = 2, 3, 4, 5, 7, 10`) and custom range (`1–12`)
- Dynamic formal 5-tuple display and SVG state transition diagram
- Live input tape, active state/edge/table-cell highlighting during **Step Forward** and **Auto-Play**
- Clickable **Sample Test Suite** with one-click verification
