> [!definicao]
>
> **Where** escolhe **quais** itens ficam. **Select** diz **o que** tirar de cada um. **OrderBy** diz **em que ordem** eles saem. Com os três se resolve a maior parte das consultas.

> [!analogia] A foto da turma
>
> O fotógrafo chega à escola. "Só o **oitavo ano**", ele pede, e os outros saem do pátio: `Where`. "Em fila **por altura**": `OrderBy`. Depois, na impressão, ele não entrega os alunos. Entrega **o rosto** de cada um, em tamanho 3 por 4: `Select`. Os alunos continuam os mesmos, e voltam para a aula do jeito que vieram.

```animacao
foto-da-turma-cs
```

## Where: quais

```csharp quais.cs
Peca[] pecas =
[
    new("camisa", "Célia", 200), new("edredom", "Célia", 2300),
    new("meia", "Beto", 50), new("calça", "Ana", 600)
];

var pesadas = pecas.Where(p => p.Gramas >= 500);
var daCelia = pecas.Where(p => p.Dono == "Célia" && p.Gramas < 1000);

foreach (Peca p in pesadas) Console.WriteLine(p);
Console.WriteLine(daCelia.Count());

record Peca(string Tipo, string Dono, int Gramas);
```

```bash
dotnet run quais.cs
```

```text saída
Peca { Tipo = edredom, Dono = Célia, Gramas = 2300 }
Peca { Tipo = calça, Dono = Ana, Gramas = 600 }
1
```

A lambda do `Where` responde `true` ou `false`. Nada é transformado: saem os mesmos objetos, em menor quantidade.

## Select: o quê

```csharp oque.cs
Peca[] pecas = [new("camisa", 200), new("edredom", 2300)];

Console.WriteLine(string.Join(", ", pecas.Select(p => p.Tipo)));
Console.WriteLine(string.Join(" | ", pecas.Select(p => p.Gramas / 1000m)));

foreach (var x in pecas.Select((p, i) => new { Numero = i + 1, p.Tipo }))
    Console.WriteLine(x);

record Peca(string Tipo, int Gramas);
```

```bash
dotnet run oque.cs
```

```text saída
camisa, edredom
0,2 | 2,3
{ Numero = 1, Tipo = camisa }
{ Numero = 2, Tipo = edredom }
```

`Select` devolve a **mesma quantidade**, com outra forma. Pode ser um dado só, uma conta ou um [objeto anônimo](/conceitos/tipos-anonimos-em-csharp). Com dois parâmetros, `(p, i)`, o segundo é a posição.

## OrderBy: em que ordem

```csharp ordem.cs
Peca[] pecas =
[
    new("meia", "Beto", 50), new("camisa", "Célia", 200),
    new("calça", "Ana", 600), new("bermuda", "Célia", 300)
];

Mostrar(pecas.OrderBy(p => p.Gramas));
Mostrar(pecas.OrderByDescending(p => p.Gramas));
Mostrar(pecas.OrderBy(p => p.Dono).ThenBy(p => p.Tipo));
Console.WriteLine(string.Join(" ", new[] { 3, 1, 2 }.Order()));

static void Mostrar(IEnumerable<Peca> itens)
    => Console.WriteLine(string.Join(", ", itens.Select(p => p.Tipo)));

record Peca(string Tipo, string Dono, int Gramas);
```

```bash
dotnet run ordem.cs
```

```text saída
meia, camisa, bermuda, calça
calça, bermuda, camisa, meia
calça, meia, bermuda, camisa
1 2 3
```

`ThenBy` desempata: entre as peças da Célia, `bermuda` veio antes de `camisa`. Dois `OrderBy` seguidos **não** fazem isso: o segundo refaz a ordem inteira. `Order()`, sem lambda, serve para itens que já sabem se comparar, como números e textos.

## SelectMany: abrir as sacolas

Cada pedido tem uma lista de peças, e você quer **todas** em uma lista só:

```csharp sacolas.cs
Pedido[] pedidos =
[
    new("Célia", ["camisa", "meia"]),
    new("Beto", ["lençol"])
];

Console.WriteLine(pedidos.Select(p => p.Pecas).Count());
Console.WriteLine(string.Join(", ", pedidos.SelectMany(p => p.Pecas)));

record Pedido(string Cliente, string[] Pecas);
```

```bash
dotnet run sacolas.cs
```

```text saída
2
camisa, meia, lençol
```

Com `Select`, saíram duas sacolas fechadas. Com `SelectMany`, três peças soltas.

## Cortar a sequência

```csharp cortar.cs
int[] n = [5, 3, 5, 8, 1, 3, 9];

Mostrar(n.Distinct());
Mostrar(n.Take(3));
Mostrar(n.Skip(3).Take(2));
Mostrar(n.TakeWhile(x => x != 8));

foreach (int[] lote in n.Chunk(3)) Mostrar(lote);

static void Mostrar(IEnumerable<int> x) => Console.WriteLine(string.Join(" ", x));
```

```bash
dotnet run cortar.cs
```

```text saída
5 3 8 1 9
5 3 5
8 1
5 3 5
5 3 5
8 1 3
9
```

| Método | O que faz |
| --- | --- |
| `Distinct()` | Tira repetidos. `DistinctBy(p => p.Dono)` olha um dado |
| `Take(n)` e `Skip(n)` | Pega os primeiros, ou pula. Juntos fazem páginas |
| `TakeWhile(regra)` | Pega até a regra falhar |
| `Chunk(n)` | Corta em lotes de n |
| `Concat`, `Union` | Emenda duas. `Union` tira as repetidas |
| `Except`, `Intersect` | Os que só há na primeira, ou nas duas |
| `Reverse()` | De trás para a frente |
| `OfType<T>()` | Só os que são desse tipo |

## A ordem das etapas

Filtre **antes** de ordenar: ordenar mil e depois descartar novecentos é trabalho jogado fora. E filtre antes do `Select` se a pergunta depende de um dado que ele vai tirar.

```ramos
Where ou Select?
Saem menos itens, iguais aos que entraram -> Where
Saem tantos quantos entraram, com outra cara -> Select
Cada item vira vários -> SelectMany
```

> [!nao] Guardar o resultado
>
> Estes métodos descrevem a consulta e **ainda não rodam**. Para ter uma lista de verdade, termine com `.ToList()`. O porquê está em [execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp).

> [!atencao] A ordem dos acentos muda de máquina
>
> `OrderBy(p => p.Nome)` segue as regras de idioma instaladas. Em um contêiner enxuto, sem esses dados, a ordem vira a dos códigos das letras, e "Ângela" vai parar depois de "Zeca". Confira isso no servidor também. Mais em [cultura e acentos](/conceitos/cultura-acentos-e-comparacao-de-texto-em-csharp).
