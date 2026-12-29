// BFS
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  AlgoLab.register({
    id: 'bfs',
    name: 'BFS',
    cat: 'Grafos',
    level: 'medium',
    desc: 'Recorrido en anchura.',
    thumb: 'graph',
    input: { start: 'A' },
    labels: { start: 'Nodo inicial' },
    options: { start: Algo.startOptions },
    parse: i => ({ start: i.start }),
    run: p => { const steps = []; Algo.traverse(Algo.GRAPH, p.start, 'bfs', s => steps.push(s)); return steps; },
    stats: { visited: 'Nodos visitados' },
    code: [
      ['cola ← [inicio]', 'home'],
      'mientras la cola no esté vacía',
      '  u ← desencolar()',
      ['  si u no está visitado: visitar(u)', 'visit'],
      '  para cada vecino v de u',
      ['    si v no visitado ni en cola: encolar(v)', 'add']
    ],
    draw: Algo.drawGraph,
    notes: {
      problem: `Entrada: un grafo no dirigido G = (V, E) dado por listas de adyacencia y un vértice s ∈ V.
Definiciones. Un camino de u a v es una sucesión de vértices u = x₀, x₁, …, x_k = v con {xᵢ, xᵢ₊₁} ∈ E; su longitud es k. δ(v) es la longitud mínima de un camino de s a v (∞ si no existe). R = {v : δ(v) < ∞} es el conjunto de vértices alcanzables.
Salida: una enumeración de R y un árbol T con raíz s que cubre R.
Postcondición: (1) cada vértice de R aparece exactamente una vez; (2) δ es no decreciente a lo largo de la enumeración; (3) el camino de s a v en T tiene longitud δ(v).`,
      correctness: `Sea p(v) la profundidad en T del vértice v (p(s) = 0 y p(v) = p(padre)+1).
Lema 1. Cada vértice entra en la cola a lo sumo una vez.
Demostración. Solo se encola v si no está visitado ni en la cola, y un vértice sale de la cola únicamente para quedar visitado. ∎
Lema 2. Si la cola contiene v₁, …, v_r en ese orden, entonces p(v₁) ≤ p(v₂) ≤ … ≤ p(v_r) ≤ p(v₁)+1.
Demostración. Inducción en las operaciones. Vale con la cola [s]. Desencolar v₁ conserva las desigualdades, pues p(v₂) ≥ p(v₁). Los vecinos que v₁ encola tienen profundidad p(v₁)+1, mayor o igual que la de todos los presentes y a lo sumo una más que la del nuevo frente. ∎
Teorema. BFS cumple la postcondición.
Demostración. Terminación: por el Lema 1 hay a lo sumo |V| extracciones. Cobertura: si v ∈ R no se visitara, en un camino de s a v habría una arista {x,y} con x visitado e y no; al procesar x, y se habría encolado y luego visitado. Recíprocamente, solo se encolan vecinos de vértices alcanzados. Distancias: p(v) ≥ δ(v) porque T da un camino. Para p(v) ≤ δ(v) se usa inducción en δ(v). Sea δ(v) = d > 0 y u el predecesor de v en un camino mínimo, con δ(u) = d−1 y, por hipótesis, p(u) = d−1. Si v se encoló antes de procesar u, por el Lema 2 p(v) ≤ p(u)+1 = d. Si no, u lo encola y p(v) = d. Por último, el Lema 2 implica que los vértices salen en orden no decreciente de p = δ. ∎`,
      complexity: `Algoritmo abstracto (cola con desencolado O(1) y marcas O(1)): cada vértice alcanzable se procesa una vez y su lista se recorre una vez. Como Σ grado(v) = 2|E|, el tiempo es O(V+E) y la memoria auxiliar O(V).
Esta implementación: para hallar vecinos recorre todas las aristas y los ordena (O(E + grado·log grado) por vértice), y usa arreglos con búsqueda lineal (includes, some, shift), O(V) por operación. El total es O(V·(V+E)), aceptable para el grafo fijo de la app, pero no óptimo.`,
      lowerBound: `Teorema. Hallar el conjunto alcanzable desde s requiere Ω(V+E) en el peor caso.
Demostración. La salida puede tener |V| vértices: Ω(V). Para las aristas, tómense dos grafos disjuntos H₁ (que contiene a s) y H₂, conexos, sin puentes y con E/2 aristas cada uno. La respuesta es V(H₁). Supongamos que el algoritmo no lee ninguna de las dos entradas de adyacencia de una arista {a,b} de H₁ ni de una arista {c,d} de H₂. El adversario sustituye esas dos aristas por {a,c} y {b,d}, en las mismas posiciones de las listas. Los grados no cambian y todo lo leído es idéntico, pero ahora H₂ es alcanzable, porque H₁−ab y H₂−cd siguen conexos. Luego el algoritmo debe leer todas las aristas de H₁ o todas las de H₂: Ω(E). ∎
BFS con las estructuras adecuadas alcanza esta cota.`,
      error: `Con pesos distintos, menos aristas no significa menor costo: usa Dijkstra.`
    }
  });
})();
