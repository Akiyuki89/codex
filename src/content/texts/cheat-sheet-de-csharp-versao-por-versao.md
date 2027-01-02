> [!definicao]
>
> Você abriu um projeto e viu uma forma que não conhece. Ou quer usar uma, e o compilador recusa. Aqui está **quando** cada coisa chegou, com uma linha de exemplo.

> [!analogia] As reformas da casa
>
> A casa é a mesma desde 2002. Cada morador pôs uma **janela nova**. Nenhuma foi tirada. Por isso, na mesma parede, há uma janela de madeira e uma de correr, e as duas abrem.

## Qual vem com qual

| .NET | C# | Ano |
| --- | --- | --- |
| Framework 4.8 | 7.3 | 2018 |
| Core 3.1 | 8 | 2019 |
| 5 | 9 | 2020 |
| 6 | 10 | 2021 |
| 7 | 11 | 2022 |
| 8 | 12 | 2023 |
| 9 | 13 | 2024 |
| 10 | 14 | 2025 |
| 11 | 15 | 2026 |

Confira o do seu projeto:

```bash
echo '#error version' > ver.cs && dotnet build ver.cs
```

```text saída
Compiler version: '5.9.0-1.26570.119 (13555f31c663b9fca05fc48a172e8be68c334d5c)'. Language version: 14.0.
```

## As que você vai ver todo dia

| Versão | Trouxe | Exemplo |
| --- | --- | --- |
| 1 | O começo | `class`, `interface`, `foreach`, `delegate` |
| 2 | Genéricos, nulo em números | `List<int>`, `int?`, `yield return` |
| 3 | LINQ, lambda, `var` | `l.Where(x => x > 3)` |
| 4 | Argumentos com nome | `F(quantas: 3)` |
| 5 | Assíncrono | `await` |
| 6 | Interpolação, `?.`, `nameof` | `$"oi {nome}"` |
| 7.x | Tuplas, padrões, `out var` | `var (a, b) = F();` |

## Do 8 em diante

```csharp novas.cs
#:property PublishAot=false
// 8: nulo avisado, switch que devolve, índices, using sem chaves
string? talvez = null; _ = talvez?.Length;
var nome = 3 switch { > 2 => "muitas", _ => "poucas" };
int[] v = [1, 2, 3, 4]; Console.WriteLine($"8:  {nome} {v[^1]} {v[1..3].Length}");

// 9: record, with, new() sem repetir o tipo, programa sem Main
Peca p = new("camisa", 9m); Console.WriteLine($"9:  {p with { Preco = 12m }}");

// 10: record struct, namespace em uma linha, global using
Console.WriteLine($"10: {new Ponto(1, 2)}");

// 11: texto cru, required, padrões de lista, interface com operador
Console.WriteLine($"11: {"""a "b" c"""} {v is [1, .., 4]}");

// 12: construtor primário, expressões de coleção
List<int> l = [0, .. v]; Console.WriteLine($"12: {l.Count}");

// 13: params com qualquer coleção, tipo Lock
Console.WriteLine($"13: {Somar(1, 2, 3)}");

// 14: field, blocos extension, ?. antes do =
var c = new Cesto { Pecas = -5 }; Cesto? nada = null; nada?.Pecas = 3;
Console.WriteLine($"14: {c.Pecas} {v.Vazio}");

static int Somar(params ReadOnlySpan<int> n) { var s = 0; foreach (var x in n) s += x; return s; }
record Peca(string Nome, decimal Preco);
record struct Ponto(int X, int Y);
class Cesto { public int Pecas { get; set => field = Math.Max(0, value); } }
static class Extras { extension<T>(T[] a) { public bool Vazio => a.Length == 0; } }
```

O resultado:

```text saída
8:  muitas 4 2
9:  Peca { Nome = camisa, Preco = 12 }
10: Ponto { X = 1, Y = 2 }
11: a "b" c True
12: 5
13: 6
14: 0 False
```

O C# 15, do .NET 11, trouxe as **uniões**: um valor que é um tipo **ou** outro, com o compilador cobrando todos os casos. Veja em [o que mudou](/conceitos/o-que-mudou-do-csharp-1-ao-csharp-15).

## Traduzir código antigo

| Antes | Hoje |
| --- | --- |
| `string.Format("oi {0}", n)` | `$"oi {n}"` |
| `if (x != null) x.F();` | `x?.F();` |
| `x == null ? y : x` | `x ?? y` |
| `new List<int> { 1, 2 }` | `[1, 2]` |
| `namespace A { … }` | `namespace A;` |
| `private readonly IX _x; ctor…` | Construtor primário |
| `"{ \"a\": 1 }"` | `"""{ "a": 1 }"""` |

> [!nao] LangVersion
>
> Dá para escrever `<LangVersion>latest</LangVersion>` em um projeto antigo. Algumas coisas funcionam, e outras **compilam e quebram**, porque pedem peças que o .NET velho não tem. A Microsoft não dá suporte a essa mistura.

> [!atencao] Não troque tudo
>
> Código antigo que funciona não precisa de janela nova. Atualize a forma quando já estiver mexendo ali, em uma mudança separada.
