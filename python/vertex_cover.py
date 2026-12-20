"""Lecture 21. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/vertex_cover.py  (checked against an oracle; testing is not proving)."""
import itertools, random


def matching_cover(edges):
    C, M = set(), []
    for u, v in edges:
        if u not in C and v not in C:
            C |= {u, v}
            M.append((u, v))
    return C, M


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        E = [(u, v) for u, v in itertools.combinations(range(n), 2) if rng.random() < .5]
        C, M = matching_cover(E)
        opt = next(r for r in range(n + 1) for S in itertools.combinations(range(n), r)
                   if all(u in S or v in S for u, v in E))
        assert all(u in C or v in C for u, v in E) and len(C) <= 2 * opt
    print("vertex_cover: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
