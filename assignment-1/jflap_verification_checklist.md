# JFLAP 7.1 Verification & Screenshot Checklist (Assignment 1)

**Group 3 — V Sem CSE 'C' (2026–27)**  
**Course:** BCS503 – Theory of Computation  
**Members:** `1BI24CS152` Prajwal M K · `1BI24CS153` Prakhar Kashyap · `1BI24CS157` Preran S · `1BI24CS158` Priya H

Use this checklist before finalizing your PPT slides and printing the hard copy (2 slides per page).

---

## Pre-Flight Setup

- [ ] Launch **JFLAP 7.1** (verify Java JRE is installed; run `java -jar JFLAP7.1.jar`).
- [ ] Confirm all four `.jff` files are in `assignment-1/`:
  - [ ] `dfa_even_zeros_no_11.jff`
  - [ ] `pda_a_n_b_2n.jff`
  - [ ] `tm_an_bn_cn.jff`
  - [ ] `cfg_an_bm_cnm.jff`
- [ ] Zoom/adjust state positions slightly if labels overlap on your screen before taking screenshots.
- [ ] Use crisp, light-background screenshots (`Snipping Tool` / `Win+Shift+S`) so they print cleanly on paper at **2 slides per page**.

---

## Model 1: DFA (`dfa_even_zeros_no_11.jff`)

- [ ] Open `dfa_even_zeros_no_11.jff` via **File → Open**.
- [ ] Verify 5 states: `q0` (initial + double-circle final), `q1`, `q2` (double-circle final), `q3`, `q4` (trap state).
- [ ] Verify every state has **exactly 2 outgoing transitions** (`0` and `1`) — total 10 transitions (complete DFA).
- [ ] Run **Input → Multiple Run**, enter all accepted and rejected strings from [test_cases.md](test_cases.md) (leave one row blank for `ε`).
- [ ] Click **Run Inputs** — confirm **9 Accept** and **9 Reject**, all matching `test_cases.md`.
- [ ] (Optional bonus check) Run **Test → Compare Equivalence** or inspect **Convert → Minimize DFA** to verify all 5 states are already minimal!
- [ ] **Screenshot A (Slide 3/4):** Clean state diagram of the DFA (with readable state labels and transition arrows).
- [ ] **Screenshot B (Slide 4):** Multiple Run results table showing both Accept and Reject rows clearly.

---

## Model 2: PDA (`pda_a_n_b_2n.jff`)

- [ ] Open `pda_a_n_b_2n.jff` via **File → Open**.
- [ ] Verify 4 states: `q0` (initial), `q1`, `q2`, `q3` (double-circle final).
- [ ] Verify transition labels match:
  - `q0 → q1`: `a, Z; AAZ`
  - `q1 → q1`: `a, A; AAA`
  - `q1 → q2`: `b, A; λ`
  - `q2 → q2`: `b, A; λ`
  - `q2 → q3`: `λ, Z; Z`
- [ ] Confirm JFLAP uses **Accept by Final State** (default when running **Input → Step with Closure** or **Multiple Run**; select **Single Character** if prompted).
- [ ] Run **Input → Multiple Run** with all 4 accepted and 10 rejected strings from `test_cases.md`.
- [ ] Confirm every accepted string finishes with green **Accept** and every rejected string shows red **Reject**.
- [ ] Run **Input → Step with Closure** on `aabbbb` to visually confirm stack progression (`Z → AAZ → AAAAZ → AAAZ → AAZ → AZ → Z → Z`).
- [ ] **Screenshot A (Slide 5/6):** Clean PDA state diagram.
- [ ] **Screenshot B (Slide 6):** Multiple Run results table + optional Step-with-Closure snapshot for `aabbbb`.

---

## Model 3: Turing Machine (`tm_an_bn_cn.jff`)

- [ ] Open `tm_an_bn_cn.jff` via **File → Open**.
- [ ] Verify 6 states: `q0` (initial), `q1`, `q2`, `q3`, `q4`, `q5` (double-circle final).
- [ ] Verify transition from `q4 → q5` shows `□; □, R` (blank read, blank write, move Right).
- [ ] Confirm JFLAP **Preferences → Turing Machine** accepts by **Final State** (default).
- [ ] Run **Input → Multiple Run** with all 4 accepted (`abc`, `aabbcc`, `aaabbbccc`, `aaaabbbbcccc`) and 10 rejected strings from `test_cases.md`.
- [ ] Click **Run Inputs** — confirm exact match (4 Accept, 10 Reject).
- [ ] Run **Input → Step** on `aabbcc` and step to completion to capture the final marked tape `XXYYZZ□` in state `q5`.
- [ ] **Screenshot A (Slide 7/8):** Clean TM state diagram.
- [ ] **Screenshot B (Slide 8):** Multiple Run results + Step view showing marked tape `XXYYZZ□` at `q5`.

---

## Model 4: Context-Free Grammar (`cfg_an_bm_cnm.jff`)

- [ ] Open `cfg_an_bm_cnm.jff` via **File → Open**.
- [ ] Verify all 4 productions appear cleanly:
  - `S → aSc`
  - `S → aBc`
  - `B → bBc`
  - `B → bc`
- [ ] Run **Input → Brute Force Parse** (or **Multiple Brute Force Parse**).
- [ ] Test accepted strings: `abcc`, `abbccc`, `aabccc`, `aabbcccc`.
- [ ] Switch Brute Force Parse output view to **Derivation Table** and **Parse Tree** for `aabbcccc` to capture a clean visual derivation!
- [ ] Test rejected strings: `abc`, `ac`, `bcc`, `abccc`, `aabcc`, `abaccc` (wait briefly or press Stop/check `Reject` in Brute Force Parse — note JFLAP stops automatically when all derivations exceed target length!).
- [ ] **Screenshot A (Slide 9/10):** Grammar production list inside JFLAP.
- [ ] **Screenshot B (Slide 10):** Brute Force Parse tree / derivation table for `aabbcccc` + Multiple Brute Force Parse summary.

---

## PPT Formatting & Print Check

- [ ] Exactly **11 slides** matching the prescribed BCS503 structure.
- [ ] Font family: **Times New Roman (TNR)** on every slide.
- [ ] Font sizes: **Title 28–32 pt**, **Headings 24 pt**, **Content 18–20 pt**.
- [ ] No slide overcrowded with tiny text — screenshots are zoomed and readable in print.
- [ ] Print setting: **Handouts → 2 slides per page** (produces **6 sheets** for 11 slides; staple neatly).
- [ ] Every Group 3 member has practiced explaining **ALL FOUR models** (faculty may ask any member to explain any model!).

---

## Quick Viva Prep (For All 4 Members)

1. **DFA:** Why is `q4` needed, and why is this DFA minimal? *(5 pairwise distinguishable states; `q0,q2` accept vs `q1,q3,q4` reject, etc.)*
2. **PDA:** Why can't a DFA recognize $a^n b^{2n}$? *(Requires unbounded counting — Pumping Lemma for regular languages.)* Why is our PDA deterministic (DPDA)? *(At every state, input/stack pairs are disjoint.)*
3. **TM:** Why can't a PDA recognize $a^n b^n c^n$? *(It is context-sensitive, not context-free; a single stack can compare at most two counts.)* Why does `q0` jump to `q4` only on `Y`? *(Guarantees $n \ge 1$ and transitions smoothly once all `a`s are marked.)*
4. **CFG:** Is $S \to aSc \mid aBc,\; B \to bBc \mid bc$ unambiguous? *(Yes — for any $a^n b^m c^{n+m}$, the number of times each rule fires is uniquely fixed by $n$ and $m$.)*
