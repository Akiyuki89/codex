> [!definicao]
>
> Um **array** é uma fila de lugares lado a lado, todos do mesmo tipo e cada um com um **número**. O tamanho é escolhido na criação e **não muda** mais.

> [!analogia] O escaninho de cinco vãos
>
> Atrás do balcão há um móvel de madeira com **cinco vãos**, numerados. Em cada um cabe um pacote pronto. Para pegar o do vão 3, a mão vai direto, sem olhar os outros. Chegou um sexto pacote? Não tem conversa: o móvel tem cinco vãos. Ou se **troca** um pacote, ou se compra outro móvel.

```animacao
escaninho-de-cinco-vaos-cs
```

## Criar e usar

```csharp vaos.cs
string[] vaos = ["Célia", "Beto", "Ana"];

Console.WriteLine(vaos[0]);
Console.WriteLine(vaos[2]);
Console.WriteLine(vaos.Length);

vaos[1] = "Davi";
Console.WriteLine(string.Join(", ", vaos));
```

```bash
dotnet run vaos.cs
```

```text saída
Célia
Ana
3
Célia, Davi, Ana
```

- `string[]` é "fila de textos". Os colchetes vêm depois do tipo.
- `vaos[0]` é o **primeiro**. A contagem começa no zero.
- `Length` diz quantos lugares há.

Com três itens, as posições são 0, 1 e 2. Por isso a última é sempre `Length - 1`.

## Criar vazio

Quando ainda não há valores, diga só o tamanho:

```csharp vazio.cs
int[] pecasPorDia = new int[5];
pecasPorDia[0] = 12;

Console.WriteLine(string.Join(" ", pecasPorDia));

string[] nomes = new string[2];
Console.WriteLine(nomes[0] is null);
```

```bash
dotnet run vazio.cs
```

```text saída
12 0 0 0 0
True
```

Os lugares não ficam sem nada: recebem o **valor padrão** do tipo. Número vira `0`, `bool` vira `false`, texto e objeto viram `null`. Cuidado com o segundo caso, porque o compilador não avisa.

## Fora dos limites

```csharp fora.cs
string[] vaos = ["Célia", "Beto", "Ana"];
Console.WriteLine(vaos[3]);
```

```bash
dotnet run fora.cs
```

```text saída
Unhandled exception. System.IndexOutOfRangeException: Index was outside the bounds of the array.
```

Não existe vão 3. O .NET confere **toda** leitura e para na hora. Em C ou C++, o programa leria o que estivesse ao lado na memória e seguiria com lixo.

## Percorrer

```csharp semana.cs
int[] pecas = [12, 8, 15, 9, 21];

foreach (int p in pecas) Console.Write($"{p} ");
Console.WriteLine();

for (int i = 0; i < pecas.Length; i++)
{
    pecas[i] += 1;
}

Console.WriteLine(string.Join(" ", pecas));
```

```bash
dotnet run semana.cs
```

```text saída
12 8 15 9 21 
13 9 16 10 22
```

Para só olhar, `foreach`. Para **trocar** valores, `for`, porque é preciso a posição.

## Ferramentas prontas

```csharp ferramentas.cs
int[] pecas = [12, 8, 15];

Array.Sort(pecas);
Console.WriteLine(string.Join(" ", pecas));

Array.Reverse(pecas);
Console.WriteLine(string.Join(" ", pecas));

Console.WriteLine(Array.IndexOf(pecas, 8));
Console.WriteLine($"{pecas.Sum()} {pecas.Max()} {pecas.Average():N1}");
```

```bash
dotnet run ferramentas.cs
```

```text saída
8 12 15
15 12 8
2
35 15 11,7
```

`Sort` e `Reverse` mexem no **próprio** array. `IndexOf` devolve `-1` se não achar. Os três últimos vêm do [LINQ](/conceitos/o-que-e-linq).

## Duas dimensões

Uma **matriz** tem linhas e colunas, como uma planilha:

```csharp matriz.cs
int[,] turnos =
{
    { 12, 8 },
    { 15, 9 },
    { 21, 4 }
};

Console.WriteLine(turnos[1, 0]);
Console.WriteLine($"{turnos.GetLength(0)} dias, {turnos.GetLength(1)} turnos");

int[][] semanas = [[1, 2, 3], [4, 5]];
Console.WriteLine(semanas[1].Length);
```

```bash
dotnet run matriz.cs
```

```text saída
15
3 dias, 2 turnos
2
```

- `int[,]` é um retângulo: todas as linhas têm o mesmo tamanho.
- `int[][]` é um array **de arrays**: cada linha pode ter um tamanho.

O primeiro índice é a linha, e o segundo é a coluna.

```ramos
Array ou List?
Sei o tamanho, e ele não muda -> Array
Vou acrescentar e tirar itens -> List
Uma biblioteca pede ou devolve array -> Array
Não sei -> List
```

> [!nao] Redimensionar?
>
> Existe `Array.Resize`, que parece esticar o móvel. Por trás, ele compra um **novo**, copia tudo e joga o antigo fora. Se você precisa disso com frequência, o que você quer é uma `List`.

> [!atencao] O = copia a chave, e não os vãos
>
> `int[] b = a;` faz os dois nomes apontarem para o mesmo móvel, e mexer em `b` muda `a`. Para uma cópia de verdade, `int[] b = [.. a];`. A razão está em [valor e referência](/conceitos/tipos-por-valor-e-por-referencia-em-csharp).
