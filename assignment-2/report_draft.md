<!--
================================================================================
DOCUMENT FORMATTING SPECIFICATION (APPLY WHEN CONVERTING TO DOCX / PDF)
================================================================================
Paper Size       : A4 (210 mm x 297 mm)
Font Family      : Times New Roman throughout
Main Headings    : 16 pt, Bold
Subheadings      : 14 pt, Bold
Body Text        : 12 pt, Regular
Line Spacing     : 1.5
Text Alignment   : Justified (tables/code left-aligned as appropriate)
Margins          : 1 inch (2.54 cm) on all four sides (Top, Bottom, Left, Right)
Header           : "Binary String Divisibility Checker Using DFA" (aligned top-right)
Footer           : Left: "Dept. of CSE" | Centre: "2026–2027" | Right: Page Number
Figures & Tables : Numbered sequentially with descriptive captions
Screenshots      : Clear, cropped, light-background, properly labelled
Binding / Cover  : One consolidated spiral-bound report with cream-colored cover
================================================================================
-->

# 1. Title Page

<div align="center">

**BANGALORE INSTITUTE OF TECHNOLOGY**  
*An Autonomous Institution under Visvesvaraya Technological University, Belagavi*  
K. R. Road, V. V. Puram, Bengaluru – 560 004

**DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING**

---

**BCS503 – THEORY OF COMPUTATION**  
**Assignment 2 – Project Report**

### **Binary String Divisibility Checker Using DFA**

*(A Standalone Python CLI and Interactive Web Application)*

---

**Submitted by**

| Sl. No. | Student Name | USN |
| :---: | :--- | :--- |
| 1 | PRAJWAL M K | `1BI24CS152` |
| 2 | PRAKHAR KASHYAP | `1BI24CS153` |

**Semester & Section:** V Semester CSE — Section 'C' (2024 Batch)  
**Academic Year:** 2026–2027 (Odd Semester)  
**Course Code & Title:** BCS503 – Theory of Computation  
**Total Marks:** 15

**Department of Computer Science and Engineering**  
**Bangalore Institute of Technology**  
**Bengaluru – 560 004**

</div>

\newpage

---

## 2. Abstract

The **Binary String Divisibility Checker Using DFA** is a standalone software application developed for **BCS503 – Theory of Computation (Assignment 2)** that decides whether an arbitrary-length binary string $w \in \{0, 1\}^*$ represents an integer divisible by a positive integer $k \ge 1$. Rather than converting the input string to a numeric integer and computing a modulo remainder (such as `int(s, 2) % k`), the application explicitly constructs and simulates the formal Deterministic Finite Automaton $M_k = (Q, \Sigma, \delta, q_0, F)$, where each state $q_r \in Q$ encodes the running remainder $r \in \{0, 1, \dots, k-1\}$ modulo $k$, and the transition function is precomputed into an explicit lookup table using $\delta(q_r, b) = q_{(2r + b) \bmod k}$.

The system is delivered in two complementary, dependency-free interfaces: (1) a **Python 3 command-line interface (CLI)** supporting single-string tracing, transition table inspection, batch checking, and interactive mode, accompanied by an automated `unittest` suite of **16 unit tests**; and (2) an **offline vanilla HTML/CSS/JavaScript web interface** featuring a dynamically rendered SVG state diagram, live-highlighted transition table, input tape preview, step-by-step execution replay, and a clickable sample test suite. Experimental verification across divisors $k = 1$ through $10$ (including exhaustive testing of all binary strings of length $1$ to $8$ and $1000+$-bit stress tests) confirms 100% agreement with positional base-2 arithmetic in $O(n)$ time and $O(1)$ runtime state memory.

---

## 3. Introduction & Problem Statement

### 3.1 Background and Overview

Deterministic Finite Automata (DFAs) are foundational computational models capable of recognizing regular languages using only a fixed, finite number of states. Despite having no auxiliary stack or external tape, DFAs efficiently solve many practical problems involving streaming data, lexical scanning, protocol framing, and modular arithmetic checks over fixed-alphabet strings.

A classic and practically instructive application of DFAs is determining **binary string divisibility**: given a stream of bits arriving one symbol at a time from most significant bit (MSB) to least significant bit (LSB), decide whether the binary number read so far is divisible by a chosen divisor $k$. Because modular remainders lie in the finite set $\{0, 1, \dots, k-1\}$, a DFA with exactly $k$ states can track the remainder online without ever storing the full integer value in memory.

### 3.2 Problem Statement

Conventional software implementations verify divisibility by parsing the entire binary string into an integer and applying the modulo operator (`value % k`). That approach suffers from two key drawbacks for Theory of Computation education and large-input streaming:

1. It bypasses the formal automata-theoretic computation model and fails to demonstrate state transitions, accepting sets, or remainder invariants.
2. In fixed-width integer systems, parsing very long binary strings causes integer overflow and demands memory proportional to the bit length $n$.

The problem addressed by this project is to **design, implement, and validate a standalone application that constructs the exact formal DFA $M_k = (Q, \Sigma, \delta, q_0, F)$ for any positive integer divisor $k$, executes every binary input strictly via symbol-by-symbol transitions over the explicit transition table $\delta$, and displays complete step-by-step execution traces through both a Python CLI and a minimal vanilla web UI.**

---

## 4. Objectives

The primary objectives of developing this application are:

1. **Formal DFA Construction:** Programmatically construct the complete 5-tuple $M_k = (Q, \Sigma, \delta, q_0, F)$ for any user-specified positive integer divisor $k$ ($k \ge 1$ in CLI; $1 \le k \le 12$ in the visual web interface).
2. **Pure Automaton Simulation:** Decide divisibility strictly by applying the explicit transition table $\delta$ character-by-character from MSB to LSB, without using `int(s, 2) % k`, `parseInt(s, 2) % k`, or equivalent integer-parsing shortcuts.
3. **Transparent Step-by-Step Tracing:** Produce readable traces detailing step index, current state, input symbol consumed, transition rule invoked, resulting state, and remaining input tape.
4. **Interactive Visualization:** Provide a zero-dependency vanilla HTML/CSS/JavaScript UI displaying the formal 5-tuple, a dynamic SVG state diagram, highlighted transition cells, and step/auto-play animation.
5. **Input Validation & Edge-Case Handling:** Reject invalid non-binary symbols and invalid divisors with clear diagnostics; handle leading zeros, arbitrarily long strings, and explicitly distinguish default rejection of the empty string $\varepsilon$ from mathematical acceptance under $\hat{\delta}(q_0, \varepsilon) = q_0 \in F$.
6. **Rigorous Automated Testing:** Verify correctness through an automated `unittest` suite covering construction invariants, exhaustive length checks, long-string stress tests, and CLI integration.

---

## 5. Theoretical Background

### 5.1 Deterministic Finite Automaton (DFA)

A Deterministic Finite Automaton is formally defined as a 5-tuple:

$$M = (Q, \Sigma, \delta, q_0, F)$$

where:
- **$Q$** is a finite, non-empty set of states.
- **$\Sigma$** is a finite input alphabet (here $\Sigma = \{0, 1\}$).
- **$\delta : Q \times \Sigma \to Q$** is the total transition function mapping a `(state, symbol)` pair to a unique next state.
- **$q_0 \in Q$** is the initial (start) state.
- **$F \subseteq Q$** is the set of accepting (final) states.

The **extended transition function** $\hat{\delta} : Q \times \Sigma^* \to Q$ is defined recursively by:

$$\hat{\delta}(q, \varepsilon) = q, \qquad \hat{\delta}(q, wa) = \delta(\hat{\delta}(q, w), a) \quad \forall w \in \Sigma^*, \; a \in \Sigma$$

The language recognized by $M$ is $L(M) = \{ w \in \Sigma^* \mid \hat{\delta}(q_0, w) \in F \}$.

### 5.2 Language of Binary Strings Divisible by $k$

For any fixed integer $k \ge 1$, let $\text{val}(w)$ denote the non-negative base-2 integer value represented by a binary string $w \in \{0, 1\}^*$ (with $\text{val}(\varepsilon) = 0$). The language is:

$$L_k = \{ w \in \{0, 1\}^* \mid \text{val}(w) \equiv 0 \pmod{k} \}$$

### 5.3 Derivation & Proof by Induction of the Transition Function

Appending a bit $b \in \{0, 1\}$ to the right of a binary string $w$ shifts all existing bits left by one position and adds $b$:

$$\text{val}(wb) = 2 \cdot \text{val}(w) + b$$

Taking both sides modulo $k$:

$$\text{val}(wb) \bmod k = \bigl(2 \cdot (\text{val}(w) \bmod k) + b\bigr) \bmod k$$

Therefore, define the DFA $M_k = (Q, \Sigma, \delta, q_0, F)$ as:
- $Q = \{q_0, q_1, \dots, q_{k-1}\}$
- $\Sigma = \{0, 1\}$
- $\delta(q_r, b) = q_{(2r + b) \bmod k}$ for all $r \in \{0, \dots, k-1\}$ and $b \in \{0, 1\}$
- $q_0 = q_0$ (since $\text{val}(\varepsilon) = 0 \equiv 0 \pmod k$)
- $F = \{q_0\}$

**Inductive Claim:** For every $w \in \{0, 1\}^*$, $\hat{\delta}(q_0, w) = q_{\text{val}(w) \bmod k}$.
- *Base case ($|w| = 0$):* $w = \varepsilon$, $\hat{\delta}(q_0, \varepsilon) = q_0 = q_{0 \bmod k}$.
- *Inductive step:* Assume $\hat{\delta}(q_0, w) = q_r$ where $r = \text{val}(w) \bmod k$. For any $b \in \{0, 1\}$,

$$\hat{\delta}(q_0, wb) = \delta(\hat{\delta}(q_0, w), b) = \delta(q_r, b) = q_{(2r + b) \bmod k} = q_{(2\,\text{val}(w) + b) \bmod k} = q_{\text{val}(wb) \bmod k}$$

Hence $\hat{\delta}(q_0, w) \in F = \{q_0\} \iff \text{val}(w) \bmod k = 0$, proving $L(M_k) = L_k$. This also proves that $L_k$ is a **regular language** for every integer $k \ge 1$.

### 5.4 Note on Empty String ($\varepsilon$) and State Minimality

- **Empty string convention:** Mathematically, $\hat{\delta}(q_0, \varepsilon) = q_0 \in F$, so pure automata theory accepts $\varepsilon$. In practical numeral-validation interfaces, however, an empty input is not a valid written binary numeral. Therefore, both the CLI and Web UI reject $\varepsilon$ by default while offering an explicit toggle (`--allow-empty` / checkbox) to observe the pure $\hat{\delta}(q_0, \varepsilon) = q_0$ behavior.
- **State count & minimality:** For every odd divisor $k$ (e.g., $k = 3, 5, 7$), $\gcd(2, k) = 1$, and all $k$ states are reachable and pairwise distinguishable, making $M_k$ strictly minimal with $k$ states. For even divisors such as $k = 4 = 2^2$, checking divisibility depends only on the last two bits; the general remainder construction still yields a correct, uniform $k$-state DFA where $q_0$ represents remainder $0$.

---

## 6. System Design

### 6.1 Architectural Overview

The application uses a clean modular separation between the **DFA Engine** (state/transition construction and trace generation) and the **Presentation Layers** (Python CLI and vanilla Web UI). Both implementations mirror the exact same formal `BinaryDivisibilityDFA` data structure and simulation logic.

```mermaid
flowchart TD
    U["User Input (Binary String w, Divisor k, allow_empty)"] --> V["Input & Divisor Validator"]
    V -- Invalid --> E["Error Diagnostic Output"]
    V -- Valid --> B["DFA Builder: Construct M_k = (Q, Sigma, delta, q0, F)"]
    B --> T["Explicit Transition Table delta(q_r, b)"]
    T --> S["Symbol-by-Symbol DFA Simulator"]
    S --> R["DFATraceResult (steps, final_state, remainder, accepted)"]
    R --> CLI["Python CLI Formatter (5-tuple, ASCII table, trace, batch)"]
    R --> WEB["Web UI Renderer (SVG diagram, live table, tape, replay)"]
```

*Figure 1: System Architecture and Data Flow of the Binary String Divisibility Checker Using DFA.*

### 6.2 Module Breakdown

| Module | File | Responsibility |
| :--- | :--- | :--- |
| DFA Core & CLI | `dfa_checker.py` | Constructs $M_k$, validates inputs, executes $\delta$-table simulation, formats traces, and provides CLI + interactive modes. |
| Automated Tests | `test_dfa_checker.py` | 16 `unittest` cases validating 5-tuple invariants, exhaustive strings, edge cases, trace chaining, and CLI exit codes. |
| Web Structure | `web/index.html` | Semantic page layout for controls, formal 5-tuple panel, SVG diagram, transition table, trace table, and sample test suite. |
| Web Styling | `web/styles.css` | Responsive academic layout with clear accept/reject/active highlights; zero external frameworks. |
| Web Logic | `web/app.js` | Browser-side `BinaryDivisibilityDFA` engine, dynamic SVG state-diagram renderer, step/auto-play controller, and sample suite runner. |

*Table 1: Application File and Module Responsibilities.*

### 6.3 State Transition Diagrams for Representative Divisors

- **$M_2$ (Divisible by 2 — 2 states):** `q0` (accept) loops on `0` and goes to `q1` on `1`; `q1` goes to `q0` on `0` and loops on `1`.
- **$M_3$ (Divisible by 3 — 3 states):**

```mermaid
stateDiagram-v2
    direction LR
    [*] --> q0
    q0 --> q0 : 0
    q0 --> q1 : 1
    q1 --> q2 : 0
    q1 --> q0 : 1
    q2 --> q1 : 0
    q2 --> q2 : 1
```

*Figure 2: State Transition Diagram of $M_3$ (Accepting State: `q0`).*

---

## 7. Methodology

### 7.1 Algorithm 1 — Explicit DFA Construction (`BUILD_DFA`)

```text
Input  : Positive integer k >= 1
Output : Formal DFA M_k = (Q, Sigma, delta, q0, F)

1. If k is not an integer or k < 1, raise ValueError.
2. Q     <- ["q0", "q1", ..., "q" + (k - 1)]
3. Sigma <- ["0", "1"]
4. q0    <- "q0"
5. F     <- {"q0"}
6. Initialize empty dictionary delta.
7. For r = 0 to k - 1:
       state <- "q" + r
       delta[state] <- {}
       For each symbol in ["0", "1"]:
           bit    <- 0 if symbol == "0" else 1
           next_r <- (2 * r + bit) mod k
           delta[state][symbol] <- "q" + next_r
8. Return M_k = (Q, Sigma, delta, q0, F).
```

### 7.2 Algorithm 2 — Symbol-by-Symbol DFA Simulation with Trace (`RUN_DFA`)

```text
Input  : DFA M_k, binary string w, boolean allow_empty
Output : TraceResult(accepted, final_state, remainder, steps)

1. For each character ch at index idx in w:
       If ch not in {"0", "1"}:
           raise ValueError("Invalid character ...")
2. current_state <- M_k.q0
3. steps         <- empty list
4. For idx = 0 to length(w) - 1:
       symbol     <- w[idx]
       next_state <- M_k.delta[current_state][symbol]   // table lookup only
       Append (idx + 1, current_state, symbol, next_state, w[idx+1:]) to steps
       current_state <- next_state
5. in_accept <- (current_state in M_k.F)
6. If length(w) == 0 and allow_empty == False:
       accepted <- False
   Else:
       accepted <- in_accept
7. remainder <- numeric remainder mapped to current_state
8. Return TraceResult(accepted, current_state, remainder, steps).
```

### 7.3 Complexity Analysis

| Metric | Complexity | Explanation |
| :--- | :---: | :--- |
| DFA Construction Time | $O(k)$ | Builds $2k$ explicit transitions across $k$ states and 2 symbols. |
| Transition Table Space | $O(k)$ | Stores dictionary entries for all $k$ states $\times$ 2 input bits. |
| Simulation Time (string length $n$) | $O(n)$ | Performs exactly one $O(1)$ table lookup per input symbol. |
| Runtime State Memory | $O(1)$ | Tracks only a single `current_state` variable (trace storage is $O(n)$ if displayed). |

*Table 2: Time and Space Complexity Analysis.*

---

## 8. Implementation

### 8.1 Technologies and Tools Used

- **Backend / CLI Language:** Python 3 (standard library only: `argparse`, `dataclasses`, `sys`, `unittest`, `subprocess`). Verified on Python 3.15.
- **Web UI Stack:** Vanilla HTML5, CSS3, and ES6 JavaScript with inline SVG rendering (zero third-party libraries, zero build step, works offline directly via `web/index.html`).
- **Development Environment:** Visual Studio Code (VS Code) on Windows.

### 8.2 Key Python Implementation Details (`dfa_checker.py`)

The core class `BinaryDivisibilityDFA` stores every element of the 5-tuple explicitly as attributes (`states`, `alphabet`, `transition_table`, `start_state`, `accept_states`). Two immutable dataclasses — `TransitionStep` and `DFATraceResult` — capture every transition cleanly for rendering and unit-test verification.

```python
def _build_transition_table(self) -> Dict[str, Dict[str, str]]:
    """Explicitly construct delta(q_r, b) = q_{(2*r + b) mod k}."""
    table: Dict[str, Dict[str, str]] = {}
    for r in range(self.divisor):
        state_name = f"q{r}"
        table[state_name] = {}
        for symbol in self.alphabet:
            bit = 0 if symbol == "0" else 1
            next_r = (2 * r + bit) % self.divisor
            table[state_name][symbol] = f"q{next_r}"
    return table

def delta(self, state: str, symbol: str) -> str:
    """Apply single-symbol transition function delta(q, b)."""
    return self.transition_table[state][symbol]
```

**CLI Modes Supported:**
- **Single-string trace:** `python dfa_checker.py -k 3 --table -i 1101`
- **Batch evaluation:** `python dfa_checker.py -k 5 --batch 0 101 1010 1011`
- **Pure automata empty-string mode:** `python dfa_checker.py -k 3 --allow-empty -i ""`
- **Interactive menu mode:** `python dfa_checker.py` (no arguments)
- **Exit codes:** `0` (Accepted / success), `1` (Rejected), `2` (Invalid input or divisor).

### 8.3 Key Web UI Implementation Details (`web/app.js`)

The browser UI mirrors `BinaryDivisibilityDFA` in vanilla JavaScript and renders an interactive circular SVG state graph for $1 \le k \le 12$:
- Combines parallel transitions between the same pair of states (e.g., `0, 1` when $k = 1$).
- Curves bidirectional arrows smoothly using quadratic Bézier paths to prevent overlapping labels.
- Highlights the **active state** (amber), **accepting state `q0`** (double green ring), **active transition arrow**, **active transition-table cell**, and **current bit on the input tape** during **Step Forward** or **Auto-Play** execution.
- Provides a **Sample Test Suite** table where clicking any row immediately loads and traces that case.

---

## 9. Testing, Results and Screenshots

### 9.1 Representative Manual & Functional Test Cases

| TC ID | Divisor ($k$) | Input String | Decimal Value | Expected Output | Final State | Actual Output | Status |
| :---: | :---: | :--- | :---: | :--- | :---: | :--- | :---: |
| TC01 | 2 | `10110` | 22 | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |
| TC02 | 2 | `10111` | 23 | Reject (rem 1) | `q1` | Reject (rem 1) | Pass |
| TC03 | 3 | `1100` | 12 | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |
| TC04 | 3 | `1101` | 13 | Reject (rem 1) | `q1` | Reject (rem 1) | Pass |
| TC05 | 3 | `00110` | 6 | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |
| TC06 | 4 | `10100` | 20 | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |
| TC07 | 5 | `1010` | 10 | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |
| TC08 | 5 | `1101` | 13 | Reject (rem 3) | `q3` | Reject (rem 3) | Pass |
| TC09 | 7 | `0000111` | 7 | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |
| TC10 | 7 | `001010` | 10 | Reject (rem 3) | `q3` | Reject (rem 3) | Pass |
| TC11 | 3 | `ε` (default) | — | Reject | `q0` | Reject | Pass |
| TC12 | 3 | `ε` (`--allow-empty`) | 0 | Accept | `q0` | Accept | Pass |
| TC13 | 3 | `102` | Invalid | Error (ValueError) | — | Error (exit code 2) | Pass |
| TC14 | 3 | `1` × 1000 | $2^{1000}-1$ | Accept (rem 0) | `q0` | Accept (rem 0) | Pass |

*Table 3: Representative Functional, Boundary, and Negative Test Cases.*

### 9.2 Sample CLI Execution Output (`k = 3`, Input `1101`)

```text
Formal 5-Tuple for M_3 = (Q, Sigma, delta, q0, F):
  Q     = {q0, q1, q2}  (|Q| = 3)
  Sigma = {0, 1}
  delta = delta(q_r, b) = q_((2*r + b) mod 3)
  q0    = q0
  F     = {q0}

Transition Table (delta) for Divisibility by 3:
-------------------------------------
State    | on 0     | on 1     | Role
-------------------------------------
q0       | q0       | q1       | -> * (Start & Accept)
q1       | q2       | q0       | Remainder 1
q2       | q1       | q2       | Remainder 2
-------------------------------------

========================================================================
Input String : 1101   (Divisor k = 3)
Start State  : q0
------------------------------------------------------------------------
Step   Current   Read   Next      Remaining          Transition
------------------------------------------------------------------------
1      q0        1      q1        101                delta(q0, '1') = q1
2      q1        1      q0        01                 delta(q1, '1') = q0
3      q0        0      q0        1                  delta(q0, '0') = q0
4      q0        1      q1        <end>              delta(q0, '1') = q1
------------------------------------------------------------------------
Final State  : q1  (Remainder mod 3 = 1)
Result       : REJECTED (Not Divisible)
========================================================================
```

### 9.3 Automated Unit Test Summary

Command executed: `python -m unittest discover -s assignment-2 -t assignment-2 -v`

| Test Class | Tests Included | Result |
| :--- | :--- | :---: |
| `TestDFAConstruction` | 5-tuple properties (`k=1..13`), invalid divisors, explicit `delta` tables for `k=3, 5` | 4 / 4 Passed |
| `TestDFASimulation` | Known examples, exhaustive strings length `1..8` (`k=1..10`), leading zeros, empty string modes, invalid inputs, trace invariants, 1000/1001-bit strings | 7 / 7 Passed |
| `TestCLI` | Accept/reject exit codes, `--table` flag, `--batch` mode, invalid input exit code `2` | 5 / 5 Passed |
| **Total** | **All Automated Unit & Integration Tests** | **16 / 16 Passed (0.870 s)** |

*Table 4: Automated Unit Test Suite Verification Results.*

### 9.4 Application Screenshot Placeholders

*(Insert crisp, light-background screenshots before printing and spiral-binding the final report.)*

- **[INSERT SCREENSHOT — Figure 3: Python CLI executing `dfa_checker.py -k 3 --table -i 1101` showing the 5-tuple, transition table, and step-by-step trace.]**
- **[INSERT SCREENSHOT — Figure 4: Python CLI batch mode and interactive menu output for divisor `k = 5`.]**
- **[INSERT SCREENSHOT — Figure 5: Web UI main view showing accepted input `1100` for `k = 3`, SVG state diagram with highlighted `q0`, and transition table.]**
- **[INSERT SCREENSHOT — Figure 6: Web UI mid-step animation for `k = 5`, input `1101`, illustrating live input-tape cell, active amber transition arrow, and partial trace table.]**
- **[INSERT SCREENSHOT — Figure 7: Web UI Sample Test Suite after clicking "Run Sample Suite" with all 12 rows displaying green `PASS` badges.]**
- **[INSERT SCREENSHOT — Figure 8: Terminal output showing all 16 automated unit tests passing (`OK`).]**

---

## 10. Conclusion & Future Enhancements

### 10.1 Conclusion & Learning Outcomes

The **Binary String Divisibility Checker Using DFA** successfully demonstrates how a formal Theory of Computation model translates directly into a clean, practical, and verifiable software application. By constructing the explicit 5-tuple $M_k = (Q, \Sigma, \delta, q_0, F)$ and executing every input strictly via symbol-by-symbol transitions over the precomputed table $\delta$, both the Python CLI and the vanilla HTML/CSS/JavaScript web interface remain completely faithful to automata theory while supporting binary strings of arbitrary length.

Key learning outcomes achieved include:
- Connecting mathematical definitions ($\delta$, $\hat{\delta}$, $F$, inductive proof of correctness) directly to executable data structures.
- Appreciating why DFAs process unbounded-length streams in $O(n)$ time and $O(1)$ runtime state memory without integer overflow.
- Designing readable step-by-step visualizations and rigorous automated test suites covering boundary, negative, and exhaustive cases.
- Gaining clear individual command of both theoretical concepts and implementation details across CLI and browser environments.

### 10.2 Future Enhancements

1. **General Base-$b$ Support:** Extend the alphabet $\Sigma$ to arbitrary bases (octal $\Sigma = \{0..7\}$, decimal $\Sigma = \{0..9\}$, hexadecimal $\Sigma = \{0..9, A..F\}$) using $\delta(q_r, d) = q_{(b \cdot r + d) \bmod k}$.
2. **Automatic DFA Minimization View:** Implement Hopcroft's or table-filling minimization to visually reduce composite/even-divisor DFAs (e.g., showing the 3-state minimal DFA for divisibility by 4 alongside the 4-state remainder DFA).
3. **Regular Expression Export:** Generate the equivalent regular expression from $M_k$ using state elimination for educational comparison.
4. **LSB-First Streaming Mode:** Support least-significant-bit-first inputs by tracking modular powers of 2 via a product automaton.
5. **Trace Export (CSV / JSON):** Allow exporting full transition traces from the CLI and web UI for classroom assignments and automated grading.

---

## 11. References

1. J. E. Hopcroft, R. Motwani, and J. D. Ullman, *Introduction to Automata Theory, Languages, and Computation*, 3rd ed., Pearson Education, 2006.
2. M. Sipser, *Introduction to the Theory of Computation*, 3rd ed., Cengage Learning, 2012.
3. P. Linz, *An Introduction to Formal Languages and Automata*, 6th ed., Jones & Bartlett Learning, 2016.
4. J. C. Martin, *Introduction to Languages and the Theory of Computation*, 4th ed., McGraw-Hill, 2010.
5. E. Rich, *Automata, Computability and Complexity: Theory and Applications*, Pearson Education, 2008.
6. Python Software Foundation, *Python 3 Standard Library Documentation (`argparse`, `dataclasses`, `unittest`)*, https://docs.python.org/3/library/
7. Mozilla Developer Network (MDN), *SVG, HTML5, CSS3, and JavaScript Web Docs*, https://developer.mozilla.org/
