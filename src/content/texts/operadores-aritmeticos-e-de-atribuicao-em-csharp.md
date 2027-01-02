> [!definicao]
>
> Um **operador** é um sinal que faz algo com os valores ao lado dele. Os **aritméticos** fazem contas. Os de **atribuição** guardam o resultado em uma variável.

> [!analogia] Camisas em caixas
>
> São 10 camisas para entregar em caixas de 4. Quantas caixas **cheias**? Duas. Quantas camisas **sobram** fora? Duas. Ninguém pensa em "duas caixas e meia", porque não se corta caixa. Essas duas perguntas são dois operadores: `/` responde quantas caixas, e `%` responde quantas sobram.

```animacao
camisas-em-caixas-de-quatro-cs
```

## As cinco contas

```csharp contas.cs
int camisas = 10;
int porCaixa = 4;

Console.WriteLine(camisas + porCaixa);
Console.WriteLine(camisas - porCaixa);
Console.WriteLine(camisas * porCaixa);
Console.WriteLine(camisas / porCaixa);
Console.WriteLine(camisas % porCaixa);
```

```bash
dotnet run contas.cs
```

```text saída
14
6
40
2
2
```

As duas últimas são as da analogia: 2 caixas cheias e 2 camisas de sobra.

## A divisão que engana

Com dois **inteiros**, o resultado é inteiro, e o que passou da vírgula some. Para ter as casas, um dos lados precisa ser `decimal` ou `double`:

```csharp dividir.cs
Console.WriteLine(10 / 4);
Console.WriteLine(10 / 4m);

int acertos = 7;
int perguntas = 9;
Console.WriteLine(acertos / perguntas * 100);
Console.WriteLine(acertos * 100m / perguntas);
```

```bash
dotnet run dividir.cs
```

```text saída
2
2,5
0
77,777777777777777777777777778
```

O terceiro resultado é `0`! Primeiro foi feito `7 / 9`, que em inteiros dá zero. Zero vezes cem é zero. Porcentagem zerada em um relatório quase sempre é isso.

## Para que serve o resto

`%` responde muitas perguntas do dia a dia:

```csharp resto.cs
int pedido = 1234;

Console.WriteLine(pedido % 2 == 0);
Console.WriteLine(pedido % 10);

int minutos = 135;
Console.WriteLine($"{minutos / 60}h{minutos % 60}");
```

```bash
dotnet run resto.cs
```

```text saída
True
4
2h15
```

- Resto 0 na divisão por 2: o número é **par**.
- Resto na divisão por 10: o **último algarismo**.
- `/ 60` e `% 60`: horas e minutos.

## Quem é calculado primeiro

Igual à escola: `*`, `/` e `%` antes de `+` e `-`. No empate, da esquerda para a direita.

```csharp ordem.cs
Console.WriteLine(2 + 3 * 4);
Console.WriteLine((2 + 3) * 4);
```

```bash
dotnet run ordem.cs
```

```text saída
14
20
```

Ponha parênteses mesmo quando não precisa, se ajudar quem lê.

## Mudar o valor de uma variável

| Atalho | O mesmo que |
| --- | --- |
| `total += 5` | `total = total + 5` |
| `total -= 5` | `total = total - 5` |
| `total *= 2` | `total = total * 2` |
| `total /= 2` | `total = total / 2` |
| `pecas++` | `pecas = pecas + 1` |
| `pecas--` | `pecas = pecas - 1` |

O `++` tem duas posições, e a diferença só aparece se você usar o valor **na mesma linha**:

```csharp mais.cs
int senha = 7;

Console.WriteLine(senha++);
Console.WriteLine(senha);
Console.WriteLine(++senha);
```

```bash
dotnet run mais.cs
```

```text saída
7
8
9
```

Com o `++` **depois**, a linha usa o valor antigo e só então soma. Com ele **antes**, soma primeiro. Para não tropeçar, deixe o `++` sozinho em uma linha.

## Contas que não têm sinal

Estão na caixa de ferramentas `Math`:

| Conta | Como |
| --- | --- |
| Potência: 2 elevado a 10 | `Math.Pow(2, 10)` |
| Raiz quadrada | `Math.Sqrt(81)` |
| Sem o sinal de menos | `Math.Abs(-5)` |
| O maior de dois | `Math.Max(a, b)` |
| Arredondar | `Math.Round(x, 2)` |
| Sempre para cima | `Math.Ceiling(x)` |
| Sempre para baixo | `Math.Floor(x)` |

Quantas caixas preciso para levar **todas** as camisas, mesmo com a última incompleta?

```csharp caixas.cs
Console.WriteLine(Math.Ceiling(10 / 4m));
```

```bash
dotnet run caixas.cs
```

```text saída
3
```

> [!nao] Dividir por zero
>
> Com `int` e `decimal`, o programa cai com `DivideByZeroException`. Com `double` ele não cai: o resultado é `∞`, infinito, que segue contaminando as contas. Confira o divisor antes.

> [!atencao] ^ não é potência
>
> Em muitas calculadoras, `2^3` é 8. Em C#, `^` é um [operador de bits](/conceitos/operadores-de-bits-em-csharp), e `2 ^ 3` dá `1`, sem erro nenhum para avisar.
