#!/usr/bin/env python3
"""
Unit tests for Binary String Divisibility Checker Using DFA (BCS503 Assignment 2).
Run with: python -m unittest -v test_dfa_checker.py
"""

from __future__ import annotations

import subprocess
import sys
import unittest
from pathlib import Path

from dfa_checker import BinaryDivisibilityDFA, format_trace

SCRIPT_PATH = Path(__file__).resolve().parent / "dfa_checker.py"


def reference_remainder(binary_str: str, k: int) -> int:
    """Compute value of binary_str by positional expansion (2^i) as an independent oracle."""
    total = 0
    place = 1
    for ch in reversed(binary_str):
        if ch == "1":
            total += place
        place *= 2
    return total % k


class TestDFAConstruction(unittest.TestCase):
    def test_formal_tuple_properties(self) -> None:
        for k in (1, 2, 3, 4, 5, 7, 10, 13):
            dfa = BinaryDivisibilityDFA(k)
            self.assertEqual(len(dfa.states), k)
            self.assertEqual(dfa.alphabet, ("0", "1"))
            self.assertEqual(dfa.start_state, "q0")
            self.assertEqual(dfa.accept_states, frozenset({"q0"}))
            self.assertEqual(set(dfa.transition_table.keys()), set(dfa.states))
            for state in dfa.states:
                self.assertEqual(set(dfa.transition_table[state].keys()), {"0", "1"})
                for symbol in dfa.alphabet:
                    self.assertIn(dfa.transition_table[state][symbol], dfa.states)

    def test_invalid_divisors(self) -> None:
        for bad_k in (0, -1, -5, True, False, 3.5, "3"):
            with self.assertRaises(ValueError):
                BinaryDivisibilityDFA(bad_k)  # type: ignore[arg-type]

    def test_explicit_delta_table_mod_3(self) -> None:
        dfa = BinaryDivisibilityDFA(3)
        expected = {
            "q0": {"0": "q0", "1": "q1"},
            "q1": {"0": "q2", "1": "q0"},
            "q2": {"0": "q1", "1": "q2"},
        }
        self.assertEqual(dfa.transition_table, expected)

    def test_explicit_delta_table_mod_5(self) -> None:
        dfa = BinaryDivisibilityDFA(5)
        expected = {
            "q0": {"0": "q0", "1": "q1"},
            "q1": {"0": "q2", "1": "q3"},
            "q2": {"0": "q4", "1": "q0"},
            "q3": {"0": "q1", "1": "q2"},
            "q4": {"0": "q3", "1": "q4"},
        }
        self.assertEqual(dfa.transition_table, expected)


class TestDFASimulation(unittest.TestCase):
    def test_known_examples_mod_3(self) -> None:
        dfa = BinaryDivisibilityDFA(3)
        accepted = ["0", "000", "11", "110", "1001", "1100", "1111", "00110"]
        rejected = ["1", "10", "100", "101", "111", "1000", "1010", "1011"]
        for s in accepted:
            self.assertTrue(dfa.is_divisible(s), f"Expected {s} to be divisible by 3")
        for s in rejected:
            self.assertFalse(dfa.is_divisible(s), f"Expected {s} not to be divisible by 3")

    def test_exhaustive_lengths_1_to_8(self) -> None:
        for k in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10):
            dfa = BinaryDivisibilityDFA(k)
            for length in range(1, 9):
                for val in range(1 << length):
                    bits = format(val, f"0{length}b")
                    res = dfa.run(bits)
                    expected_rem = reference_remainder(bits, k)
                    self.assertEqual(res.remainder, expected_rem, f"k={k}, bits={bits}")
                    self.assertEqual(res.final_state, f"q{expected_rem}")
                    self.assertEqual(res.accepted, expected_rem == 0)

    def test_leading_zeros(self) -> None:
        dfa = BinaryDivisibilityDFA(7)
        self.assertEqual(dfa.run("0000111").remainder, 0)
        self.assertTrue(dfa.is_divisible("0000111"))
        self.assertEqual(dfa.run("001010").remainder, 3)
        self.assertFalse(dfa.is_divisible("001010"))

    def test_empty_string_modes(self) -> None:
        dfa = BinaryDivisibilityDFA(3)
        default_res = dfa.run("")
        self.assertFalse(default_res.accepted)
        self.assertEqual(default_res.final_state, "q0")
        self.assertEqual(len(default_res.steps), 0)

        math_res = dfa.run("", allow_empty=True)
        self.assertTrue(math_res.accepted)
        self.assertEqual(math_res.final_state, "q0")

    def test_invalid_inputs(self) -> None:
        dfa = BinaryDivisibilityDFA(3)
        for bad in ("2", "102", "abc", "10 01", "-101", "0b110", "+11"):
            with self.assertRaises(ValueError):
                dfa.run(bad)

    def test_trace_invariants(self) -> None:
        dfa = BinaryDivisibilityDFA(5)
        bits = "110010"  # decimal 50 -> divisible by 5
        res = dfa.run(bits)
        self.assertTrue(res.accepted)
        self.assertEqual(len(res.steps), len(bits))
        self.assertEqual(res.steps[0].current_state, "q0")
        for idx, step in enumerate(res.steps):
            self.assertEqual(step.step_index, idx + 1)
            self.assertEqual(step.symbol, bits[idx])
            self.assertEqual(step.remaining_input, bits[idx + 1 :])
            if idx > 0:
                self.assertEqual(step.current_state, res.steps[idx - 1].next_state)
        self.assertEqual(res.steps[-1].next_state, res.final_state)
        rendered = format_trace(res)
        self.assertIn("ACCEPTED", rendered)
        self.assertIn("delta(q0, '1')", rendered)

    def test_very_long_binary_string(self) -> None:
        # 2^1000 - 1 is divisible by 3 because 1000 is even -> (2^2)^500 - 1 = 4^500 - 1 = 0 (mod 3)
        all_ones_1000 = "1" * 1000
        dfa3 = BinaryDivisibilityDFA(3)
        res3 = dfa3.run(all_ones_1000)
        self.assertTrue(res3.accepted)
        self.assertEqual(len(res3.steps), 1000)

        # 2^1001 - 1 == 2 - 1 == 1 (mod 3)
        res3_odd = dfa3.run("1" * 1001)
        self.assertFalse(res3_odd.accepted)
        self.assertEqual(res3_odd.remainder, 1)

        # 2^1000 - 1 is divisible by 5 because 4 | 1000
        dfa5 = BinaryDivisibilityDFA(5)
        self.assertTrue(dfa5.is_divisible(all_ones_1000))


class TestCLI(unittest.TestCase):
    def run_cli(self, *args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, str(SCRIPT_PATH), *args],
            capture_output=True,
            text=True,
            check=False,
        )

    def test_cli_accept_and_exit_code(self) -> None:
        proc = self.run_cli("-k", "3", "-i", "1100")
        self.assertEqual(proc.returncode, 0)
        self.assertIn("ACCEPTED", proc.stdout)
        self.assertIn("q0", proc.stdout)

    def test_cli_reject_and_exit_code(self) -> None:
        proc = self.run_cli("-k", "3", "-i", "1101")
        self.assertEqual(proc.returncode, 1)
        self.assertIn("REJECTED", proc.stdout)
        self.assertIn("Remainder mod 3 = 1", proc.stdout)

    def test_cli_table_flag(self) -> None:
        proc = self.run_cli("-k", "4", "--table")
        self.assertEqual(proc.returncode, 0)
        self.assertIn("Formal 5-Tuple for M_4", proc.stdout)
        self.assertIn("Transition Table (delta) for Divisibility by 4", proc.stdout)

    def test_cli_batch_mode(self) -> None:
        proc = self.run_cli("-k", "5", "--batch", "0", "101", "1010", "1011")
        self.assertEqual(proc.returncode, 0)
        self.assertIn("ACCEPT", proc.stdout)
        self.assertIn("REJECT", proc.stdout)

    def test_cli_invalid_input_returns_2(self) -> None:
        proc = self.run_cli("-k", "3", "-i", "102")
        self.assertEqual(proc.returncode, 2)
        self.assertIn("Invalid character", proc.stderr)


if __name__ == "__main__":
    unittest.main(verbosity=2)
