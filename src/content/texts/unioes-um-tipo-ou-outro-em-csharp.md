> [!definicao]
>
> Uma **união** é um tipo cujo valor é **um entre vários tipos combinados**. Um pagamento foi aprovado, com um valor, **ou** recusado, com um motivo. Nunca os dois, nunca nenhum. Desde o C# 15 há uma palavra para isso: **union**.

> [!analogia] O envelope do exame
>
> O laboratório entrega um **envelope fechado**. Dentro há uma folha, e ela é de um destes três modelos: "normal", "alterado, com a lista do que fazer" ou "amostra insuficiente, volte terça". Não existe um quarto modelo. Quem abre sabe que precisa estar pronto para os **três**. Se o laboratório criar mais um, tem de avisar todo mundo que abre envelopes.

```animacao
envelope-do-exame-cs
```

## O jeito que deixa furo

Sem união, costuma-se fazer uma classe com tudo:

```csharp
class Resultado
{
    public bool Aprovado { get; set; }
    public decimal? Valor { get; set; }
    public string? Motivo { get; set; }
}
```

O que significa `Aprovado = true` **com** um motivo? E `false` sem motivo nenhum? O tipo permite quatro combinações, e só duas fazem sentido. As outras duas um dia aparecem.

## Com union

```csharp pagamento.cs
Resultado r = new Recusado("cartão vencido");
Console.WriteLine(Dizer(r));
Console.WriteLine(Dizer(new Aprovado(38m)));

static string Dizer(Resultado resultado) => resultado switch
{
    Aprovado a => $"recebi R$ {a.Valor:N2}",
    Recusado x => $"não passou: {x.Motivo}"
};

record Aprovado(decimal Valor);
record Recusado(string Motivo);

union Resultado(Aprovado, Recusado);
```

```bash
dotnet run pagamento.cs
```

```text saída
não passou: cartão vencido
recebi R$ 38,00
```

- `union Resultado(Aprovado, Recusado);` lista os tipos possíveis.
- Um `Aprovado` ou um `Recusado` entra em um `Resultado` sem conversão escrita.
- O `switch` trata os dois e **não tem** o caso `_`.

Este exemplo pede o SDK do .NET 11.

## O compilador faz a conta

Rute passa a aceitar fiado. Entra um terceiro tipo, e alguém esquece um `switch`:

```csharp esqueceu.cs
Console.WriteLine(Dizer(new Aprovado(38m)));

static string Dizer(Resultado resultado) => resultado switch
{
    Aprovado a => $"recebi R$ {a.Valor:N2}",
    Recusado x => $"não passou: {x.Motivo}"
};

record Aprovado(decimal Valor);
record Recusado(string Motivo);
record Fiado(DateOnly Ate);

union Resultado(Aprovado, Recusado, Fiado);
```

```bash
dotnet run esqueceu.cs
```

```text saída
esqueceu.cs(3,55): warning CS8509: The switch expression does not handle all possible values of its input type (it is not exhaustive). For example, the pattern 'Fiado' is not covered.
recebi R$ 38,00
```

Ele aponta a linha e diz qual ficou de fora: `Fiado`. Em um sistema com quarenta `switch`, essa lista de avisos é o roteiro do trabalho. Com um `_ =>`, o esquecimento passaria calado.

## Dentro da união

```csharp codigo.cs
Codigo a = "A17";
Codigo b = 42;

Console.WriteLine(a.EhTexto);
Console.WriteLine(b.Value);

if (b is int numero) Console.WriteLine(numero + 1);

Codigo vazio = default;
Console.WriteLine(vazio is null);

union Codigo(string, int)
{
    public bool EhTexto => this is string;
}
```

```bash
dotnet run codigo.cs
```

```text saída
True
42
43
True
```

Os casos podem ser tipos comuns, como `string` e `int`. O corpo aceita métodos e propriedades calculadas, mas não campos. E `Value` mostra o que há dentro, como `object`.

A última linha pede atenção. Por baixo, a união é um [struct](/conceitos/struct-e-quando-usar-em-csharp), e todo struct tem um valor padrão. O da união é **vazio**. Ele aparece em arrays e em campos que ninguém preencheu. Se isso pode chegar ao seu `switch`, trate também o caso `null`.

## closed: a outra forma

Quando os casos já são uma **família**, com dados comuns, a palavra é [closed](/conceitos/sealed-fechar-a-familia-em-csharp), também do C# 15. Só o mesmo projeto pode herdar, e o `switch` ganha a mesma conferência.

| | `union` | `closed` |
| --- | --- | --- |
| Os casos | Tipos sem parentesco, até `int` e `string` | Filhos da mesma base |
| Dados em comum | Não | Ficam na base |
| Um tipo em duas listas | Pode | Não: uma base só |
| Por baixo | Um struct com o valor dentro | Herança comum |

## No .NET 10

Lá não existem as duas palavras. O costume é uma base que só aceita filhos escritos dentro dela:

```csharp antes.cs
using System.Diagnostics;

Resultado r = new Resultado.Aprovado(38m);

string texto = r switch
{
    Resultado.Aprovado a => $"recebi {a.Valor:N2}",
    Resultado.Recusado x => x.Motivo,
    _ => throw new UnreachableException()
};

Console.WriteLine(texto);

abstract record Resultado
{
    private Resultado() { }

    public sealed record Aprovado(decimal Valor) : Resultado;
    public sealed record Recusado(string Motivo) : Resultado;
}
```

```bash
dotnet run antes.cs
```

```text saída
recebi 38,00
```

Com o construtor `private`, ninguém de fora herda. Falta a conferência: o compilador não conta os casos, e por isso o `_` continua ali, com um erro que "nunca acontece". Funciona bem, e é o que você vai encontrar em muito código.

```ramos
enum, união ou herança?
As opções só têm nome -> enum
Cada opção tem dados diferentes -> union, ou records com uma base
Cada opção tem comportamento próprio, e surgem novas -> Interface, com uma classe para cada
```

> [!nao] Outras linguagens
>
> Em Rust isso se chama `enum`, em Kotlin, `sealed class`, e em TypeScript, tipo união. Pessoas que vêm de lá pediram o recurso ao C# por anos, com o nome de *discriminated union*.

> [!atencao] O caso coringa que apaga o aviso
>
> Ao fazer `switch` sobre uma união, resista ao `_ => ...` no fim. Ele funciona hoje e desliga a proteção para sempre: o próximo caso novo cairá nele sem ninguém saber. Para o vazio, escreva `null => ...`, que não esconde os outros.
