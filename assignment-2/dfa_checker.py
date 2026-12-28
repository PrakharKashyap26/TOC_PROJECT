#!/usr/bin/env python3
"""
Binary String Divisibility Checker Using Deterministic Finite Automaton (DFA)
Course  : BCS503 - Theory of Computation (Assignment 2)
College : Bangalore Institute of Technology, Dept. of CSE (V Sem CSE 'C', 2026-27)
Team    : 1BI24CS152 (Prajwal M K) & 1BI24CS153 (Prakhar Kashyap)

Formal Definition:
    For any integer divisor k >= 1, construct the DFA M_k = (Q, Sigma, delta, q0, F):
        Q     = {q0, q1, ..., q_{k-1}}        (state q_r encodes remainder r mod k)
        Sigma = {'0', '1'}                    (binary input alphabet)
        delta : Q x Sigma -> Q                delta(q_r, b) = q_{(2*r + b) mod k}
        q0    = 'q0'                          (initial state, remainder 0)
        F     = {'q0'}                        (accepting state set, divisible by k)

Note:
    No binary-to-integer conversion or modulo-on-parsed-integer shortcut is used.
    Every input string is strictly decided by stepping symbol-by-symbol through
    the explicit transition table delta.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from typing import Dict, List, Sequence, Tuple


@dataclass(frozen=True)
class TransitionStep:
    """Single step executed by the DFA transition function delta."""

    step_index: int
    current_state: str
    symbol: str
    next_state: str
    remaining_input: str

    @property
    def rule(self) -> str:
        return f"delta({self.current_state}, '{self.symbol}') = {self.next_state}"


@dataclass(frozen=True)
class DFATraceResult:
    """Complete execution outcome and step-by-step trace for one input string."""

    divisor: int
    input_string: str
    accepted: bool
    start_state: str
    final_state: str
    remainder: int
    steps: Tuple[TransitionStep, ...]
    allow_empty: bool


class BinaryDivisibilityDFA:
    """Explicit 5-tuple Deterministic Finite Automaton M_k = (Q, Sigma, delta, q0, F)."""

    def __init__(self, divisor: int) -> None:
        if isinstance(divisor, bool) or not isinstance(divisor, int) or divisor < 1:
            raise ValueError(f"Divisor k must be a positive integer (>= 1), got {divisor!r}.")

        self.divisor: int = divisor
        self.states: Tuple[str, ...] = tuple(f"q{r}" for r in range(divisor))
        self.alphabet: Tuple[str, ...] = ("0", "1")
        self.start_state: str = "q0"
        self.accept_states: frozenset[str] = frozenset({"q0"})
        self.state_remainder: Dict[str, int] = {f"q{r}": r for r in range(divisor)}
        self.transition_table: Dict[str, Dict[str, str]] = self._build_transition_table()

    def _build_transition_table(self) -> Dict[str, Dict[str, str]]:
        """Explicitly construct delta(q_r, b) = q_{(2*r + b) mod k} for all q_r in Q, b in Sigma."""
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
        if state not in self.transition_table:
            raise ValueError(f"Unknown state: {state!r}")
        if symbol not in self.alphabet:
            raise ValueError(f"Symbol {symbol!r} is not in alphabet Sigma = {self.alphabet}")
        return self.transition_table[state][symbol]

    def validate_input(self, binary_str: str) -> None:
        """Ensure every character in binary_str belongs to Sigma = {'0', '1'}."""
        if not isinstance(binary_str, str):
            raise TypeError("Input must be a string of '0' and '1' characters.")
        for idx, ch in enumerate(binary_str):
            if ch not in self.alphabet:
                raise ValueError(
                    f"Invalid character {ch!r} at index {idx}. Only '0' and '1' are allowed."
                )

    def run(self, binary_str: str, allow_empty: bool = False) -> DFATraceResult:
        """Simulate the DFA symbol-by-symbol using the explicit transition table delta."""
        self.validate_input(binary_str)

        current_state = self.start_state
        steps: List[TransitionStep] = []

        for idx, symbol in enumerate(binary_str):
            next_state = self.delta(current_state, symbol)
            steps.append(
                TransitionStep(
                    step_index=idx + 1,
                    current_state=current_state,
                    symbol=symbol,
                    next_state=next_state,
                    remaining_input=binary_str[idx + 1 :],
                )
            )
            current_state = next_state

        is_in_accept_state = current_state in self.accept_states
        accepted = is_in_accept_state if (binary_str != "" or allow_empty) else False

        return DFATraceResult(
            divisor=self.divisor,
            input_string=binary_str,
            accepted=accepted,
            start_state=self.start_state,
            final_state=current_state,
            remainder=self.state_remainder[current_state],
            steps=tuple(steps),
            allow_empty=allow_empty,
        )

    def is_divisible(self, binary_str: str, allow_empty: bool = False) -> bool:
        """Convenience wrapper returning only the boolean acceptance decision."""
        return self.run(binary_str, allow_empty=allow_empty).accepted

    def format_formal_definition(self) -> str:
        """Render the formal 5-tuple M_k = (Q, Sigma, delta, q0, F)."""
        q_set = "{" + ", ".join(self.states) + "}"
        sigma_set = "{" + ", ".join(self.alphabet) + "}"
        f_set = "{" + ", ".join(sorted(self.accept_states)) + "}"
        return "\n".join(
            [
                f"Formal 5-Tuple for M_{self.divisor} = (Q, Sigma, delta, q0, F):",
                f"  Q     = {q_set}  (|Q| = {len(self.states)})",
                f"  Sigma = {sigma_set}",
                f"  delta = delta(q_r, b) = q_((2*r + b) mod {self.divisor})",
                f"  q0    = {self.start_state}",
                f"  F     = {f_set}",
            ]
        )

    def format_transition_table(self) -> str:
        """Render the explicit state transition table as aligned ASCII text."""
        col_w = max(8, len(f"q{self.divisor - 1}") + 4)
        header = f"{'State':<{col_w}} | {'on 0':<{col_w}} | {'on 1':<{col_w}} | Role"
        sep = "-" * len(header)
        lines = [f"Transition Table (delta) for Divisibility by {self.divisor}:", sep, header, sep]
        for state in self.states:
            marker = ""
            if state == self.start_state and state in self.accept_states:
                marker = "-> * (Start & Accept)"
            elif state == self.start_state:
                marker = "-> (Start)"
            elif state in self.accept_states:
                marker = "* (Accept)"
            else:
                marker = f"Remainder {self.state_remainder[state]}"
            t0 = self.transition_table[state]["0"]
            t1 = self.transition_table[state]["1"]
            lines.append(f"{state:<{col_w}} | {t0:<{col_w}} | {t1:<{col_w}} | {marker}")
        lines.append(sep)
        return "\n".join(lines)


def format_trace(result: DFATraceResult) -> str:
    """Format a DFATraceResult with step-by-step transitions and verdict."""
    display_input = result.input_string if result.input_string else "<epsilon>"
    verdict = "ACCEPTED (Divisible)" if result.accepted else "REJECTED (Not Divisible)"
    if result.input_string == "" and not result.allow_empty:
        verdict = "REJECTED (Empty string rejected; use --allow-empty for pure delta*(q0, eps)=q0)"

    lines = [
        "=" * 72,
        f"Input String : {display_input}   (Divisor k = {result.divisor})",
        f"Start State  : {result.start_state}",
        "-" * 72,
    ]

    if result.steps:
        lines.append(f"{'Step':<6} {'Current':<9} {'Read':<6} {'Next':<9} {'Remaining':<18} Transition")
        lines.append("-" * 72)
        for step in result.steps:
            rem = step.remaining_input if step.remaining_input else "<end>"
            if len(rem) > 16:
                rem = rem[:13] + "..."
            lines.append(
                f"{step.step_index:<6} {step.current_state:<9} {step.symbol:<6} "
                f"{step.next_state:<9} {rem:<18} {step.rule}"
            )
    else:
        lines.append(f"No symbols read. Extended transition: delta*({result.start_state}, eps) = {result.final_state}")

    lines.extend(
        [
            "-" * 72,
            f"Final State  : {result.final_state}  (Remainder mod {result.divisor} = {result.remainder})",
            f"Result       : {verdict}",
            "=" * 72,
        ]
    )
    return "\n".join(lines)


def run_interactive() -> int:
    """Menu-driven interactive CLI mode."""
    print("Binary String Divisibility Checker Using DFA (BCS503 - Assignment 2)")
    print("Team: 1BI24CS152 (Prajwal M K) & 1BI24CS153 (Prakhar Kashyap)")
    print("-" * 72)

    divisor = 3
    dfa = BinaryDivisibilityDFA(divisor)

    while True:
        print(f"\nCurrent divisor k = {divisor}")
        print("  1. Check a binary string with step-by-step trace")
        print("  2. Change divisor k")
        print("  3. Display formal 5-tuple & transition table")
        print("  4. Run batch check on multiple strings")
        print("  5. Exit")
        choice = input("Select an option (1-5): ").strip()

        if choice == "1":
            raw = input("Enter binary string (0s and 1s): ").strip()
            try:
                result = dfa.run(raw)
                print()
                print(format_trace(result))
            except ValueError as exc:
                print(f"[Error] {exc}")
        elif choice == "2":
            raw_k = input("Enter new positive integer divisor k (>= 1): ").strip()
            try:
                new_k = int(raw_k)
                dfa = BinaryDivisibilityDFA(new_k)
                divisor = new_k
                print(f"Constructed DFA M_{divisor} with {len(dfa.states)} states.")
            except ValueError as exc:
                print(f"[Error] {exc}")
        elif choice == "3":
            print()
            print(dfa.format_formal_definition())
            print()
            print(dfa.format_transition_table())
        elif choice == "4":
            raw_list = input("Enter space-separated binary strings: ").strip()
            if not raw_list:
                print("[Info] No strings provided.")
                continue
            print(f"\n{'Input':<18} {'Final State':<13} {'Rem':<6} Verdict")
            print("-" * 54)
            for item in raw_list.split():
                try:
                    res = dfa.run(item)
                    status = "ACCEPT" if res.accepted else "REJECT"
                    print(f"{item:<18} {res.final_state:<13} {res.remainder:<6} {status}")
                except ValueError as exc:
                    print(f"{item:<18} {'-':<13} {'-':<6} ERROR ({exc})")
        elif choice == "5":
            print("Exiting. Goodbye.")
            return 0
        else:
            print("[Error] Invalid option. Please enter a number from 1 to 5.")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Check binary string divisibility by k using an explicit DFA M_k = (Q, Sigma, delta, q0, F)."
    )
    parser.add_argument("-k", "--divisor", type=int, default=3, help="Positive integer divisor k >= 1 (default: 3).")
    parser.add_argument("-i", "--input", dest="binary_input", type=str, help="Single binary string to trace.")
    parser.add_argument(
        "-b", "--batch", nargs="+", metavar="BIN", help="Evaluate multiple binary strings in summary table form."
    )
    parser.add_argument("-t", "--table", action="store_true", help="Print the formal 5-tuple and transition table.")
    parser.add_argument(
        "--allow-empty",
        action="store_true",
        help="Accept empty string epsilon since delta*(q0, eps) = q0 in F.",
    )
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    raw_args = list(sys.argv[1:] if argv is None else argv)

    if not raw_args:
        return run_interactive()

    args = parser.parse_args(raw_args)

    try:
        dfa = BinaryDivisibilityDFA(args.divisor)
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2

    if args.table:
        print(dfa.format_formal_definition())
        print()
        print(dfa.format_transition_table())
        if args.binary_input is not None or args.batch:
            print()

    if args.binary_input is not None:
        try:
            result = dfa.run(args.binary_input, allow_empty=args.allow_empty)
        except ValueError as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 2
        print(format_trace(result))
        return 0 if result.accepted else 1

    if args.batch:
        print(f"Batch Results for Divisor k = {dfa.divisor}:")
        print(f"{'Input':<20} {'Final State':<13} {'Rem':<6} Verdict")
        print("-" * 56)
        had_error = False
        for item in args.batch:
            try:
                res = dfa.run(item, allow_empty=args.allow_empty)
                disp = item if item else "<epsilon>"
                status = "ACCEPT" if res.accepted else "REJECT"
                print(f"{disp:<20} {res.final_state:<13} {res.remainder:<6} {status}")
            except ValueError as exc:
                had_error = True
                print(f"{item:<20} {'-':<13} {'-':<6} ERROR ({exc})")
        return 2 if had_error else 0

    if not args.table:
        print(dfa.format_formal_definition())
        print()
        print(dfa.format_transition_table())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
