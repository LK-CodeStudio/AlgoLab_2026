// DFS
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  AlgoLab.register({
    id: 'dfs',
    name: 'DFS',
    cat: 'Grafos',
    level: 'medium',
    desc: 'Recorrido en profundidad.',
    thumb: 'graph',
    input: { start: 'A' },
    labels: { start: 'Nodo inicial' },
    options: { start: Algo.startOptions },
    parse: i => ({ start: i.start }),
    run: p => { const steps = []; Algo.traverse(Algo.GRAPH, p.start, 'dfs', s => steps.push(s)); return steps; },
    stats: { visited: 'Nodos visitados' },
    code: [
      ['pila ← [inicio]', 'home'],
      'mientras la pila no esté vacía',
      '  u ← desapilar()',
      ['  si u no está visitado: visitar(u)', 'visit'],
      '  para cada vecino v de u',
      ['    si v no visitado: apilar(v)', 'add']
    ],
    draw: Algo.drawGraph,
    notes: {
      problem: `Entrada: un grafo no dirigido G = (V, E) dado por listas de adyacencia y un vértice s ∈ V.
Definiciones. Un camino de u a v es una sucesión de vértices u = x₀, x₁, …, x_k = v con {xᵢ, xᵢ₊₁} ∈ E; su longitud es k. δ(v) es la longitud mínima de un camino de s a v (∞ si no existe). R = {v : δ(v) < ∞} es el conjunto de vértices alcanzables.
Salida: una enumeración de R y un árbol T con raíz s que cubre R.
Postcondición: (1) cada vértice de R aparece exactamente una vez; (2) T es un árbol de búsqueda en profundidad: para toda arista {u,v} con u, v ∈ R, uno de los dos es ancestro del otro en T.`,
      correctness: `La pila contiene pares (vértice, padre propuesto). Al extraer un vértice ya visitado se descarta.
Teorema 1. Se visitan exactamente los vértices de R.
Demostración. Solo se apilan vecinos de vértices alcanzados, luego todo visitado está en R. Invariante: todo vecino de un visitado está visitado o en la pila. Al vaciarse la pila, el conjunto visitado contiene a s y es cerrado por vecindad, así que contiene R. ∎
Teorema 2. Toda arista de R une un ancestro con un descendiente.
Demostración. Sea {u,v} con u visitado antes que v, y sea h la altura de la pila justo después de extraer u. Al procesar u se apila (v,u) por encima de h. Mientras la altura sea mayor que h, toda entrada por encima de h fue apilada por u o por un descendiente de u (inducción sobre las operaciones). Antes de que la pila vuelva a la altura h se extrae (v,u), de modo que v ya está visitado en ese momento, y lo fue mediante una entrada por encima de h. Luego su padre en T es u o un descendiente de u. ∎
Terminación. Cada vértice se expande una sola vez, así que hay a lo sumo 1+2|E| apilamientos y otras tantas extracciones.`,
      complexity: `Algoritmo abstracto (marcas O(1)): cada lista se recorre una vez: O(V+E) en tiempo. La pila puede contener O(E) entradas porque admite repetidos, luego la memoria auxiliar es O(V+E).
Esta implementación: recorre todas las aristas para hallar los vecinos de cada vértice y usa includes sobre arreglos: O(V·(V+E)) en total.`,
      lowerBound: `Teorema. Hallar el conjunto alcanzable desde s requiere Ω(V+E) en el peor caso.
Demostración. La salida puede tener |V| vértices: Ω(V). Para las aristas, tómense dos grafos disjuntos H₁ (que contiene a s) y H₂, conexos, sin puentes y con E/2 aristas cada uno. La respuesta es V(H₁). Supongamos que el algoritmo no lee ninguna de las dos entradas de adyacencia de una arista {a,b} de H₁ ni de una arista {c,d} de H₂. El adversario sustituye esas dos aristas por {a,c} y {b,d}, en las mismas posiciones de las listas. Los grados no cambian y todo lo leído es idéntico, pero ahora H₂ es alcanzable, porque H₁−ab y H₂−cd siguen conexos. Luego el algoritmo debe leer todas las aristas de H₁ o todas las de H₂: Ω(E). ∎
DFS con las estructuras adecuadas alcanza esta cota.`,
      error: `No da caminos mínimos: el primer camino hallado puede ser largo.`
    }
  });
})();
