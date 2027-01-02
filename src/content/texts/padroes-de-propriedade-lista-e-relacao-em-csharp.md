> [!definicao]
>
> Estes padrões descrevem o valor **por dentro**. O de **propriedade** usa chaves e olha os dados de um objeto. O de **relação** usa `>` e `<`. O de **lista** usa colchetes e olha os itens de uma sequência.

> [!analogia] A mala perdida
>
> No aeroporto, sumiu a mala. O atendente não pede o nome da mala. Ele pede que você a **descreva**: "azul, com rodinhas, mais de vinte quilos, com uma fita na alça". Cada pedaço da descrição exclui metade das malas do depósito. Não importa o que mais há nela. Um padrão é essa descrição: você cita **o que interessa**, e o resto fica de fora.

```animacao
mala-azul-com-rodinhas-cs
```

## Propriedades, com chaves

```csharp mala.cs
Pedido p = new("Célia", 12, new("Rua A", "Recife"));

if (p is { Pecas: > 10, Endereco.Cidade: "Recife" })
    Console.WriteLine("entrega grátis");

Console.WriteLine(p is { Cliente: "Beto" });

if (p is { Cliente: var nome, Pecas: var n })
    Console.WriteLine($"{nome} trouxe {n}");

record Endereco(string Rua, string Cidade);
record Pedido(string Cliente, int Pecas, Endereco Endereco);
```

```bash
dotnet run mala.cs
```

```text saída
entrega grátis
False
Célia trouxe 12
```

- Cada linha da descrição é `Nome: padrão`, e a vírgula quer dizer **e**.
- `Endereco.Cidade` desce um nível.
- `var nome` tira o dado para uma variável.

O teste já inclui a conferência de vazio. Se `p` ou o endereço fosse `null`, a resposta seria "não combina", sem derrubar o programa.

Daí vem uma escrita comum: `is { }`, com as chaves vazias, significa "existe". `if (Buscar() is { } achado)` confere e já dá nome.

## Faixas

```csharp faixas.cs
foreach (int graus in new[] { 15, 30, 55, 95 })
{
    string quao = graus switch
    {
        < 20 => "fria",
        >= 20 and < 40 => "morna",
        >= 40 and <= 90 => "quente",
        _ => "a máquina não chega lá"
    };

    Console.WriteLine($"{graus}: {quao}");
}

char letra = 'e';
Console.WriteLine(letra is 'a' or 'e' or 'i' or 'o' or 'u');
Console.WriteLine(letra is >= 'a' and <= 'z');
Console.WriteLine(letra is not ('x' or 'y'));
```

```bash
dotnet run faixas.cs
```

```text saída
15: fria
30: morna
55: quente
95: a máquina não chega lá
True
True
True
```

Aqui as palavras são **and**, **or** e **not**, e não `&&` e `||`. A razão: você não repete a variável. `graus is >= 20 and < 40` se lê quase como português.

## Listas, com colchetes

```csharp listas.cs
Console.WriteLine(Ler(["lavar", "camisa", "40"]));
Console.WriteLine(Ler(["cancelar"]));
Console.WriteLine(Ler(["entregar", "rua", "das", "flores"]));
Console.WriteLine(Ler([]));
Console.WriteLine(Ler(["dançar"]));

static string Ler(string[] partes) => partes switch
{
    [] => "nada escrito",
    ["cancelar"] => "cancelado",
    ["lavar", var peca, var graus] => $"lavar {peca} a {graus} graus",
    ["entregar", .. var resto] => $"entregar em: {string.Join(" ", resto)}",
    [var outra, ..] => $"não conheço \"{outra}\""
};
```

```bash
dotnet run listas.cs
```

```text saída
lavar camisa a 40 graus
cancelado
entregar em: rua das flores
nada escrito
não conheço "dançar"
```

| Padrão | Combina com |
| --- | --- |
| `[]` | Sequência vazia |
| `[1, 2]` | Exatamente esses dois |
| `[_, _, _]` | Qualquer uma com três itens |
| `[var a, ..]` | Pelo menos um item. Pega o primeiro |
| `[.., var z]` | Pelo menos um. Pega o último |
| `["a", .., "z"]` | Começa com um, termina com outro |
| `["a", .. var meio]` | Começa com "a", e guarda o resto |

Os dois pontos podem aparecer **uma** vez. Funciona com arrays, `List` e textos: `"camisa" is ['c', ..]` é verdadeiro. Não funciona com `IEnumerable`, que não sabe o próprio tamanho.

Ler comandos e linhas de arquivo fica bem mais claro assim do que contando posições.

## Juntar tudo

```csharp desconto.cs
Pedido[] pedidos =
[
    new("Célia", 30, true),
    new("Beto", 30, false),
    new("Ana", 2, true),
    new("Davi", 2, false)
];

foreach (Pedido p in pedidos)
{
    decimal desconto = p switch
    {
        { Mensalista: true, Pecas: >= 20 } => 0.20m,
        { Pecas: >= 20 } => 0.10m,
        { Mensalista: true } => 0.05m,
        _ => 0m
    };

    Console.WriteLine($"{p.Cliente}: {desconto:P0}");
}

record Pedido(string Cliente, int Pecas, bool Mensalista);
```

```bash
dotnet run desconto.cs
```

```text saída
Célia: 20%
Beto: 10%
Ana: 5%
Davi: 0%
```

A tabela de descontos da Rute virou código com a mesma cara dela. De cima para baixo, da regra mais exigente para a mais frouxa.

```ramos
Padrão ou if?
Três ou mais casos sobre o mesmo valor -> switch com padrões
Preciso olhar dois níveis, com risco de null -> Padrão de propriedade
É uma condição curta entre duas variáveis -> if comum
Uma parte da regra vem do banco -> if. Padrões só aceitam constantes
```

> [!nao] Posição, para records
>
> Records e tuplas aceitam a forma com parênteses: `p is ("Célia", > 10, _)`. É curta, e depende de lembrar a ordem. Com mais de dois dados, as chaves com nomes são mais claras.

> [!atencao] not só nega o vizinho
>
> `x is not 1 or 2` **não** quer dizer "nem 1 nem 2". Lê-se "(não é 1) ou (é 2)", e isso é verdade para quase tudo, inclusive para o próprio 2. O que você quer é `x is not (1 or 2)`. Com `not` seguido de `or`, ponha sempre os parênteses.
