> [!definicao]
>
> Estes métodos **resumem**: entra uma sequência, sai um valor só. Quantos são, quanto dá a soma, qual é o maior. O **Aggregate** é o geral, com que se escreveria qualquer um dos outros.

> [!analogia] O cofrinho quebrado na mesa
>
> No fim do ano, quebra-se o cofrinho. Trinta moedas na mesa. **Quantas** são? Quanto **somam**? Qual a **maior**? Cada pergunta olha para todas as moedas e devolve **uma** resposta. Com o cofrinho vazio, a soma é zero, e ninguém discute. Agora, "qual a maior moeda" de um cofrinho vazio não tem resposta. Quem pergunta precisa estar preparado para isso.

```animacao
cofrinho-na-mesa-cs
```

## As cinco perguntas de sempre

```csharp cofrinho.cs
Pedido[] pedidos = [new("Célia", 38m), new("Beto", 12m), new("Ana", 45.50m)];

Console.WriteLine(pedidos.Length);
Console.WriteLine(pedidos.Count(p => p.Total > 20m));
Console.WriteLine(pedidos.Sum(p => p.Total));
Console.WriteLine(pedidos.Average(p => p.Total).ToString("N2"));
Console.WriteLine($"{pedidos.Min(p => p.Total)} a {pedidos.Max(p => p.Total)}");

record Pedido(string Cliente, decimal Total);
```

```bash
dotnet run cofrinho.cs
```

```text saída
3
2
95,50
31,83
12 a 45,50
```

A lambda diz **qual dado** olhar. No `Count`, ela é uma condição: só conta quem responde sim.

Sem condição, prefira a propriedade: `Length` em arrays e `Count` em listas. Elas já sabem a resposta.

## O maior valor ou quem tem o maior valor

```csharp quem.cs
Pedido[] pedidos = [new("Célia", 38m), new("Beto", 12m), new("Ana", 45.50m)];

Console.WriteLine(pedidos.Max(p => p.Total));
Console.WriteLine(pedidos.MaxBy(p => p.Total));

record Pedido(string Cliente, decimal Total);
```

```bash
dotnet run quem.cs
```

```text saída
45,50
Pedido { Cliente = Ana, Total = 45,50 }
```

`Max` respondeu **quanto**. `MaxBy` respondeu **quem**. Antes do .NET 6 se ordenava a lista toda para pegar o primeiro, e muito código por aí ainda faz isso.

## Quando a coleção está vazia

```csharp vazio.cs
decimal[] nada = [];

Console.WriteLine(nada.Count());
Console.WriteLine(nada.Sum());

try { Console.WriteLine(nada.Max()); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

Console.WriteLine(nada.DefaultIfEmpty(0m).Max());
```

```bash
dotnet run vazio.cs
```

```text saída
0
0
Sequence contains no elements
0
```

`Max`, `Min` e `Average` de nada não têm resposta, e por isso lançam erro. Com `DefaultIfEmpty(0m)`, você põe um valor no lugar do vazio. Pense antes se zero é mesmo a resposta certa: "média de 0 reais" e "nenhum pedido" são notícias diferentes.

## Aggregate: acumular do seu jeito

Ele começa com um valor e vai juntando um item de cada vez, como uma bola de neve:

```csharp bola.cs
int[] n = [1, 2, 3, 4];

Console.WriteLine(n.Aggregate(0, (soma, x) => soma + x));
Console.WriteLine(n.Aggregate(1, (produto, x) => produto * x));

string[] etapas = ["lavar", "secar", "passar"];
Console.WriteLine(etapas.Aggregate((a, b) => $"{a} > {b}"));
```

```bash
dotnet run bola.cs
```

```text saída
10
24
lavar > secar > passar
```

Os passos da primeira linha: 0 + 1 é 1; 1 + 2 é 3; 3 + 3 é 6; 6 + 4 é 10.

Sem valor de partida, como no terceiro exemplo, a bola de neve começa pelo **primeiro item**. Nessa forma, uma sequência vazia dá erro.

Com um caso mais útil, a cada pedido aplicado o saldo muda, e a regra é sua:

```csharp saldo.cs
decimal[] movimentos = [50m, -20m, -100m, 30m];

decimal saldo = movimentos.Aggregate(0m, (atual, m) => Math.Max(0m, atual + m));
Console.WriteLine(saldo);
```

```bash
dotnet run saldo.cs
```

```text saída
30
```

Este saldo nunca fica negativo: a retirada de 100 parou no zero.

## Qual usar

| Quero | Use |
| --- | --- |
| Somar, contar, média | `Sum`, `Count`, `Average` |
| Juntar textos | `string.Join`, e não `Aggregate` |
| O item do maior valor | `MaxBy` |
| Resumir por grupo | [GroupBy ou CountBy](/conceitos/groupby-join-e-zip-em-csharp) |
| Saber se existe algum | [Any](/conceitos/first-single-any-e-all-em-csharp), e não `Count() > 0` |
| Uma regra própria de acumular | `Aggregate` |

```ramos
Aggregate ou foreach?
Cabe em uma linha e se lê bem -> Aggregate
Preciso de duas ou três variáveis acumulando -> foreach
Sum ou Max já resolvem -> Nem um nem outro. Use o pronto
```

> [!nao] Soma grande em int
>
> `Sum` de uma lista de `int` devolve `int`. Se passar de dois bilhões, ele lança `OverflowException`, e não dá a volta calado. Para totais grandes, some como `long`: `Sum(p => (long)p.Gramas)`.

> [!atencao] Três resumos, três viagens
>
> `Min`, `Max` e `Sum` seguidos percorrem a coleção três vezes. Em uma lista na memória, não importa. Em uma [consulta ainda não executada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp), cada um refaz **tudo**, inclusive a ida ao banco. Guarde o resultado com `ToList()` antes de resumir.
