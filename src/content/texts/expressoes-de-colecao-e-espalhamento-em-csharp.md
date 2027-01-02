> [!definicao]
>
> Uma **expressão de coleção** é escrever os itens entre **colchetes**: `[1, 2, 3]`. A mesma escrita serve para array, lista, conjunto e outros. O **espalhamento** (*spread*), dois-pontos seguidos, **despeja** os itens de uma coleção dentro de outra.

> [!analogia] Virar os cestos na mesa
>
> Dois cestos precisam ir em uma máquina só. Você não põe **o cesto** lá dentro: vira cada um, e as **peças** caem soltas no tambor. Se quiser, joga mais uma meia por cima. Escrever `[cesto1, cesto2]` seria enfiar os cestos na máquina. Escrever `[.. cesto1, .. cesto2, "meia"]` é virar os cestos.

```animacao
virar-os-cestos-no-tambor-cs
```

## Uma escrita, vários tipos

```csharp tipos.cs
int[] vetor = [3, 1, 3];
List<int> lista = [3, 1, 3];
HashSet<int> conjunto = [3, 1, 3];
IEnumerable<int> qualquer = [3, 1, 3];

Console.WriteLine($"{vetor.Length} {lista.Count} {conjunto.Count} {qualquer.Count()}");
```

```bash
dotnet run tipos.cs
```

```text saída
3 3 2 3
```

O conjunto ficou com 2, porque recusou a repetição. O lado direito é idêntico nas quatro linhas. Quem decide é o **tipo da esquerda**.

Por isso `var` não serve aqui:

```csharp comvar.cs
var pecas = ["camisa", "meia"];
```

```bash
dotnet run comvar.cs
```

```text saída
comvar.cs(1,13): error CS9176: There is no target type for the collection expression.
```

*There is no target type*: o compilador não tem de onde tirar se você quer um array, uma lista ou outra coisa.

## Antes era assim

| Antigo | Novo |
| --- | --- |
| `new int[] { 1, 2 }` | `[1, 2]` |
| `new List<int> { 1, 2 }` | `[1, 2]` |
| `new List<int>()` | `[]` |
| `Array.Empty<int>()` | `[]` |

As formas antigas continuam valendo, e você vai encontrá-las. A nova chegou no C# 12, em 2023.

## Espalhar

```csharp espalhar.cs
List<string> cesto1 = ["camisa", "calça"];
string[] cesto2 = ["lençol"];

List<string> tambor = [.. cesto1, .. cesto2, "meia"];

Console.WriteLine(string.Join(", ", tambor));
Console.WriteLine($"{cesto1.Count} {tambor.Count}");
```

```bash
dotnet run espalhar.cs
```

```text saída
camisa, calça, lençol, meia
2 4
```

Os cestos podem ser de tipos diferentes, e os originais ficam como estavam. O resultado é uma coleção **nova**.

Três usos do dia a dia:

```csharp usos.cs
List<string> original = ["camisa", "calça"];

List<string> copia = [.. original];
string[] emArray = [.. original];
bool levaBrinde = true;
List<string> pacote = [.. original, .. levaBrinde ? ["sachê"] : Array.Empty<string>()];

copia.Clear();
Console.WriteLine($"{original.Count} {emArray.Length} {pacote.Count}");
```

```bash
dotnet run usos.cs
```

```text saída
2 2 3
```

- **Copiar**: limpar a cópia não mexeu no original.
- **Converter** uma lista em array.
- **Incluir só às vezes**: se não leva brinde, despeja um cesto vazio.

## Direto em uma chamada

Como o tipo vem do parâmetro, dá para escrever a coleção na própria chamada:

```csharp chamada.cs
Etiquetar(["camisa", "meia"]);
Etiquetar([]);

void Etiquetar(List<string> pecas) =>
    Console.WriteLine($"{pecas.Count} etiquetas");
```

```bash
dotnet run chamada.cs
```

```text saída
2 etiquetas
0 etiquetas
```

## Novidade do C# 15: with

Até o C# 14, não havia como passar opções à coleção criada com colchetes. No **C# 15**, que vem com o .NET 11, `with(...)` entra como **primeiro** elemento e leva os argumentos da criação:

```csharp opcoes.cs
string[] chegaram = ["Ana", "ANA", "Beto"];

HashSet<string> clientes = [with(StringComparer.OrdinalIgnoreCase), .. chegaram];
List<string> grande = [with(capacity: 100), .. chegaram];

Console.WriteLine($"{clientes.Count} {grande.Count} {grande.Capacity}");
```

```bash
dotnet run opcoes.cs
```

```text saída
2 3 100
```

O conjunto tratou `Ana` e `ANA` como a mesma pessoa. A lista já nasceu com espaço para cem. Este exemplo rodou com o SDK do .NET 11. No .NET 10, escreva `new HashSet<string>(chegaram, StringComparer.OrdinalIgnoreCase)`.

> [!nao] E o Dictionary?
>
> `Dictionary<string, int> d = [];` cria um vazio. Para criar já com pares, use a forma com chaves: `new() { ["camisa"] = 3 }`. A escrita de pares entre colchetes não faz parte do C# 14.

> [!atencao] Espalhar dentro de um laço
>
> `lista = [.. lista, novo]` a cada volta cria uma lista inteira nova toda vez. Com mil itens já se percebe. Para acrescentar um por um, use `Add`.
