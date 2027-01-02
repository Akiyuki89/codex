> [!definicao]
>
> Um **índice** diz uma posição, e com `^` ele conta **de trás para a frente**. Um **intervalo**, escrito `começo..fim`, recorta um **trecho** de uma vez.

> [!analogia] A fita métrica
>
> Para cortar tecido, a costureira estica a **fita métrica**. Os números marcam os **riscos**, e não os pedaços: do risco 1 ao risco 3 há **dois** palmos de pano. Se ela quer a ponta final, não mede a peça toda: vira a fita e conta **a partir da outra ponta**. O `1..3` são dois riscos. O `^1` é a fita virada.

```animacao
fita-metrica-virada-cs
```

## O último, sem conta

```csharp ultimo.cs
string[] fila = ["Célia", "Beto", "Ana", "Davi"];

Console.WriteLine(fila[fila.Length - 1]);
Console.WriteLine(fila[^1]);
Console.WriteLine(fila[^2]);
```

```bash
dotnet run ultimo.cs
```

```text saída
Davi
Davi
Ana
```

`^1` é o último, e `^2`, o penúltimo. Não existe `^0` para ler: ele é o risco **depois** do último item, e dá erro.

## Recortar um trecho

```csharp trecho.cs
string[] fila = ["Célia", "Beto", "Ana", "Davi", "Eva"];

Console.WriteLine(string.Join(", ", fila[1..3]));
Console.WriteLine(string.Join(", ", fila[..2]));
Console.WriteLine(string.Join(", ", fila[2..]));
Console.WriteLine(string.Join(", ", fila[^2..]));
Console.WriteLine(string.Join(", ", fila[1..^1]));
```

```bash
dotnet run trecho.cs
```

```text saída
Beto, Ana
Célia, Beto
Ana, Davi, Eva
Davi, Eva
Beto, Ana, Davi
```

| Escrita | Em português |
| --- | --- |
| `[1..3]` | Da posição 1 até **antes** da 3 |
| `[..2]` | Os dois primeiros |
| `[2..]` | Pula dois e pega o resto |
| `[^2..]` | Os dois últimos |
| `[1..^1]` | Tudo, menos as pontas |

## Por que o fim não entra?

Veja os riscos da fita e os itens entre eles:

```text
riscos   0       1      2     3      4     5
         | Célia | Beto | Ana | Davi | Eva |
do fim  ^5      ^4     ^3    ^2     ^1    ^0
```

De `1` a `3` ficam Beto e Ana. Duas vantagens:

- a quantidade é uma subtração: 3 - 1 = 2 itens;
- trechos se encaixam sem repetir: `[..2]` e `[2..]` juntos dão a fila inteira.

## Em textos

Uma `string` também se recorta:

```csharp etiqueta.cs
string etiqueta = "PED-2027-0042";

Console.WriteLine(etiqueta[..3]);
Console.WriteLine(etiqueta[4..8]);
Console.WriteLine(etiqueta[^4..]);
```

```bash
dotnet run etiqueta.cs
```

```text saída
PED
2027
0042
```

Fica mais curto do que `Substring`, e mais fácil de conferir.

## Em listas

A `List` aceita `lista[^1]`. Para o **trecho**, a escrita com colchetes também funciona desde que existe o método `Slice`:

```csharp lista.cs
List<int> pesos = [7, 3, 9, 4];

Console.WriteLine(pesos[^1]);
List<int> meio = pesos[1..3];
Console.WriteLine(string.Join(" ", meio));
```

```bash
dotnet run lista.cs
```

```text saída
4
3 9
```

Para qualquer sequência, mesmo sem posições, o LINQ tem `Skip` e `Take`, e o `Take` entende intervalos: `itens.Take(1..3)`.

## Guardar em uma variável

Índices e intervalos são valores como outros quaisquer:

```csharp guardar.cs
Range primeiraPagina = 0..2;
Index ultimo = ^1;

int[] numeros = [10, 20, 30, 40];

Console.WriteLine(string.Join(" ", numeros[primeiraPagina]));
Console.WriteLine(numeros[ultimo]);
```

```bash
dotnet run guardar.cs
```

```text saída
10 20
40
```

## Cópia ou janela?

```csharp copia.cs
int[] original = [1, 2, 3, 4];

int[] copia = original[..2];
copia[0] = 99;
Console.WriteLine(original[0]);

Span<int> janela = original.AsSpan()[..2];
janela[0] = 99;
Console.WriteLine(original[0]);
```

```bash
dotnet run copia.cs
```

```text saída
1
99
```

Recortar um array **copia** os itens. Para olhar um trecho sem copiar, existe o [Span](/conceitos/span-e-memory-no-dotnet), que é uma janela para o original. Isso só importa com trechos grandes ou repetidos muitas vezes.

> [!nao] Os mesmos dois-pontos em três lugares
>
> `1..3` é um intervalo. `[.. lista]` é o [espalhamento](/conceitos/expressoes-de-colecao-e-espalhamento-em-csharp). E em um padrão, como `[1, ..]`, quer dizer "o resto tanto faz". A posição no código diz qual é.

> [!atencao] Recortar mais do que existe
>
> `fila[..10]` em uma fila de cinco lança `ArgumentOutOfRangeException`. O intervalo não "pega o que der". Quem faz isso é o `Take(10)`, do LINQ: devolve até dez e não reclama se houver menos.
