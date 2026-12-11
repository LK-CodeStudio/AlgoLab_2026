"""Lecture 3. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/gale_shapley.py  (checked against an oracle; testing is not proving)."""
import random
from collections import deque


def gale_shapley(pref_a, pref_b):
    n = len(pref_a)
    rank = [{a: i for i, a in enumerate(p)} for p in pref_b]
    next_choice, partner, free = [0] * n, [None] * n, deque(range(n))
    while free:
        a = free.popleft()
        b = pref_a[a][next_choice[a]]
        next_choice[a] += 1
        if partner[b] is None:
            partner[b] = a
        elif rank[b][a] < rank[b][partner[b]]:
            free.append(partner[b])
            partner[b] = a
        else:
            free.append(a)
    return partner


def is_stable(partner, pref_a, pref_b):
    match_of_a = {a: b for b, a in enumerate(partner)}
    for a, prefs in enumerate(pref_a):
        for b in prefs[:prefs.index(match_of_a[a])]:
            if pref_b[b].index(a) < pref_b[b].index(partner[b]):
                return False
    return True


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        pa = [rng.sample(range(n), n) for _ in range(n)]
        pb = [rng.sample(range(n), n) for _ in range(n)]
        assert is_stable(gale_shapley(pa, pb), pa, pb)
    print("gale_shapley: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
