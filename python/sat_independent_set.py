"""Lecture 18. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/sat_independent_set.py  (checked against an oracle; testing is not proving)."""
import itertools, random


def to_independent_set(phi):
    V = [(j, i) for j in range(len(phi)) for i in range(3)]
    E = [(u, v) for u, v in itertools.combinations(V, 2)
         if u[0] == v[0] or phi[u[0]][u[1]] == -phi[v[0]][v[1]]]
    return V, E, len(phi)


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        phi = [[x * rng.choice((1, -1)) for x in rng.sample(range(1, 4), 3)] for _ in range(rng.randint(1, 4))]
        V, E, k = to_independent_set(phi)
        found = any(not any(u in S and v in S for u, v in E) for S in map(set, itertools.combinations(V, k)))
        sat = any(all(any(bits[abs(l) - 1] == (l > 0) for l in c) for c in phi)
                  for bits in itertools.product((False, True), repeat=3))
        assert found == sat
    print("sat_independent_set: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
