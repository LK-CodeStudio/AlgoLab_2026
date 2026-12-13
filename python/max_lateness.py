"""Lecture 9. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/max_lateness.py  (checked against an oracle; testing is not proving)."""
import itertools, random


def max_lateness(order):  # order: list of (duration, deadline)
    finish = worst = 0
    for t, d in order:
        finish += t
        worst = max(worst, finish - d)
    return worst


def earliest_deadline_first(jobs):
    return max_lateness(sorted(jobs, key=lambda x: x[1]))


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        T = [(rng.randint(1, 5), rng.randint(1, 15)) for _ in range(min(n, 6))]
        assert earliest_deadline_first(T) == min(map(max_lateness, itertools.permutations(T)))
    print("max_lateness: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
