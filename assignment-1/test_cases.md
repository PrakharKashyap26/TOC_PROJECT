# BCS503 – Assignment 1: Test Cases (Group 3)

**Course:** BCS503 – Theory of Computation  
**Section:** V Sem CSE 'C' (2026–27 Odd Sem, 2024 Batch), Bangalore Institute of Technology  
**Group 3 Members:**
- `1BI24CS152` – PRAJWAL M K
- `1BI24CS153` – PRAKHAR KASHYAP
- `1BI24CS157` – PRERAN S
- `1BI24CS158` – PRIYA H

> All four models were selected to avoid any overlap with other CSE 'C' groups and standard divisibility/email/URL/password/identifier/interpreter topics.

---

## 1. DFA — `dfa_even_zeros_no_11.jff`

**Language:** $L_1 = \{ w \in \{0, 1\}^* \mid w \text{ contains an even number of } 0\text{s and does not contain } 11 \}$  
**Alphabet:** $\Sigma = \{0, 1\}$ | **Start State:** `q0` | **Accepting States:** `{q0, q2}` | **Trap State:** `q4`

### Accepted Strings

| # | Input | # of 0s | Contains `11`? | State Path | Final State | Verdict |
|---|-------|---------|----------------|------------|-------------|---------|
| 1 | `ε` (empty) | 0 (even) | No | `q0` | `q0` | **Accept** |
| 2 | `00` | 2 (even) | No | `q0 → q1 → q0` | `q0` | **Accept** |
| 3 | `1` | 0 (even) | No | `q0 → q2` | `q2` | **Accept** |
| 4 | `100` | 2 (even) | No | `q0 → q2 → q1 → q0` | `q0` | **Accept** |
| 5 | `010` | 2 (even) | No | `q0 → q1 → q3 → q0` | `q0` | **Accept** |
| 6 | `1010` | 2 (even) | No | `q0 → q2 → q1 → q3 → q0` | `q0` | **Accept** |
| 7 | `10101` | 2 (even) | No | `q0 → q2 → q1 → q3 → q0 → q2` | `q2` | **Accept** |
| 8 | `0000` | 4 (even) | No | `q0 → q1 → q0 → q1 → q0` | `q0` | **Accept** |
| 9 | `010010` | 4 (even) | No | `q0 → q1 → q3 → q0 → q1 → q3 → q0` | `q0` | **Accept** |

### Rejected Strings

| # | Input | # of 0s | Contains `11`? | State Path | Final State | Verdict |
|---|-------|---------|----------------|------------|-------------|---------|
| 1 | `0` | 1 (odd) | No | `q0 → q1` | `q1` | **Reject** |
| 2 | `01` | 1 (odd) | No | `q0 → q1 → q3` | `q3` | **Reject** |
| 3 | `10` | 1 (odd) | No | `q0 → q2 → q1` | `q1` | **Reject** |
| 4 | `11` | 0 (even) | Yes | `q0 → q2 → q4` | `q4` | **Reject** |
| 5 | `0110` | 2 (even) | Yes | `q0 → q1 → q3 → q4 → q4` | `q4` | **Reject** |
| 6 | `1100` | 2 (even) | Yes | `q0 → q2 → q4 → q4 → q4` | `q4` | **Reject** |
| 7 | `0011` | 2 (even) | Yes | `q0 → q1 → q0 → q2 → q4` | `q4` | **Reject** |
| 8 | `10110` | 2 (even) | Yes | `q0 → q2 → q1 → q3 → q4 → q4` | `q4` | **Reject** |
| 9 | `000` | 3 (odd) | No | `q0 → q1 → q0 → q1` | `q1` | **Reject** |

---

## 2. PDA (DPDA) — `pda_a_n_b_2n.jff`

**Language:** $L_2 = \{ a^n b^{2n} \mid n \ge 1 \}$  
**Input Alphabet:** $\Sigma = \{a, b\}$ | **Stack Alphabet:** $\Gamma = \{A, Z\}$ | **Initial Stack:** `Z` | **Acceptance:** By Final State (`{q3}`)

### Accepted Strings

| # | Input | $n$ | Final Stack | Transition Summary | Verdict |
|---|-------|-----|-------------|--------------------|---------|
| 1 | `abb` | 1 | `Z` | Push `AAZ`, pop 2 `A`s, ε-transition to `q3` | **Accept** |
| 2 | `aabbbb` | 2 | `Z` | Push 4 `A`s over `Z`, pop 4 `A`s, ε-transition to `q3` | **Accept** |
| 3 | `aaabbbbbb` | 3 | `Z` | Push 6 `A`s over `Z`, pop 6 `A`s, ε-transition to `q3` | **Accept** |
| 4 | `aaaabbbbbbbb` | 4 | `Z` | Push 8 `A`s over `Z`, pop 8 `A`s, ε-transition to `q3` | **Accept** |

### Rejected Strings

| # | Input | Reason for Rejection | Verdict |
|---|-------|----------------------|---------|
| 1 | `ε` (empty) | $n = 0 < 1$; no transition from `q0` without reading `a` | **Reject** |
| 2 | `a` | Stuck in `q1` with `AAZ` on stack | **Reject** |
| 3 | `ab` | Only 1 `b` for 1 `a`; ends in `q2` with `AZ` on stack (not final) | **Reject** |
| 4 | `abbb` | 3 `b`s for 1 `a`; stack hits `Z` with unread `b` (no transition) | **Reject** |
| 5 | `aab` | Only 1 `b` for 2 `a`s; ends in `q2` with `AAAZ` on stack | **Reject** |
| 6 | `aabbb` | 3 `b`s for 2 `a`s; ends in `q2` with `AZ` on stack | **Reject** |
| 7 | `aabbbbb` | 5 `b`s for 2 `a`s; stack hits `Z` with unread `b` | **Reject** |
| 8 | `bb` | Starts with `b`; no transition from `q0` on `b` | **Reject** |
| 9 | `baba` | Wrong ordering; no transition from `q0` on `b` | **Reject** |
| 10 | `abbabb` | Out-of-order `a` after `b`; no transition from `q2`/`q3` on `a` | **Reject** |

---

## 3. Turing Machine (Single-Tape) — `tm_an_bn_cn.jff`

**Language:** $L_3 = \{ a^n b^n c^n \mid n \ge 1 \}$  
**Input Alphabet:** $\Sigma = \{a, b, c\}$ | **Tape Alphabet:** $\Gamma = \{a, b, c, X, Y, Z, \square\}$ | **Accepting State:** `q5`

### Accepted Strings

| # | Input | $n$ | Final Tape Contents | Head Stops At | Verdict |
|---|-------|-----|---------------------|---------------|---------|
| 1 | `abc` | 1 | `XYZ□` | `q5` (after `Z`) | **Accept** |
| 2 | `aabbcc` | 2 | `XXYYZZ□` | `q5` (after `ZZ`) | **Accept** |
| 3 | `aaabbbccc` | 3 | `XXXYYYZZZ□` | `q5` (after `ZZZ`) | **Accept** |
| 4 | `aaaabbbbcccc` | 4 | `XXXXYYYYZZZZ□` | `q5` (after `ZZZZ`) | **Accept** |

### Rejected Strings

| # | Input | Reason for Rejection | Halts In | Verdict |
|---|-------|----------------------|----------|---------|
| 1 | `ε` (empty) | $n = 0 < 1$; no transition from `q0` on blank `□` | `q0` | **Reject** |
| 2 | `ab` | Missing `c`; `q2` hits `□` looking for `c` | `q2` | **Reject** |
| 3 | `aabb` | Missing `c`s; `q2` hits `□` | `q2` | **Reject** |
| 4 | `aabcc` | Fewer `b`s than `a`s; `q1` skips `Y` and hits `Z` | `q1` | **Reject** |
| 5 | `abbcc` | Extra `b`; `q4` encounters unmarked `b` | `q4` | **Reject** |
| 6 | `aabbccc` | Extra `c`; `q4` encounters unmarked `c` | `q4` | **Reject** |
| 7 | `aabbc` | Fewer `c`s; `q2` hits `□` on second pass | `q2` | **Reject** |
| 8 | `acb` | Wrong order; `q1` encounters `c` before `b` | `q1` | **Reject** |
| 9 | `abca` | Trailing `a`; `q4` encounters unmarked `a` | `q4` | **Reject** |
| 10 | `bc` | Starts with `b`; no transition from `q0` on `b` | `q0` | **Reject** |

---

## 4. Context-Free Grammar (CFG) — `cfg_an_bm_cnm.jff`

**Language:** $L_4 = \{ a^n b^m c^{n+m} \mid n \ge 1,\; m \ge 1 \}$  
**Variables:** $V = \{S, B\}$ | **Terminals:** $T = \{a, b, c\}$ | **Start Symbol:** $S$

**Production Rules:**
1. $S \to aSc$
2. $S \to aBc$
3. $B \to bBc$
4. $B \to bc$

### Accepted (Derivable) Strings

| # | String | $(n, m)$ | Leftmost Derivation | Verdict |
|---|--------|----------|---------------------|---------|
| 1 | `abcc` | $(1, 1)$ | $S \Rightarrow aBc \Rightarrow abcc$ | **Accept** |
| 2 | `abbccc` | $(1, 2)$ | $S \Rightarrow aBc \Rightarrow abBcc \Rightarrow abbccc$ | **Accept** |
| 3 | `aabccc` | $(2, 1)$ | $S \Rightarrow aSc \Rightarrow aaBcc \Rightarrow aabccc$ | **Accept** |
| 4 | `aabbcccc` | $(2, 2)$ | $S \Rightarrow aSc \Rightarrow aaBcc \Rightarrow aabBccc \Rightarrow aabbcccc$ | **Accept** |
| 5 | `aaabcccc` | $(3, 1)$ | $S \Rightarrow aSc \Rightarrow aaScc \Rightarrow aaaBccc \Rightarrow aaabcccc$ | **Accept** |
| 6 | `abbbcccc` | $(1, 3)$ | $S \Rightarrow aBc \Rightarrow abBcc \Rightarrow abbBccc \Rightarrow abbbcccc$ | **Accept** |

### Rejected (Non-Derivable) Strings

| # | String | Why Not in $L_4$ | Verdict |
|---|--------|------------------|---------|
| 1 | `ε` (empty) | $n, m \ge 1$; minimum generated length is 4 (`abcc`) | **Reject** |
| 2 | `abc` | Count of `c`s is $1 \ne 1 + 1$ | **Reject** |
| 3 | `ac` | Missing `b` ($m = 0 < 1$) | **Reject** |
| 4 | `bcc` | Missing `a` ($n = 0 < 1$) | **Reject** |
| 5 | `abccc` | Count of `c`s is $3 \ne 1 + 1$ | **Reject** |
| 6 | `aabcc` | Count of `c`s is $2 \ne 2 + 1$ | **Reject** |
| 7 | `abbcc` | Count of `c`s is $2 \ne 1 + 2$ | **Reject** |
| 8 | `abaccc` | Ordering violation (`a` appears after `b`) | **Reject** |
| 9 | `cbabcc` | Starts with `c` (every derivation starts with `a`) | **Reject** |
