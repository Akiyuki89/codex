> [!definicao]
>
> **LINQ** em uma página. À esquerda, o que escrever. À direita, o que saiu de verdade, com estes dados:

> [!analogia] A caixa de ferramentas etiquetada
>
> Você sabe o que quer apertar. Falta só o nome da chave, e a etiqueta está ali.

```csharp linq.cs
#:property PublishAot=false
using System.Runtime.CompilerServices;
Peca[] pecas = [new("camisa", 9, "Ana"), new("calça", 15, "Ana"), new("vestido", 25, "Lia"), new("camisa", 9, "Davi")];
int[] n = [5, 3, 8, 3];
```

```text o que cada um devolve
Escolher e transformar
  pecas.Where(p => p.Preco > 10)                             calça, vestido
  pecas.Select(p => p.Dono)                                  Ana, Ana, Lia, Davi
  pecas.Select((p, i) => $"{i}:{p.Nome}")                    0:camisa, 1:calça, 2:vestido, 3:camisa
  n.Distinct()                                               5, 3, 8
  pecas.DistinctBy(p => p.Dono)                              camisa, vestido, camisa
  pecas.OfType<Peca>().Count()                               4

Ordenar e cortar
  n.Order()                                                  3, 3, 5, 8
  n.OrderDescending()                                        8, 5, 3, 3
  pecas.OrderBy(p => p.Preco).ThenBy(p => p.Dono)            Ana, Davi, Ana, Lia
  n.Take(2)                                                  5, 3
  n.Skip(2)                                                  8, 3
  n.TakeLast(1)                                              3
  n.TakeWhile(x => x != 8)                                   5, 3
  n.Chunk(3)                                                 5, 3, 8 | 3
  n.Reverse()                                                3, 8, 3, 5

Um só
  n.First()                                                  5
  n.First(x => x > 5)                                        8
  n.FirstOrDefault(x => x > 99)                              0
  n.Single(x => x == 8)                                      8
  n.ElementAt(1)                                             3
  pecas.MaxBy(p => p.Preco)!.Nome                            vestido

Contar e somar
  n.Count(x => x == 3)                                       2
  pecas.Sum(p => p.Preco)                                    58
  n.Average()                                                4,75
  n.Min()                                                    3
  n.Max()                                                    8
  n.Aggregate((a, b) => a * b)                               360

Perguntar
  n.Any()                                                    True
  n.Any(x => x > 7)                                          True
  n.All(x => x > 2)                                          True
  n.Contains(8)                                              True

Agrupar e juntar
  pecas.GroupBy(p => p.Dono)                                 Ana(2), Lia(1), Davi(1)
  pecas.CountBy(p => p.Nome)                                 camisa=2, calça=1, vestido=1
  pecas.AggregateBy(p => p.Dono, 0m, (s, p) => s + p.Preco)  Ana=24, Lia=25, Davi=9
  n.Index()                                                  (0, 5) (1, 3) (2, 8) (3, 3)
  n.Zip(["a", "b"])                                          (5, a) (3, b)
  new[] { "ab", "c" }.SelectMany(t => t)                     a, b, c

Conjuntos
  n.Union([9])                                               5, 3, 8, 9
  n.Intersect([3, 4])                                        3
  n.Except([3])                                              5, 8
  n.Concat([1])                                              5, 3, 8, 3, 1

Criar
  Enumerable.Range(1, 4)                                     1, 2, 3, 4
  Enumerable.Repeat("x", 3)                                  x, x, x
```

## Juntar duas listas

```csharp trecho
var q = pedidos.Join(clientes, p => p.ClienteId, c => c.Id, (p, c) => new { p.Numero, c.Nome });
var q = pedidos.LeftJoin(clientes, p => p.ClienteId, c => c.Id, (p, c) => new { p.Numero, Nome = c?.Nome ?? "sem dono" });
```

`LeftJoin` e `RightJoin` chegaram no .NET 10. Antes, era `GroupJoin` com `SelectMany`.

## Virar coleção

| Método | Devolve |
| --- | --- |
| `ToList()`, `ToArray()` | Uma cópia, agora |
| `ToDictionary(p => p.Id)` | Chave para item. Quebra com chave repetida |
| `ToLookup(p => p.Dono)` | Chave para **vários** itens |
| `ToHashSet()` | Sem repetidos, e procura rápida |

## Roda agora ou depois?

| Depois, quando alguém ler | Agora |
| --- | --- |
| `Where`, `Select`, `OrderBy`, `GroupBy`, `Take`… | `ToList`, `Count`, `Sum`, `First`, `Any`, `foreach` |

Ler duas vezes **roda duas vezes**. Se vai usar o resultado mais de uma vez, guarde com `ToList()`.

> [!atencao] Any, e não Count
>
> Para saber se há algum, use `Any()`: ele para no primeiro. `Count() > 0` pode percorrer tudo.
