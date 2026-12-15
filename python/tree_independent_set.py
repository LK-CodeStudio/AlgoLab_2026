"""Lecture 11. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/tree_independent_set.py  (checked against an oracle; testing is not proving)."""
import itertools, random


def tree_independent_set(w, parent):  # parent[i] is the parent of vertex i+1
    take, skip = list(w), [0] * len(w)
    for v in range(len(w) - 1, 0, -1):
        p = parent[v - 1]
        take[p] += skip[v]
        skip[p] += max(take[v], skip[v])
    return max(take[0], skip[0])


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        w = [rng.randint(0, 9) for _ in range(n)]
        parent = [rng.randrange(i) for i in range(1, n)]
        best = max(sum(w[v] for v in S) for r in range(n + 1) for S in itertools.combinations(range(n), r)
                    if not any(i + 1 in S and p in S for i, p in enumerate(parent)))
        assert tree_independent_set(w, parent) == best
    print("tree_independent_set: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
