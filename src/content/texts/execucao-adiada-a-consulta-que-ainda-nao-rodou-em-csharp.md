> [!definicao]
>
> Métodos como `Where`, `Select` e `OrderBy` têm **execução adiada**: eles montam a **descrição** da consulta e voltam na hora. O trabalho só acontece quando alguém pede os itens. E acontece de novo a cada vez que pedirem.

> [!analogia] A pizza anotada no papel
>
> Na geladeira há um papel: "meia calabresa, meia muçarela, sem cebola". O papel **não é** uma pizza. Você pode escrevê-lo de manhã e ninguém come nada. Quando alguém **liga** e lê o papel, aí sim o forno trabalha. Ligou duas vezes? São duas pizzas, e a segunda sai com os ingredientes que houver **naquela hora**.

```animacao
pizza-anotada-no-papel-cs
```

## Nada aconteceu ainda

```csharp papel.cs
string[] cesto = ["camisa", "meia", "lençol"];

var consulta = cesto.Where(p =>
{
    Console.WriteLine($"  (olhando {p})");
    return p.Length > 5;
});

Console.WriteLine("consulta pronta");

foreach (string p in consulta) Console.WriteLine(p);
```

```bash
dotnet run papel.cs
```

```text saída
consulta pronta
  (olhando camisa)
camisa
  (olhando meia)
  (olhando lençol)
lençol
```

`consulta pronta` apareceu **antes** de qualquer peça ser olhada. E repare na ordem depois: olhou a camisa e já a entregou, antes de olhar a meia. Os itens passam **um por um**, como no [yield](/conceitos/yield-produzir-um-item-por-vez-em-csharp), que é como estes métodos são escritos.

## Duas ligações, duas pizzas

```csharp duas.cs
int trabalho = 0;
int[] numeros = [1, 2, 3, 4];

var dobros = numeros.Select(n => { trabalho++; return n * 2; });

Console.WriteLine(dobros.Sum());
Console.WriteLine(dobros.Max());
Console.WriteLine($"multiplicou {trabalho} vezes");

trabalho = 0;
List<int> prontos = numeros.Select(n => { trabalho++; return n * 2; }).ToList();

Console.WriteLine($"{prontos.Sum()} e {prontos.Max()}, com {trabalho} multiplicações");
```

```bash
dotnet run duas.cs
```

```text saída
20
8
multiplicou 8 vezes
20 e 8, com 4 multiplicações
```

Multiplicar por dois não custa nada. Se no lugar houvesse uma leitura de arquivo ou uma ida ao banco, o custo teria dobrado. O **ToList** faz a pizza uma vez e guarda na geladeira.

## Ela vê o que há na hora

```csharp nahora.cs
List<string> cesto = ["camisa", "meia"];

var consulta = cesto.Where(p => p.Length > 3);
List<string> foto = consulta.ToList();

cesto.Add("toalha");

Console.WriteLine($"consulta: {consulta.Count()}");
Console.WriteLine($"foto: {foto.Count}");
```

```bash
dotnet run nahora.cs
```

```text saída
consulta: 3
foto: 2
```

A toalha entrou **depois** de a consulta ser escrita, e foi contada. A foto ficou com dois. Nenhum dos dois está errado, são perguntas diferentes: "como está agora?" e "como estava naquela hora?".

O mesmo vale para as variáveis usadas dentro da lambda, como mostra o artigo de [closures](/conceitos/closures-e-captura-de-variaveis-em-csharp).

## Quem adia e quem executa

| Adiados: devolvem outra consulta | Executam na hora |
| --- | --- |
| `Where`, `Select`, `SelectMany` | `ToList`, `ToArray`, `ToDictionary`, `ToHashSet` |
| `OrderBy`, `ThenBy`, `Reverse` | `Count`, `Sum`, `Max`, `Average`, `Aggregate` |
| `Take`, `Skip`, `Distinct` | `First`, `Single`, `Last` |
| `GroupBy`, `Join`, `Zip`, `Concat` | `Any`, `All`, `Contains` |

O jeito de saber sem decorar: se devolve **uma sequência**, adia. Se devolve **um valor** ou uma coleção de verdade, executa.

Há um detalhe entre os adiados. `Where` e `Select` passam um item por vez. `OrderBy` e `GroupBy` precisam ver **todos** antes de entregar o primeiro.

## O lado bom

Por adiar, dá para montar a consulta aos pedaços, conforme o que a pessoa escolheu:

```csharp montar.cs
List<Pedido> pedidos = [new("Célia", 38m, true), new("Beto", 12m, false), new("Ana", 45m, true)];

bool soPagos = true;
decimal? minimo = 40m;

IEnumerable<Pedido> consulta = pedidos;
if (soPagos) consulta = consulta.Where(p => p.Pago);
if (minimo is { } m) consulta = consulta.Where(p => p.Total >= m);

foreach (Pedido p in consulta) Console.WriteLine(p.Cliente);

record Pedido(string Cliente, decimal Total, bool Pago);
```

```bash
dotnet run montar.cs
```

```text saída
Ana
```

Os filtros se somaram, e a lista foi percorrida uma vez só. Com banco de dados isso vale ouro: sai **um** SQL com todas as condições.

```ramos
ToList agora?
Vou usar o resultado mais de uma vez -> Sim
A coleção vai mudar, e quero como está agora -> Sim
Vou devolver para fora do método, e a fonte vai fechar -> Sim
Vou percorrer uma vez, aqui mesmo -> Não
Ainda vou acrescentar filtros -> Não. Só no fim
```

> [!nao] O erro também é adiado
>
> Se a lambda do `Select` falha, a exceção aparece na linha do `foreach`, e não onde a consulta foi escrita. Um `try` em volta só da consulta não pega nada.

> [!atencao] A conexão que fechou antes
>
> Um método que faz `using var arquivo = ...` e devolve `linhas.Where(...)` devolve o papel, e não a pizza. Quando quem chamou for ler, o arquivo já está fechado, e sai um `ObjectDisposedException`. Execute com `ToList()` antes de sair do `using`.
