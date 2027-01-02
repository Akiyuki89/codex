> [!definicao]
>
> **Sobrecarregar um operador** é dizer o que um sinal, como `+` ou `>`, faz com um tipo **seu**. Por baixo é um método comum, com a palavra **operator** no lugar do nome.

> [!analogia] O pote de moedas
>
> Dois potes de moedas **somados** dão um pote maior. Todo mundo entende, sem explicação. Um pote **maior que** outro também faz sentido. Agora, um pote **vezes** outro pote? Não quer dizer nada. Os sinais só ajudam quando quem lê já sabe a resposta. Se precisar de legenda, escreva um método com nome.

```animacao
dois-potes-de-moedas-cs
```

## Um tipo para dinheiro

Somar reais com dólares por engano é um erro caro. Um tipo próprio evita:

```csharp dinheiro.cs
Dinheiro lavagem = new(38m, "BRL");
Dinheiro entrega = new(8m, "BRL");

Dinheiro total = lavagem + entrega;
Console.WriteLine(total);
Console.WriteLine(total * 2);

total += entrega;
Console.WriteLine(total);

readonly record struct Dinheiro(decimal Valor, string Moeda)
{
    public static Dinheiro operator +(Dinheiro a, Dinheiro b)
    {
        if (a.Moeda != b.Moeda)
            throw new InvalidOperationException($"Não somo {a.Moeda} com {b.Moeda}");

        return a with { Valor = a.Valor + b.Valor };
    }

    public static Dinheiro operator *(Dinheiro a, int vezes) => a with { Valor = a.Valor * vezes };

    public override string ToString() => $"{Valor:N2} {Moeda}";
}
```

```bash
dotnet run dinheiro.cs
```

```text saída
46,00 BRL
92,00 BRL
54,00 BRL
```

- O método é `public static` e recebe os dois lados do sinal.
- Ele devolve um valor **novo**. Os potes originais ficam como estavam.
- `total += entrega` funcionou sem escrever mais nada: o C# lê `total = total + entrega`.
- A multiplicação é por um `int`. Dinheiro vezes dinheiro não existe, e quem tentar leva erro de compilação.

O `a with { ... }` faz uma [cópia com uma mudança](/conceitos/copia-com-with-em-csharp).

## A ordem dos lados

`total * 2` e `2 * total` são duas contas diferentes para o compilador:

```csharp ordem.cs
Console.WriteLine(2 * new Baldes(3));

readonly record struct Baldes(int Quantos)
{
    public static Baldes operator *(Baldes b, int vezes) => new(b.Quantos * vezes);
}
```

```bash
dotnet run ordem.cs
```

```text saída
ordem.cs(1,19): error CS0019: Operator '*' cannot be applied to operands of type 'int' and 'Baldes'
```

Se quiser os dois, escreva o segundo repassando ao primeiro: `operator *(int vezes, Baldes b) => b * vezes`.

## Comparar e ordenar

```csharp comparar.cs
Peso cesto = new(4200);
Peso limite = new(5000);

Console.WriteLine(cesto > limite ? "Divida o cesto" : "Cabe na máquina");

Peso[] pesos = [new(900), new(300), new(600)];
Array.Sort(pesos);
Console.WriteLine(string.Join(", ", pesos));

readonly record struct Peso(int Gramas) : IComparable<Peso>
{
    public int CompareTo(Peso outro) => Gramas.CompareTo(outro.Gramas);

    public static bool operator >(Peso a, Peso b) => a.CompareTo(b) > 0;
    public static bool operator <(Peso a, Peso b) => a.CompareTo(b) < 0;
    public static bool operator >=(Peso a, Peso b) => a.CompareTo(b) >= 0;
    public static bool operator <=(Peso a, Peso b) => a.CompareTo(b) <= 0;

    public override string ToString() => $"{Gramas} g";
}
```

```bash
dotnet run comparar.cs
```

```text saída
Cabe na máquina
300 g, 600 g, 900 g
```

`CompareTo` devolve um número negativo, zero ou positivo: antes, igual, depois. Quem ordena usa esse método. Os quatro sinais só repassam a ele, e assim a regra mora em um lugar.

## Quais sinais aceitam

| Sinal | Dá para definir? | Observação |
| --- | --- | --- |
| `+ - * / %` | Sim | |
| `== !=` | Sim, em par | Junto com [Equals e GetHashCode](/conceitos/igualdade-equals-gethashcode-em-csharp) |
| `< >` e `<= >=` | Sim, em par | |
| `++ --` e `-x` | Sim | |
| `+=` e parecidos | Vêm de graça com o sinal base | Desde o C# 14, também podem ter versão própria |
| `=`, `.`, `?:`, `??` | Não | |
| `&&` e o "ou" de duas barras | Não diretamente | |
| `[ ]` | Não com `operator` | Use um [indexador](/conceitos/indexadores-em-csharp) |

## O += próprio do C# 14

Para objetos grandes, criar um novo a cada `+=` custa memória. O C# 14 permite um `+=` que altera o próprio objeto:

```csharp acumular.cs
Cesto c = new();
c += "camisa";
c += "meia";
Console.WriteLine(c.Pecas.Count);

class Cesto
{
    public List<string> Pecas { get; } = [];
    public void operator +=(string peca) => Pecas.Add(peca);
}
```

```bash
dotnet run acumular.cs
```

```text saída
2
```

Ele não é `static` e não devolve nada. É um recurso para bibliotecas de cálculo. Em código comum, `Pecas.Add` diz melhor o que acontece.

```ramos
Vale um operador?
O sinal tem um sentido que todos conhecem: dinheiro, peso, vetor -> Sim
Preciso explicar o que o + faz -> Não. Um método com nome
São entidades: cliente + pedido -> Não
```

> [!nao] Tipos do .NET que fazem isso
>
> `DateTime - DateTime` dá um `TimeSpan`. `TimeSpan * 2` dobra a duração. Duas strings com `+` viram uma. Você já usava operadores sobrecarregados.

> [!atencao] == null dentro do próprio ==
>
> Em um tipo com `==` próprio, escreva `x is null`, e não `x == null`, dentro do próprio operador. `x == null` chamaria o operador de novo, que chamaria de novo, até o programa cair por falta de pilha. O `is null` nunca passa pelo seu código.
