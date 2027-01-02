> [!definicao]
>
> **Matemática genérica** é poder escrever `a + b` quando `a` e `b` são de um tipo `T` em aberto. Ela funciona porque todos os números do .NET cumprem um mesmo contrato, **INumber<T>**, que promete os sinais de conta.

> [!analogia] A receita em medidas
>
> A receita da goma diz: "**duas partes de água para uma de amido**". Não diz copos nem baldes. Quem faz em casa usa xícara. A lavanderia usa balde. A conta é a mesma, e o resultado também. Se a receita dissesse "duas xícaras", a lavanderia precisaria de outra folha, idêntica, com a palavra trocada.

```animacao
duas-partes-de-agua-cs
```

## A mesma conta, quatro vezes

Antes de 2022, somar uma lista genérica não era possível. Quem olhasse o código de `Sum` no próprio .NET via uma versão para `int`, outra para `long`, outra para `double`, outra para `decimal`.

Hoje:

```csharp somar.cs
using System.Numerics;

Console.WriteLine(Somar([4, 2, 7]));
Console.WriteLine(Somar([9.50m, 12m]));
Console.WriteLine(Somar([0.5, 0.25]));

static T Somar<T>(IEnumerable<T> valores) where T : INumber<T>
{
    T total = T.Zero;
    foreach (T v in valores) total += v;
    return total;
}
```

```bash
dotnet run somar.cs
```

```text saída
13
21,50
0,75
```

- `where T : INumber<T>` é a [exigência](/conceitos/restricoes-de-genericos-em-csharp): só números.
- `T.Zero` é o zero daquele tipo. É um membro `static` cobrado pela [interface](/conceitos/membros-padrao-e-estaticos-em-interfaces-em-csharp).
- `+=` funciona porque o contrato promete o operador.

## Misturar com números comuns

Dentro do método, `T` não é `int` nem `decimal`. Um `2` escrito no código precisa ser convertido:

```csharp media.cs
using System.Numerics;

Console.WriteLine(Media([9.50m, 12m, 45m]));
Console.WriteLine(Media([1, 2, 4]));
Console.WriteLine(Limitar(120, 20, 90));

static T Media<T>(IReadOnlyList<T> valores) where T : INumber<T>
{
    T total = T.Zero;
    foreach (T v in valores) total += v;
    return total / T.CreateChecked(valores.Count);
}

static T Limitar<T>(T valor, T minimo, T maximo) where T : INumber<T>
    => T.Min(T.Max(valor, minimo), maximo);
```

```bash
dotnet run media.cs
```

```text saída
22,166666666666666666666666667
2
90
```

Repare na segunda linha: a média de 1, 2 e 4 deu 2, porque com `int` a divisão corta. O método é um só, mas **cada tipo segue as regras dele**.

Há três conversões, para quando o número não cabe:

```csharp cabe.cs
Console.WriteLine(byte.CreateSaturating(300));
Console.WriteLine(byte.CreateTruncating(300));

try { Console.WriteLine(byte.CreateChecked(300)); }
catch (OverflowException) { Console.WriteLine("300 não cabe em um byte"); }
```

```bash
dotnet run cabe.cs
```

```text saída
255
44
300 não cabe em um byte
```

| Método | Quando não cabe |
| --- | --- |
| `CreateChecked` | Lança erro. É o mais seguro |
| `CreateSaturating` | Para no limite, como um copo cheio |
| `CreateTruncating` | Dá a volta, como um contador |

## Contratos mais estreitos

`INumber<T>` é o completo. Há pedaços menores, para quando se precisa de menos:

| Contrato | Promete |
| --- | --- |
| `IAdditionOperators<T, T, T>` | Só o `+` |
| `IBinaryInteger<T>` | Inteiros: também `%`, bits e deslocamento |
| `IFloatingPoint<T>` | Com vírgula: também arredondar |
| `INumber<T>` | Conta, comparação e leitura de texto |

Os seus tipos podem cumprir os menores. Um `Dinheiro` com `+` e um zero já entra em uma soma genérica:

```csharp dinheiro.cs
using System.Numerics;

Console.WriteLine(Somar<Dinheiro>([new(38m), new(8m)]));

static T Somar<T>(IEnumerable<T> valores)
    where T : IAdditionOperators<T, T, T>, IAdditiveIdentity<T, T>
{
    T total = T.AdditiveIdentity;
    foreach (T v in valores) total += v;
    return total;
}

readonly record struct Dinheiro(decimal Valor)
    : IAdditionOperators<Dinheiro, Dinheiro, Dinheiro>, IAdditiveIdentity<Dinheiro, Dinheiro>
{
    public static Dinheiro AdditiveIdentity => new(0m);
    public static Dinheiro operator +(Dinheiro a, Dinheiro b) => new(a.Valor + b.Valor);
    public override string ToString() => $"R$ {Valor:N2}";
}
```

```bash
dotnet run dinheiro.cs
```

```text saída
R$ 46,00
```

`AdditiveIdentity` é o nome elegante do zero: o valor que, somado, não muda nada. Exigir só o que se usa deixou o `Dinheiro` entrar sem ter de prometer multiplicação.

```ramos
Preciso disto?
Escrevo uma biblioteca de estatística, gráficos ou jogos -> Sim
Tenho o mesmo cálculo copiado para int e double -> Sim
Somo os valores de uma lista de pedidos -> Não. Sum do LINQ
Calculo o preço de um pedido -> Não. decimal, direto
```

> [!nao] E o custo?
>
> Para tipos por valor, o .NET gera uma versão da conta para cada um, e o resultado costuma ser tão rápido quanto o método escrito à mão para aquele tipo.

> [!atencao] double entrando pela porta dos fundos
>
> Um método de cálculo que aceita qualquer `INumber<T>` aceita `double` também, e aí o preço ganha erros de arredondamento, como mostra [quando usar decimal](/conceitos/tipos-numericos-e-quando-usar-decimal-em-csharp). Para dinheiro, o tipo **faz parte da regra**. Não o deixe em aberto.
