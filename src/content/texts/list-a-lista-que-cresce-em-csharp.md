> [!definicao]
>
> Uma **List** é uma fila de itens do mesmo tipo que **cresce e encolhe** conforme você precisa. Escreve-se `List<string>`: o tipo dos itens vai entre os sinais de menor e maior.

> [!analogia] O varal de corda comprida
>
> O varal do quintal começa com lugar para quatro peças. Encheu? Rute não recusa roupa: troca por uma corda com o **dobro** do tamanho, passa as peças para ela e continua pendurando. Quem só pendura nem percebe a troca. Pôr uma peça na **ponta** é rápido. Enfiar uma **no meio** obriga a empurrar todas as outras.

```animacao
varal-que-dobra-de-tamanho-cs
```

## Acrescentar e tirar

```csharp varal.cs
List<string> varal = ["camisa", "calça"];

varal.Add("meia");
varal.Insert(0, "lençol");
Console.WriteLine(string.Join(", ", varal));

varal.Remove("calça");
varal.RemoveAt(0);
Console.WriteLine(string.Join(", ", varal));
Console.WriteLine(varal.Count);
```

```bash
dotnet run varal.cs
```

```text saída
lençol, camisa, calça, meia
camisa, meia
2
```

| Ferramenta | O que faz |
| --- | --- |
| `Add(x)` | Põe no fim |
| `AddRange(outros)` | Põe vários no fim |
| `Insert(pos, x)` | Põe em uma posição e empurra o resto |
| `Remove(x)` | Tira o **primeiro** igual. Devolve `true` se achou |
| `RemoveAt(pos)` | Tira pela posição |
| `RemoveAll(regra)` | Tira todos os que servem |
| `Clear()` | Esvazia |

O tamanho aqui é **`Count`**. Em arrays e textos é `Length`. Todo mundo troca os dois no começo, e o editor corrige.

## Ler, trocar, procurar

```csharp procurar.cs
List<string> varal = ["camisa", "meia", "lençol"];

Console.WriteLine(varal[1]);
varal[1] = "meia azul";

Console.WriteLine(varal.Contains("lençol"));
Console.WriteLine(varal.IndexOf("lençol"));
Console.WriteLine(varal.Find(p => p.StartsWith("meia")));
Console.WriteLine(varal.Exists(p => p.Length > 20));
```

```bash
dotnet run procurar.cs
```

```text saída
meia
True
2
meia azul
False
```

As posições funcionam como no array: começam no zero, e passar do fim dá erro. O `p => ...` é uma pergunta feita para cada item. Lê-se "para cada `p`, ele começa com *meia*?".

`Find` devolve `null` quando não acha um texto ou objeto. Com números, devolve `0`, o que engana.

## Ordenar

```csharp ordenar.cs
List<int> pesos = [7, 3, 9];
pesos.Sort();
Console.WriteLine(string.Join(" ", pesos));

List<string> nomes = ["Davi", "Ana", "Beto"];
var ordenados = nomes.Order().ToList();

Console.WriteLine(string.Join(" ", ordenados));
Console.WriteLine(string.Join(" ", nomes));
```

```bash
dotnet run ordenar.cs
```

```text saída
3 7 9
Ana Beto Davi
Davi Ana Beto
```

`Sort` reorganiza a **própria** lista. `Order` devolve outra, e a original fica como estava. Para ordenar por um dado do objeto, como o preço, veja [OrderBy](/conceitos/where-select-e-orderby-em-csharp).

## A corda que dobra

Por dentro, a `List` usa um array. `Capacity` é o tamanho da corda, e `Count`, quantas peças há:

```csharp capacidade.cs
List<int> varal = [];
int antes = -1;

for (int i = 1; i <= 20; i++)
{
    varal.Add(i);
    if (varal.Capacity != antes)
    {
        antes = varal.Capacity;
        Console.WriteLine($"com {varal.Count,2} itens, capacidade {antes}");
    }
}
```

```bash
dotnet run capacidade.cs
```

```text saída
com  1 itens, capacidade 4
com  5 itens, capacidade 8
com  9 itens, capacidade 16
com 17 itens, capacidade 32
```

Quatro, oito, dezesseis, trinta e dois. Como dobra, as trocas ficam cada vez mais raras. Se você já sabe que virão 10 mil itens, diga no começo, e não haverá troca nenhuma: `new List<int>(10_000)`.

## O que é rápido e o que é lento

| Operação | Custo |
| --- | --- |
| Ler `lista[i]` | Imediato |
| `Add` no fim | Imediato, quase sempre |
| `Insert` ou `RemoveAt` no começo | Empurra todos |
| `Contains`, `IndexOf`, `Find` | Olha um por um |

Com cem itens, nada disso importa. Com cem mil e um laço em volta, importa muito.

> [!nao] E o ArrayList?
>
> É a lista de antes de 2005, sem tipo definido: cabia qualquer coisa misturada. Aparece em código antigo. Não use em código novo.

> [!atencao] Remover andando para a frente
>
> Em um `for` crescente, ao tirar o item 2, o 3 vira 2, e o laço já foi para o 3: um item escapa sem ser visto. Ande de trás para a frente, com `i--`, ou use `RemoveAll`.
