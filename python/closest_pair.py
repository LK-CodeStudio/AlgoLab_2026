"""Lecture 2. Adapted from the book "Diseño y Análisis de Algoritmos" MATCOM."""
import itertools, math, random


def brute_force(P):
    return min(math.dist(p, q) for p, q in itertools.combinations(P, 2))


def closest_pair(P, neighbors=7):
    def rec(Q):
        if len(Q) <= 3:
            return brute_force(Q)
        mid = len(Q) // 2
        x = Q[mid][0]
        d = min(rec(Q[:mid]), rec(Q[mid:]))
        # The strip is re-sorted at every level here: compare with the book's version.
        S = sorted((p for p in Q if abs(p[0] - x) < d), key=lambda p: p[1])
        for i, p in enumerate(S):
            for q in S[i + 1:i + 1 + neighbors]:
                d = min(d, math.dist(p, q))
        return d
    return rec(sorted(P))


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        P = [(rng.randint(0, 100), rng.randint(0, 50)) for _ in range(n + 5)]
        assert math.isclose(closest_pair(P), brute_force(P))
    print("closest_pair: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
