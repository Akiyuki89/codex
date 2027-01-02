> [!definicao]
>
> **GroupBy** reparte uma sequência em **grupos** que têm algo igual. **Join** casa itens de **duas** sequências por um código comum. **Zip** junta o primeiro com o primeiro, o segundo com o segundo, sem olhar código nenhum.

> [!analogia] As cartas do carteiro
>
> De manhã, o carteiro tem um saco de cartas. Primeiro ele **separa por rua**: um maço para cada. Isso é `GroupBy`. Depois, na rua, casa cada carta com **a caixa de mesmo número**: a carta 21 com a caixa 21. Isso é `Join`. Carta sem caixa volta para a agência. E o zíper do casaco dele fecha dente com dente, na ordem, sem ler número nenhum. Isso é `Zip`.

```animacao
cartas-por-rua-cs
```

## GroupBy: os maços

```csharp macos.cs
Peca[] pecas =
[
    new("camisa", "branco", 200), new("calça", "azul", 600),
    new("lençol", "branco", 900), new("meia", "azul", 50), new("blusa", "vermelho", 150)
];

foreach (var grupo in pecas.GroupBy(p => p.Cor))
{
    Console.WriteLine($"{grupo.Key}: {grupo.Count()} peça(s), {grupo.Sum(p => p.Gramas)} g");
    Console.WriteLine($"   {string.Join(", ", grupo.Select(p => p.Tipo))}");
}

record Peca(string Tipo, string Cor, int Gramas);
```

```bash
dotnet run macos.cs
```

```text saída
branco: 2 peça(s), 1100 g
   camisa, lençol
azul: 2 peça(s), 650 g
   calça, meia
vermelho: 1 peça(s), 150 g
   blusa
```

`grupo.Key` é o nome na fita do maço, e o próprio `grupo` é uma sequência com as peças dele. Dentro dele valem todos os métodos do LINQ.

Para agrupar por **duas** coisas, a chave é um [objeto anônimo](/conceitos/tipos-anonimos-em-csharp): `GroupBy(p => new { p.Cor, p.Tipo })`.

## Só contar ou somar por chave

Desde o .NET 9 há atalhos que não montam os maços:

```csharp contar.cs
string[] chegaram = ["camisa", "meia", "camisa", "calça", "meia", "camisa"];

foreach ((string tipo, int n) in chegaram.CountBy(t => t))
    Console.WriteLine($"{tipo}: {n}");

(string Dono, decimal Valor)[] vendas = [("Célia", 38m), ("Beto", 12m), ("Célia", 45m)];

foreach ((string dono, decimal total) in vendas.AggregateBy(v => v.Dono, 0m, (soma, v) => soma + v.Valor))
    Console.WriteLine($"{dono}: {total:N2}");
```

```bash
dotnet run contar.cs
```

```text saída
camisa: 3
meia: 2
calça: 1
Célia: 83,00
Beto: 12,00
```

Em `AggregateBy`, os três pedidos são a chave, o valor de partida e como acumular.

## Join: carta com caixa

```csharp casar.cs
Cliente[] clientes = [new(1, "Célia"), new(2, "Beto"), new(3, "Ana")];
Pedido[] pedidos = [new(10, 1, 38m), new(11, 3, 45m), new(12, 1, 9m), new(13, 99, 5m)];

var casados = pedidos.Join(
    clientes,
    p => p.ClienteId,
    c => c.Id,
    (p, c) => $"pedido {p.Numero}: {c.Nome}, {p.Total:N2}");

foreach (string linha in casados) Console.WriteLine(linha);

record Cliente(int Id, string Nome);
record Pedido(int Numero, int ClienteId, decimal Total);
```

```bash
dotnet run casar.cs
```

```text saída
pedido 10: Célia, 38,00
pedido 11: Ana, 45,00
pedido 12: Célia, 9,00
```

Os quatro parâmetros: a **outra** lista, o código do lado de cá, o código do lado de lá, e o que fazer com cada par. O pedido 13 é de um cliente que não existe e sumiu do resultado, sem aviso. E o Beto, sem pedidos, também não aparece.

## LeftJoin: ninguém some

No .NET 10 chegaram `LeftJoin` e `RightJoin`. O da esquerda fica, com ou sem par:

```csharp esquerda.cs
Cliente[] clientes = [new(1, "Célia"), new(2, "Beto")];
Pedido[] pedidos = [new(10, 1, 38m)];

var todos = clientes.LeftJoin(
    pedidos,
    c => c.Id,
    p => p.ClienteId,
    (c, p) => $"{c.Nome}: {(p is null ? "nenhum pedido" : p.Total)}");

foreach (string linha in todos) Console.WriteLine(linha);

record Cliente(int Id, string Nome);
record Pedido(int Numero, int ClienteId, decimal Total);
```

```bash
dotnet run esquerda.cs
```

```text saída
Célia: 38
Beto: nenhum pedido
```

Sem par, `p` chega **nulo**, e é preciso tratar. Antes do .NET 10, fazia-se isso com `GroupJoin`, `SelectMany` e `DefaultIfEmpty`, uma sequência que pouca gente lembra de cabeça.

## Zip: o zíper

```csharp ziper.cs
string[] dias = ["seg", "ter", "qua"];
int[] pecas = [40, 25, 31, 99];

foreach ((string dia, int n) in dias.Zip(pecas))
    Console.WriteLine($"{dia} {n}");

foreach ((int i, string dia) in dias.Index())
    Console.WriteLine($"{i}: {dia}");
```

```bash
dotnet run ziper.cs
```

```text saída
seg 40
ter 25
qua 31
0: seg
1: ter
2: qua
```

O 99 ficou de fora: o zíper para quando um dos lados acaba. Para numerar, `Index()` já entrega a posição e o item.

## Escolher

| Quero | Use |
| --- | --- |
| Montes por cor | `GroupBy` |
| Quantos de cada cor | `CountBy` |
| Consultar o monte de uma cor várias vezes | `ToLookup`, um dicionário de grupos |
| Casar por código | `Join` |
| Casar sem perder os solitários | `LeftJoin` |
| Casar pela posição | `Zip` |

```ramos
Join ou Dictionary?
Cruzo as duas listas uma vez -> Join
Vou procurar por código em vários pontos do método -> ToDictionary, e consulte
As duas vêm do banco de dados -> Deixe o banco fazer, pelo EF Core
```

> [!nao] Join é rápido
>
> Por dentro ele monta uma tabela de chaves, como um [Dictionary](/conceitos/dictionary-achar-pela-chave-em-csharp). É muito melhor do que um `foreach` com `First` dentro, que percorre a segunda lista inteira para cada item da primeira.

> [!atencao] GroupBy no banco
>
> Com o EF Core, um `GroupBy` seguido de soma ou contagem vira SQL. Um `GroupBy` em que você quer **os itens** de cada grupo pode trazer a tabela toda para a memória, ou falhar. Agrupe no banco para resumir. Para listar, traga só o que precisa e agrupe aqui.
