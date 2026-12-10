"""Lecture 3. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH)"""
import random


def majority(A):
    candidate, c = None, 0
    for x in A:
        if c == 0:
            candidate, c = x, 1
        elif x == candidate:
            c += 1
        else:
            c -= 1
    return candidate if 2 * A.count(candidate) > len(A) else None


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        A = [rng.choice("AABC") for _ in range(n)]
        assert majority(A) == next((x for x in A if 2 * A.count(x) > n), None)
    print("majority: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
