> [!definicao]
>
> Um **Dictionary** (dicionário) guarda **pares**: uma **chave** e um **valor**. Você entrega a chave e recebe o valor na hora, sem percorrer nada. Escreve-se `Dictionary<string, decimal>`: o tipo da chave e o tipo do valor.

> [!analogia] A chapelaria do teatro
>
> No teatro, você entrega o casaco e recebe a **ficha 73**. Na saída, mostra a ficha, e a moça vai **direto** ao gancho 73. Ela não pergunta a cor do casaco e não olha os outros duzentos. Se você perdeu a ficha, aí sim: é olhar um por um. A ficha é a chave. O casaco é o valor.

```animacao
chapelaria-com-ficha-cs
```

## Criar e consultar

```csharp precos.cs
Dictionary<string, decimal> precos = new()
{
    ["camisa"] = 9.50m,
    ["calça"] = 12.00m
};

Console.WriteLine(precos["camisa"]);

precos["edredom"] = 45.00m;
precos["camisa"] = 10.00m;

Console.WriteLine(precos.Count);
Console.WriteLine(precos["camisa"]);
```

```bash
dotnet run precos.cs
```

```text saída
9,50
3
10,00
```

O colchete agora leva a **chave**, e não uma posição. Escrever com `=` faz duas coisas: se a chave não existe, **cria**; se existe, **troca**.

## A chave que não existe

```csharp falta.cs
Dictionary<string, decimal> precos = new() { ["camisa"] = 9.50m };

Console.WriteLine(precos["sofá"]);
```

```bash
dotnet run falta.cs
```

```text saída
Unhandled exception. System.Collections.Generic.KeyNotFoundException: The given key 'sofá' was not present in the dictionary.
```

Quando a chave vem de fora, pergunte com `TryGetValue`, no mesmo costume do [TryParse](/conceitos/converter-com-tryparse-em-csharp):

```csharp tentar.cs
Dictionary<string, decimal> precos = new() { ["camisa"] = 9.50m };

if (precos.TryGetValue("sofá", out decimal preco))
    Console.WriteLine($"Custa {preco}");
else
    Console.WriteLine("Não trabalhamos com sofá");

Console.WriteLine(precos.GetValueOrDefault("sofá", 0m));
```

```bash
dotnet run tentar.cs
```

```text saída
Não trabalhamos com sofá
0
```

Evite `if (precos.ContainsKey(x)) ... precos[x]`: são duas viagens ao gancho. `TryGetValue` faz uma.

## Pôr sem trocar

| Jeito | Se a chave já existe |
| --- | --- |
| `d[chave] = x` | Troca o valor |
| `d.Add(chave, x)` | Derruba com `ArgumentException` |
| `d.TryAdd(chave, x)` | Não faz nada e devolve `false` |

Use `Add` quando uma repetição for sinal de defeito: melhor saber.

## O uso mais comum: contar

```csharp contar.cs
string[] chegaram = ["camisa", "meia", "camisa", "calça", "meia", "camisa"];
Dictionary<string, int> quantas = [];

foreach (string peca in chegaram)
{
    quantas[peca] = quantas.GetValueOrDefault(peca) + 1;
}

foreach ((string peca, int n) in quantas)
{
    Console.WriteLine($"{peca}: {n}");
}
```

```bash
dotnet run contar.cs
```

```text saída
camisa: 3
meia: 2
calça: 1
```

Na primeira vez que a peça aparece, `GetValueOrDefault` devolve 0, e 0 + 1 é 1. Percorrer um dicionário dá os **pares**, que se separam em duas variáveis. Também há `quantas.Keys`, só as chaves, e `quantas.Values`, só os valores.

## Por que é tão rápido

O dicionário faz uma conta com a chave, chamada **hash**, e o resultado diz em que gancho ela fica. Para guardar e para buscar, a conta é a mesma. Por isso ele vai direto.

Vamos medir, procurando o último de 100 mil nomes, mil vezes:

```csharp medir.cs
using System.Diagnostics;

var lista = Enumerable.Range(0, 100_000).Select(i => $"cliente{i}").ToList();
var dicionario = lista.ToDictionary(nome => nome, nome => nome.Length);
string alvo = "cliente99999";
int achados = 0;

var relogio = Stopwatch.StartNew();
for (int i = 0; i < 1000; i++) if (lista.Contains(alvo)) achados++;
double naLista = relogio.Elapsed.TotalMilliseconds;

relogio.Restart();
for (int i = 0; i < 1000; i++) if (dicionario.ContainsKey(alvo)) achados++;
double noDicionario = relogio.Elapsed.TotalMilliseconds;

Console.WriteLine($"achados: {achados}");
Console.WriteLine($"lista:      {naLista,8:N2} ms");
Console.WriteLine($"dicionário: {noDicionario,8:N2} ms");
```

```bash
dotnet run medir.cs
```

```text saída
achados: 2000
lista:        339,43 ms
dicionário:     0,05 ms
```

Os tempos mudam de máquina para máquina. A distância entre eles, não: a lista olha cem mil nomes a cada busca, e o dicionário olha um.

## Chaves de texto e maiúsculas

`"Camisa"` e `"camisa"` são chaves **diferentes**. Para tratar como iguais, diga na criação:

```csharp maiusculas.cs
var precos = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase)
{
    ["Camisa"] = 9.50m
};

Console.WriteLine(precos["CAMISA"]);
```

```bash
dotnet run maiusculas.cs
```

```text saída
9,50
```

> [!nao] Objetos como chave
>
> Uma classe sua pode ser chave, desde que saiba dizer quando dois objetos são iguais. Um `record` já sabe. Uma `class` comum compara o endereço, e duas chaves "iguais" não se encontram. Veja [igualdade](/conceitos/igualdade-equals-gethashcode-em-csharp).

> [!atencao] A ordem não é garantida
>
> Nos exemplos os itens saíram na ordem em que entraram. Isso é coincidência de como ele funciona hoje e muda assim que alguém remove um item. Precisa de ordem? Use `OrderedDictionary` ou [SortedDictionary](/conceitos/linkedlist-sorteddictionary-e-sortedset-em-csharp).
