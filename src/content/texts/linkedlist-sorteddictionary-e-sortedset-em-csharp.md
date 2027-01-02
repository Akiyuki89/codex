> [!definicao]
>
> Estas coleções são parentes das que você já viu, com uma habilidade a mais. As **Sorted** mantêm tudo **em ordem** o tempo todo. A **LinkedList** é uma corrente em que se encaixa um item no meio **sem empurrar** os outros.

> [!analogia] Agenda e corrente de clipes
>
> A **agenda de telefones** tem letras na lateral: quem chega vai para o lugar certo, e ela está sempre em ordem. Dá um pouco mais de trabalho para anotar, e nunca é preciso arrumar. Já uma **corrente de clipes** se abre em qualquer ponto: solta-se um elo, encaixa-se outro, e os demais nem se mexem. Em troca, para achar o décimo clipe, conta-se desde o primeiro.

```animacao
agenda-e-corrente-de-clipes-cs
```

## SortedDictionary: a agenda

```csharp agenda.cs
SortedDictionary<string, string> agenda = new()
{
    ["Zeca"] = "1111",
    ["Ana"] = "2222",
    ["Davi"] = "3333"
};

agenda["Beto"] = "4444";

foreach ((string nome, string fone) in agenda)
{
    Console.WriteLine($"{nome}: {fone}");
}
```

```bash
dotnet run agenda.cs
```

```text saída
Ana: 2222
Beto: 4444
Davi: 3333
Zeca: 1111
```

Entraram fora de ordem e saíram em ordem alfabética. Ele se usa como um [Dictionary](/conceitos/dictionary-achar-pela-chave-em-csharp) comum, só um pouco mais devagar.

Há também a `SortedList<K,V>`, com o mesmo resultado. Ela gasta menos memória e é mais lenta para inserir no meio. Serve quando se enche uma vez e depois só se consulta.

## SortedSet: conjunto em ordem

```csharp pesos.cs
SortedSet<int> pesos = [30, 5, 18, 5, 42, 11];

Console.WriteLine(string.Join(" ", pesos));
Console.WriteLine($"menor {pesos.Min}, maior {pesos.Max}");
Console.WriteLine(string.Join(" ", pesos.GetViewBetween(10, 30)));
```

```bash
dotnet run pesos.cs
```

```text saída
5 11 18 30 42
menor 5, maior 42
11 18 30
```

O 5 repetido não entrou, como em todo conjunto. `GetViewBetween` traz só uma **faixa**, sem percorrer o resto.

## OrderedDictionary: a ordem de chegada

Às vezes a ordem que interessa é a de **entrada**. Desde o .NET 9 há uma versão com tipos:

```csharp chegada.cs
OrderedDictionary<string, int> chegada = new();

chegada.Add("Zeca", 3);
chegada.Add("Ana", 1);
chegada.Insert(0, "Davi", 5);

Console.WriteLine(string.Join(", ", chegada.Keys));
Console.WriteLine(chegada.GetAt(1).Key);
Console.WriteLine(chegada["Ana"]);
```

```bash
dotnet run chegada.cs
```

```text saída
Davi, Zeca, Ana
Zeca
1
```

Ela responde pela chave **e** pela posição.

Cuidado com os nomes parecidos: *Sorted* é **classificado**, em ordem de chave. *Ordered* é **na ordem** em que chegou.

## LinkedList: a corrente

Cada item é um **nó**, que sabe quem vem antes e quem vem depois:

```csharp corrente.cs
LinkedList<string> corrente = new(["lavar", "passar"]);

LinkedListNode<string> lavar = corrente.Find("lavar")!;
corrente.AddAfter(lavar, "secar");
corrente.AddFirst("separar");

Console.WriteLine(string.Join(" > ", corrente));
Console.WriteLine($"{lavar.Previous!.Value} < lavar < {lavar.Next!.Value}");

corrente.Remove(lavar);
Console.WriteLine(string.Join(" > ", corrente));
```

```bash
dotnet run corrente.cs
```

```text saída
separar > lavar > secar > passar
separar < lavar < secar
separar > secar > passar
```

Com o nó na mão, encaixar e tirar são imediatos. Não existe `corrente[2]`: para chegar ao terceiro, anda-se elo por elo.

## Vale a pena?

Na teoria, a `LinkedList` ganha quando se insere muito no meio. Na prática, os nós ficam espalhados pela memória, e a `List`, com tudo lado a lado, costuma vencer mesmo empurrando itens. Use a `LinkedList` quando você guarda o **nó** e mexe nele muitas vezes. Um exemplo é um cache que põe o último usado sempre na frente.

| Coleção | Mantém | Achar | Inserir |
| --- | --- | --- | --- |
| `Dictionary` | Nada garantido | Imediato | Imediato |
| `SortedDictionary` | Ordem da chave | Rápido | Rápido |
| `SortedSet` | Ordem do item | Rápido | Rápido |
| `OrderedDictionary` | Ordem de chegada | Imediato | Imediato no fim |
| `LinkedList` | A ordem que você montar | Um por um | Imediato, com o nó |

"Rápido" aqui quer dizer umas vinte comparações para um milhão de itens.

```ramos
Preciso de tudo em ordem?
Só na hora de mostrar -> Dictionary, e OrderBy na saída
O tempo todo, entre muitas entradas -> SortedDictionary ou SortedSet
Só quero o menor de cada vez -> PriorityQueue
Quero a ordem em que chegaram -> OrderedDictionary ou List
```

> [!nao] O que elas têm por dentro
>
> As duas *Sorted* usam uma **árvore**: cada item tem menores de um lado e maiores do outro. Procurar é como o [jogo de adivinhação](/conceitos/pratica-jogo-de-adivinhacao-em-csharp): cada passo descarta metade.

> [!atencao] Ordem alfabética do computador
>
> As coleções *Sorted* de texto seguem a [cultura](/conceitos/cultura-acentos-e-comparacao-de-texto-em-csharp) da máquina, e a ordem pode mudar no servidor. Para fixar, passe o comparador: `new SortedDictionary<string, int>(StringComparer.Ordinal)`.
