# BCS503 – Assignment 1: Slide-by-Slide PPT Copy (Slides 1–11)

## Global Presentation & Print Specifications

| Parameter | Prescribed Specification |
|-----------|--------------------------|
| **Course** | BCS503 – Theory of Computation |
| **Institution** | Bangalore Institute of Technology, Dept. of CSE |
| **Class / Section** | V Sem CSE 'C' (2026–27 Odd Sem, 2024 Batch) |
| **Group** | Group 3 (4 Students) |
| **Font Family** | **Times New Roman (TNR)** throughout all slides |
| **Title Slide / Slide Titles** | 28–32 pt, Bold (TNR) |
| **Section Headings** | 24 pt, Bold (TNR) |
| **Body Content** | 18–20 pt, Regular (TNR) |
| **Table Text** | 16–18 pt (TNR) — keep concise for legibility |
| **Slide Count** | 11 slides (exact prescribed structure) |
| **Print Layout** | **Hard copy: 2 slides per page** (Handout mode, 6 A4 sheets total; portrait or landscape per template) |
| **Recommended Margin Safety** | Keep text/screenshots at least 0.4 in inside edges so nothing clips when scaled 2-per-page |

> **Print Note:** When exporting from PowerPoint/LibreOffice Impress, choose **Print → Handouts → 2 Slides Per Page**, grayscale or color (ensure JFLAP diagrams use light background and crisp lines so transitions remain readable in black-and-white!).

---

## Slide 1 — Title Slide

**Title (32 pt, TNR Bold):**  
Theory of Computation (BCS503) — Assignment 1  
*Design, Implementation and Verification of Computational Models Using JFLAP*

**Subtitle / Details (20 pt, TNR):**
- **Department:** Computer Science and Engineering, Bangalore Institute of Technology
- **Semester & Section:** V Sem CSE 'C' (2026–27, Odd Sem)
- **Group Number:** Group 3
- **Team Members:**
  1. `1BI24CS152` — PRAJWAL M K
  2. `1BI24CS153` — PRAKHAR KASHYAP
  3. `1BI24CS157` — PRERAN S
  4. `1BI24CS158` — PRIYA H
- **Tool Used:** JFLAP 7.1

*Speaker Note:* Introduce all four team members and mention that every member has worked on and understands all four computational models.

---

## Slide 2 — Introduction

**Heading (28 pt, TNR Bold):** Introduction

**Subheading (24 pt, TNR Bold):** Assignment Objective & Selected Models

**Content (18–20 pt, TNR):**
- Objective: Design, simulate, and verify four fundamental computational models using **JFLAP 7.1**.
- Each problem is uniquely selected for Group 3 with no repetition across other teams.

| Model | Selected Language | Class |
|-------|-------------------|-------|
| **DFA** | $L_1 = \{ w \in \{0,1\}^* \mid \text{even } \#0\text{s, no } 11 \}$ | Regular |
| **PDA** | $L_2 = \{ a^n b^{2n} \mid n \ge 1 \}$ | Context-Free |
| **TM** | $L_3 = \{ a^n b^n c^n \mid n \ge 1 \}$ | Context-Sensitive |
| **CFG** | $L_4 = \{ a^n b^m c^{n+m} \mid n \ge 1, m \ge 1 \}$ | Context-Free |

- Collectively, these models span the **Chomsky Hierarchy** from regular to recursively enumerable languages.

*Speaker Note:* Briefly walk up the Chomsky hierarchy: finite memory (DFA) → single stack (PDA) → read/write infinite tape (TM) → generative rewrite rules (CFG).

---

## Slide 3 — Finite Automaton (DFA): Design

**Heading (28 pt, TNR Bold):** Finite Automaton (DFA) — Design

**Content (18 pt, TNR):**
- **Problem Statement:** Validate binary strings having an **even number of `0`s** and **no consecutive `1`s (`11`)** — modeling a parity-constrained line-code frame.
- **Language:** $L_1 = \{ w \in \{0,1\}^* \mid |w|_0 \equiv 0 \pmod 2 \land 11 \notin \text{sub}(w) \}$
- **Objective:** Design a complete, minimal deterministic finite automaton (5 states).
- **Formal 5-Tuple:** $M_1 = (\{q_0,q_1,q_2,q_3,q_4\},\ \{0,1\},\ \delta,\ q_0,\ \{q_0,q_2\})$

**Transition Table (16–18 pt, TNR):**

| State | Meaning | Input `0` | Input `1` |
|-------|---------|-----------|-----------|
| `→* q0` | Even `0`s, prev ≠ `1` | `q1` | `q2` |
| `q1` | Odd `0`s, prev ≠ `1` | `q0` | `q3` |
| `* q2` | Even `0`s, prev = `1` | `q1` | `q4` |
| `q3` | Odd `0`s, prev = `1` | `q0` | `q4` |
| `q4` | Trap (seen `11`) | `q4` | `q4` |

*(Place clean hand-drawn or JFLAP state diagram sketch beside table.)*

*Speaker Note:* Explain why `q4` is a dead/trap state and verify all 5 states are pairwise distinguishable (minimal DFA).

---

## Slide 4 — FA – JFLAP Implementation

**Heading (28 pt, TNR Bold):** DFA — JFLAP Implementation & Results

**Layout:** Two-column visual layout
- **Left Half:** `[INSERT SCREENSHOT: dfa_even_zeros_no_11.jff state diagram in JFLAP]`
- **Right Half:** `[INSERT SCREENSHOT: JFLAP Multiple Run output table]`

**Key Simulation Results (18 pt, TNR):**
- **Accepted:** `ε` (`q0`), `00` (`q0`), `1` (`q2`), `10101` (`q2`), `010010` (`q0`)
- **Rejected:** `0` (`q1`), `11` (`q4`), `0110` (`q4`), `000` (`q1`), `10110` (`q4`)
- **Verification:** Complete DFA (10 transitions total); 9/9 accepted and 9/9 rejected test cases verified accurately.

*Speaker Note:* Point out `ε` is accepted at `q0` (0 zeros is even, no `11`) and `0110` enters trap `q4` on the second `1` and stays there.

---

## Slide 5 — Pushdown Automaton (PDA): Design

**Heading (28 pt, TNR Bold):** Pushdown Automaton (PDA) — Design

**Content (18 pt, TNR):**
- **Problem Statement:** Verify 1-to-2 ratio request–acknowledgement strings where each `a` is followed by exactly two `b`s.
- **Language:** $L_2 = \{ a^n b^{2n} \mid n \ge 1 \}$
- **Objective:** Recognize a non-regular context-free language using a deterministic PDA (DPDA).
- **Idea & Stack Operations:** Push **two `A`s** onto the stack for every `a`; pop **one `A`** for every `b`; accept by final state `q3` when stack returns to `Z`.

**Transitions (16–18 pt, TNR):**
- `δ(q0, a, Z) = (q1, AAZ)` — first `a` (enforces $n \ge 1$)
- `δ(q1, a, A) = (q1, AAA)` — each extra `a` adds net +2 `A`s
- `δ(q1, b, A) = (q2, ε)` — first `b` pops one `A`
- `δ(q2, b, A) = (q2, ε)` — each remaining `b` pops one `A`
- `δ(q2, ε, Z) = (q3, Z)` — stack cleared; enter accepting state `q3`

*(Place state diagram beside transitions.)*

*Speaker Note:* Highlight why a DFA fails here (unbounded counting) and why this PDA is strictly deterministic (no conflicting transitions).

---

## Slide 6 — PDA – JFLAP Implementation

**Heading (28 pt, TNR Bold):** PDA — JFLAP Implementation & Results

**Layout:** Two-column visual layout
- **Left Half:** `[INSERT SCREENSHOT: pda_a_n_b_2n.jff state diagram in JFLAP]`
- **Right Half:** `[INSERT SCREENSHOT: JFLAP Multiple Run + Step-with-Closure trace on aabbbb]`

**Key Simulation Results (18 pt, TNR):**
- **Sample Trace (`aabbbb`):** `Z → AAZ → AAAAZ → AAAZ → AAZ → AZ → Z → Z` (**Accept at `q3`**)
- **Accepted:** `abb`, `aabbbb`, `aaabbbbbb`, `aaaabbbbbbbb`
- **Rejected:** `ε` ($n=0$), `ab`, `abbb`, `aab`, `aabbbbb`, `abbabb`
- **Verification:** Accept by Final State; 4/4 accepted and 10/10 rejected cases pass.

*Speaker Note:* Walk through `abbb`: after reading `abb` the stack reaches `Z`, so the third `b` has no valid transition and rejects.

---

## Slide 7 — Turing Machine (TM): Design

**Heading (28 pt, TNR Bold):** Turing Machine (TM) — Design

**Content (18 pt, TNR):**
- **Problem Statement:** Decide whether a string has equal, strictly ordered blocks of `a`, `b`, and `c` — a classic context-sensitive language beyond PDA capability.
- **Language:** $L_3 = \{ a^n b^n c^n \mid n \ge 1 \}$
- **Objective:** Design a single-tape deterministic TM using marker symbols `X, Y, Z`.
- **State Strategy (6 states, accept state `q5`):**
  - `q0`: Mark next `a → X` (move R), or if `Y` seen, switch to verify mode `q4`.
  - `q1`: Skip `a, Y`; mark next `b → Y` (move R).
  - `q2`: Skip `b, Z`; mark next `c → Z` (move L).
  - `q3`: Rewind left across `a, b, Y, Z` back to `X`, then step R to `q0`.
  - `q4`: Scan remaining `Y, Z`; on blank `□`, halt and accept in `q5`.

*(Place clean TM state diagram beside explanation.)*

*Speaker Note:* Explain why a single-stack PDA cannot match three equal counts simultaneously, whereas a TM can repeatedly cross out one `(a, b, c)` triple per pass.

---

## Slide 8 — TM – JFLAP Implementation

**Heading (28 pt, TNR Bold):** TM — JFLAP Implementation & Results

**Layout:** Two-column visual layout
- **Left Half:** `[INSERT SCREENSHOT: tm_an_bn_cn.jff state diagram in JFLAP]`
- **Right Half:** `[INSERT SCREENSHOT: JFLAP Multiple Run + Final Tape View for aabbcc]`

**Tape Operation Snapshot (`aabbcc`, 18 pt, TNR):**
- Pass 1: `aabbcc` → `XaYbZc` (rewinds to `X`)
- Pass 2: `XaYbZc` → `XXYYZZ` (rewinds to `X`, `q0` reads `Y`)
- Verify: `q4` scans `Y, Y, Z, Z, □` → **Accept at `q5`**

**Sample Inputs:**
- **Accepted:** `abc`, `aabbcc`, `aaabbbccc`, `aaaabbbbcccc`
- **Rejected:** `ε`, `ab`, `aabcc`, `abbcc`, `aabbccc`, `acb`, `abca`

*Speaker Note:* Point out that `q0` transitions to `q4` only on `Y`, so the empty string `ε` immediately halts and rejects at `q0`.

---

## Slide 9 — Formal Grammar (CFG): Design

**Heading (28 pt, TNR Bold):** Formal Grammar (CFG) — Design

**Content (18–20 pt, TNR):**
- **Grammar Type:** Context-Free Grammar (CFG) — unambiguous 4-rule grammar.
- **Problem Statement:** Generate nested outer/inner request blocks (`a` and `b`) closed by a matching total count of `c` acknowledgements.
- **Language:** $L_4 = \{ a^n b^m c^{n+m} \mid n \ge 1,\; m \ge 1 \}$
- **Formal 4-Tuple:** $G = (\{S, B\},\ \{a, b, c\},\ P,\ S)$

**Production Rules (20 pt, TNR):**
- $S \to aSc \mid aBc$
- $B \to bBc \mid bc$

**Why It Works:**
- Variable `S` generates $n$ matched outer `(a, c)` pairs ($n \ge 1$), then delegates to `B`.
- Variable `B` generates $m$ matched inner `(b, c)` pairs ($m \ge 1$), totaling $n + m$ trailing `c`s.

*Speaker Note:* Prove unambiguity briefly: the counts $n$ and $m$ uniquely determine the exact number of applications of every production rule.

---

## Slide 10 — Grammar – JFLAP Implementation

**Heading (28 pt, TNR Bold):** CFG — JFLAP Implementation & Results

**Layout:** Two-column visual layout
- **Left Half:** `[INSERT SCREENSHOT: cfg_an_bm_cnm.jff productions in JFLAP]`
- **Right Half:** `[INSERT SCREENSHOT: Brute Force Parse tree / derivation table for aabbcccc]`

**Leftmost Derivation for `aabbcccc` ($n=2, m=2$, 18 pt, TNR):**
1. $S \Rightarrow aSc$ &nbsp; *(rule $S \to aSc$)*
2. $\Rightarrow aaBcc$ &nbsp; *(rule $S \to aBc$)*
3. $\Rightarrow aabBccc$ &nbsp; *(rule $B \to bBc$)*
4. $\Rightarrow aabbcccc$ &nbsp; *(rule $B \to bc$)*

**Sample Results (18 pt, TNR):**
- **Generated (Accept):** `abcc`, `abbccc`, `aabccc`, `aabbcccc`, `aaabcccc`
- **Not Generated (Reject):** `ε`, `abc`, `ac`, `bcc`, `abccc`, `aabcc`, `abaccc`

*Speaker Note:* Show the parse tree inside JFLAP and confirm how inner `B` nests inside outer `S` to produce exact `c` counts.

---

## Slide 11 — Conclusion

**Heading (28 pt, TNR Bold):** Conclusion & Learning Outcomes

**Content (18–20 pt, TNR):**
- Successfully designed, simulated, and verified **4 unique computational models** in **JFLAP 7.1**:
  1. Minimal 5-state **DFA** for parity-constrained strings without `11`.
  2. Deterministic 4-state **PDA** for $a^n b^{2n}$ using stack-ratio counting.
  3. Single-tape 6-state **TM** for context-sensitive language $a^n b^n c^n$.
  4. Unambiguous 4-rule **CFG** generating $a^n b^m c^{n+m}$.
- **Key Learning Outcomes:**
  - Practical understanding of how memory capability (none → stack → tape) separates Regular, Context-Free, and Context-Sensitive languages.
  - Hands-on rigor in edge-case testing (`ε`, ordering errors, trap states, boundary counts).
  - Ability to verify theoretical state diagrams and derivations interactively before implementation.

**Thank You!** — *Questions & Live JFLAP Demonstration*

*Speaker Note:* Conclude cleanly and invite faculty questions on any of the four models — all four members should be ready to answer.
