"""Lecture 9. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/belady_cache.py  (checked against an oracle; testing is not proving)."""
import math, random


def belady_misses(seq, k):
    cache, misses = set(), 0
    for t, x in enumerate(seq):
        if x in cache:
            continue
        misses += 1
        if len(cache) == k:
            rest = seq[t + 1:]
            cache.remove(max(sorted(cache), key=lambda y: rest.index(y) if y in rest else math.inf))
        cache.add(x)
    return misses


def optimal_misses(seq, k):
    states = {frozenset(): 0}
    for x in seq:
        new_states = {}
        for C, f in states.items():
            if x in C:
                choices, cost = [C], f
            else:
                choices = [C | {x}] if len(C) < k else [C - {y} | {x} for y in C]
                cost = f + 1
            for D in choices:
                new_states[D] = min(cost, new_states.get(D, math.inf))
        states = new_states
    return min(states.values())


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        seq = [rng.choice("abcde") for _ in range(n + 4)]
        assert belady_misses(seq, 3) == optimal_misses(seq, 3)
    print("belady_cache: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
