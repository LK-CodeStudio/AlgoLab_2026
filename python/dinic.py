"""Lecture 13. Adapted from the book "Diseño y Análisis de Algoritmos" (MATCOM, UH), MIT license.
Run: python3 python/dinic.py  (checked against an oracle; testing is not proving)."""
import itertools, math, random
from collections import deque


def dinic(edges, s, t):
    adj, head, cap = {}, [], []
    for u, v, c in edges:
        adj.setdefault(u, []).append(len(head)); head.append(v); cap.append(c)
        adj.setdefault(v, []).append(len(head)); head.append(u); cap.append(0)
    total = 0
    while True:
        level, queue = {s: 0}, deque([s])
        while queue:
            u = queue.popleft()
            for e in adj.get(u, []):
                if cap[e] > 0 and head[e] not in level:
                    level[head[e]] = level[u] + 1
                    queue.append(head[e])
        if t not in level:
            return total
        it = {u: 0 for u in adj}

        def push(u, x):
            if u == t:
                return x
            while it[u] < len(adj[u]):
                e = adj[u][it[u]]
                v = head[e]
                if cap[e] > 0 and level.get(v) == level[u] + 1:
                    y = push(v, min(x, cap[e]))
                    if y > 0:
                        cap[e] -= y
                        cap[e ^ 1] += y
                        return y
                it[u] += 1
            return 0

        while (y := push(s, math.inf)) > 0:
            total += y


def min_cut(edges, s, t):
    others = sorted({x for u, v, _ in edges for x in (u, v)} - {s, t})
    return min(sum(c for u, v, c in edges if u in S and v not in S)
               for k in range(len(others) + 1)
               for X in itertools.combinations(others, k) for S in [{s, *X}])


def run_checks():
    rng = random.Random(1)
    for _ in range(300):
        n = rng.randint(2, 7)
        network = [(u, v, rng.randint(1, 9)) for u in range(n) for v in range(n) if u != v and rng.random() < .4]
        assert dinic(network, 0, n - 1) == min_cut(network, 0, n - 1)
    print("dinic: 300 instances agree with the oracle")


if __name__ == "__main__":
    run_checks()
