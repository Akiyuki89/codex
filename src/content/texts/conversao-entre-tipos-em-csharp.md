> [!definicao]
>
> **Converter** é transformar um valor de um tipo em outro: o inteiro `4` em `4.0`, o texto `"4"` no número `4`. O C# faz sozinho quando é seguro. Quando algo pode se perder, ele exige que você **peça com todas as letras**.

> [!analogia] Do balde para o copo
>
> Passar a água de um **copo** para um **balde** é tranquilo: cabe tudo. Passar do **balde** para o **copo** pode molhar o chão. Por isso o C# deixa o primeiro caso correr solto e, no segundo, pede a sua assinatura: "eu sei que pode transbordar".

```animacao
balde-para-o-copo-cs
```

## Do copo para o balde: sozinho

```csharp sobe.cs
int pecas = 4;
double medida = pecas;
decimal valor = pecas;
long contagem = pecas;

Console.WriteLine($"{medida} {valor} {contagem}");
```

```bash
dotnet run sobe.cs
```

```text saída
4 4 4
```

Todo `int` cabe em um `long`, em um `double` e em um `decimal`. Nada se perde, e nenhum símbolo foi preciso. Isso se chama conversão **implícita**.

## Do balde para o copo: com assinatura

```csharp desce.cs
double quilos = 7.9;
int inteiro = quilos;
```

```bash
dotnet run desce.cs
```

```text saída
desce.cs(2,15): error CS0266: Cannot implicitly convert type 'double' to 'int'. An explicit conversion exists (are you missing a cast?)
```

O recado pergunta: *are you missing a cast?* O **cast** é o tipo escrito entre parênteses, na frente do valor:

```csharp cast.cs
double quilos = 7.9;

Console.WriteLine((int)quilos);
Console.WriteLine(Math.Round(quilos));
Console.WriteLine((decimal)quilos);
```

```bash
dotnet run cast.cs
```

```text saída
7
8
7,9
```

O cast para `int` **cortou** o 0,9 e deu 7. Ele não arredonda. Se você quer o mais próximo, use `Math.Round`.

## Texto e número

Um texto com algarismos continua sendo texto. Nem com cast ele vira número, porque não se trata de tamanho: é preciso **ler** os algarismos. Quem lê é o `Parse`:

```csharp ler.cs
string digitado = "12";
int pecas = int.Parse(digitado);

Console.WriteLine(digitado + 1);
Console.WriteLine(pecas + 1);
```

```bash
dotnet run ler.cs
```

```text saída
121
13
```

Olhe bem as duas linhas. Com texto, o `+` **emenda** e dá `121`. Com número, **soma** e dá `13`.

E se o texto não for um número?

```csharp quebra.cs
int pecas = int.Parse("doze");
```

```bash
dotnet run quebra.cs
```

```text saída
Unhandled exception. System.FormatException: The input string 'doze' was not in a correct format.
```

O programa cai. Quando o texto vem de uma pessoa, use [TryParse](/conceitos/converter-com-tryparse-em-csharp), que responde "não deu" sem cair.

## De qualquer coisa para texto

```csharp texto.cs
int pecas = 12;
decimal preco = 9.50m;

string a = pecas.ToString();
string b = $"{pecas} peças a R$ {preco}";

Console.WriteLine(a);
Console.WriteLine(b);
```

```bash
dotnet run texto.cs
```

```text saída
12
12 peças a R$ 9,50
```

Todo valor em C# tem `ToString()`. Dentro de um texto com `$`, a conversão acontece sem você pedir.

## Resumo dos caminhos

| De | Para | Como |
| --- | --- | --- |
| `int` | `double`, `decimal`, `long` | Direto |
| `double` | `int` | `(int)x` corta; `Math.Round(x)` arredonda |
| `double` | `decimal` | `(decimal)x` |
| `string` | número | `int.Parse` ou `int.TryParse` |
| qualquer um | `string` | `ToString()` ou `$"{x}"` |
| `char` | número da tabela | `(int)'A'` |

Existe ainda a classe `Convert`, com `Convert.ToInt32` e parentes. Ela **arredonda** em vez de cortar e transforma `null` em zero:

```csharp convert.cs
Console.WriteLine(Convert.ToInt32(7.9));
Console.WriteLine((int)7.9);
Console.WriteLine(Convert.ToInt32((string?)null));
```

```bash
dotnet run convert.cs
```

```text saída
8
7
0
```

Você vai encontrar `Convert` em código antigo. Em código novo, cast e `TryParse` deixam a intenção mais clara.

> [!nao] Converter objetos
>
> Entre classes, a conversão tem outras regras e outras palavras: `is` e `as`. Elas aparecem em [pattern matching](/conceitos/pattern-matching-is-e-switch-em-csharp).

> [!atencao] O cast que transborda calado
>
> `(byte)total` com `total` valendo 300 não dá erro: dá **44**. O copo encheu, virou, e o que ficou não tem sentido. Antes de ir para um tipo menor, confira se cabe, ou peça que o C# reclame com [checked](/conceitos/estouro-de-numero-e-checked-em-csharp).
