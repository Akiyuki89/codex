## percentis-de-latencia
- O p95 é o tempo que 95% das requisições não ultrapassam. O p50 é a mediana.
- A média esconde os casos lentos. Olhe p95 e p99.
- Não tire a média de percentis de servidores diferentes, e meça antes de otimizar.

## complexidade-big-o
- Descreve como o custo cresce com a entrada, e não o tempo em segundos.
- Da mais leve à mais pesada: O(1), O(log n), O(n), O(n log n) e O(n²).
- Constantes são ignoradas. Em entradas pequenas, elas podem pesar mais.

## busca-binaria
- Em uma lista ordenada, compara com o meio e descarta metade a cada passo: O(log n).
- Depois de comparar, tire o meio do intervalo, ou o laço pode não terminar.
- Não funciona em lista fora de ordem.

## consultas-n-mais-1
- Uma consulta traz a lista, e outra é feita para cada item.
- Resolva com uma junção ou com uma segunda consulta para todos os ids.
- `Promise.all` só dispara as N consultas juntas. O problema continua.

## cache
- É uma cópia temporária, em um lugar mais rápido.
- A chave precisa ter tudo o que muda a resposta: usuário, idioma, filtros.
- Decida quanto atraso é aceitável. Cache esconde uma consulta ruim, mas não a corrige.
