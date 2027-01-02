> [!definicao]
>
> **Coleções** em uma página: o que escolher, o que escrever e o que custa caro sem avisar.

> [!analogia] Os potes da despensa
>
> Pote alto para macarrão, gaveta para talher, gancho para xícara. Tudo cabe em qualquer lugar. Só que, no errado, você demora para **achar**.

## Escolher

```ramos
O que você mais faz?
Percorrer, acrescentar no fim -> List<T>
Achar pela chave -> Dictionary<TKey, TValue>
Perguntar "já tem?" -> HashSet<T>
O primeiro que entrou sai primeiro -> Queue<T>
O último que entrou sai primeiro -> Stack<T>
Sai o mais urgente -> PriorityQueue<T, P>
Sempre em ordem -> SortedDictionary ou SortedSet
Várias threads -> ConcurrentDictionary, Channel<T>
Montar uma vez, ler para sempre -> FrozenDictionary, FrozenSet
```

## Quanto custa

| | Achar | Pôr | Tirar |
| --- | --- | --- | --- |
| `List` no fim | | Rápido | Rápido |
| `List` no meio | Um por um | Empurra todos | Puxa todos |
| `List` pela posição | Rápido | | |
| `Dictionary`, `HashSet` | Rápido | Rápido | Rápido |
| `SortedDictionary` | Médio | Médio | Médio |
| `Queue`, `Stack` | | Rápido | Rápido |
| `PriorityQueue` | Só o primeiro | Médio | Médio |

## Escrever

```csharp colecoes.cs
#:property PublishAot=false
using System.Collections.Frozen;
using System.Collections.Immutable;
using System.Collections.Concurrent;

List<int> l = [3, 1, 2];
l.Add(4); l.AddRange([5, 6]); l.Insert(0, 9); l.Remove(9); l.RemoveAt(0); l.RemoveAll(x => x > 5); l.Sort();
Console.WriteLine($"lista: {string.Join(" ", l)}, último {l[^1]}, do 2º em diante {string.Join(" ", l[1..])}");

Dictionary<string, decimal> precos = new() { ["camisa"] = 9.90m, ["calça"] = 15m };
precos["vestido"] = 25m;                                        // põe ou troca
precos.TryAdd("camisa", 1m);                                    // só se não existir
if (precos.TryGetValue("camisa", out var p)) Console.WriteLine($"camisa: {p}, tênis: {precos.GetValueOrDefault("tênis", -1)}");
foreach (var (nome, preco) in precos) _ = nome;

HashSet<string> vistos = new(StringComparer.OrdinalIgnoreCase) { "Ana" };
Console.WriteLine($"ANA entrou de novo? {vistos.Add("ANA")}");

Queue<string> fila = new(["a", "b"]); fila.Enqueue("c");
Stack<string> pilha = new(["a", "b"]); pilha.Push("c");
Console.WriteLine($"fila sai {fila.Dequeue()}, pilha sai {pilha.Pop()}");

var urgencia = new PriorityQueue<string, int>();
urgencia.Enqueue("normal", 5); urgencia.Enqueue("noiva", 1);
Console.WriteLine($"primeiro: {urgencia.Dequeue()}");           // menor número sai antes

FrozenDictionary<string, decimal> tabela = precos.ToFrozenDictionary();
ImmutableList<int> fixa = [1, 2]; var outra = fixa.Add(3);      // devolve uma NOVA
Console.WriteLine($"{fixa.Count} e {outra.Count}");

var contagem = new ConcurrentDictionary<string, int>();
Parallel.For(0, 1000, _ => contagem.AddOrUpdate("visitas", 1, (_, v) => v + 1));
Console.WriteLine(contagem["visitas"]);

int[] junto = [0, .. l, 99];                                     // espalhar
```

O resultado:

```text saída
lista: 1 2 4 5, último 5, do 2º em diante 2 4 5
camisa: 9,90, tênis: -1
ANA entrou de novo? False
fila sai a, pilha sai c
primeiro: noiva
2 e 3
1000
```

## O que receber e o que devolver

| Em um método público | Use |
| --- | --- |
| Só vai percorrer | `IEnumerable<T>` |
| Precisa do tamanho, ou da posição | `IReadOnlyList<T>` |
| Vai acrescentar | `List<T>` |
| Devolver nada | Uma coleção **vazia**, `[]`, e nunca `null` |

## O que morde

- Mudar a lista **dentro** do `foreach` dela: exceção. Use `RemoveAll`.
- Chave que muda depois de guardada: nunca mais é achada. Use `record` ou texto.
- `lista.Contains` em um laço grande: troque por `HashSet`.
- `Dictionary` com várias threads gravando: corrompe. Use `ConcurrentDictionary`.
- A ordem do `Dictionary` **não é garantida**.

> [!atencao] Textos como chave
>
> Diga como comparar: `new(StringComparer.OrdinalIgnoreCase)`. Sem isso, "Ana" e "ANA" são duas pessoas.
