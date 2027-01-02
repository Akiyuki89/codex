> [!definicao]
>
> **First** e **Single** devolvem **um item**. **Any** e **All** devolvem **sim ou não**. A diferença entre eles está no que você considera erro: não achar nenhum, ou achar mais de um.

> [!analogia] Perguntas na sala de aula
>
> A professora pergunta: "**alguém** tem caneta?" Na primeira mão levantada, ela para de olhar: `Any`. "Me dê **uma** caneta azul": serve a primeira que aparecer, `First`. "Quem é a **Ana Souza**?" Tem de haver uma, e **só uma**. Se duas levantarem a mão, a chamada está errada, e é melhor parar e descobrir por quê: `Single`.

```animacao
maos-na-sala-de-aula-cs
```

## Achar um

```csharp achar.cs
Pedido[] pedidos = [new(7, "Célia", 38m), new(8, "Beto", 12m), new(9, "Ana", 45m)];

Console.WriteLine(pedidos.First(p => p.Total > 20m).Cliente);
Console.WriteLine(pedidos.Last(p => p.Total > 20m).Cliente);
Console.WriteLine(pedidos.Single(p => p.Numero == 8).Cliente);
Console.WriteLine(pedidos.ElementAt(1).Cliente);

record Pedido(int Numero, string Cliente, decimal Total);
```

```bash
dotnet run achar.cs
```

```text saída
Célia
Ana
Beto
Beto
```

`First` encontrou a Célia e **parou**. Nem olhou o Beto.

## Quando não dá certo

```csharp falhas.cs
int[] numeros = [5, 8, 8];

Tentar("First sem achar", () => numeros.First(n => n > 100));
Tentar("Single com dois", () => numeros.Single(n => n == 8));
Tentar("FirstOrDefault", () => numeros.FirstOrDefault(n => n > 100));
Tentar("com reserva", () => numeros.FirstOrDefault(n => n > 100, -1));

static void Tentar(string nome, Func<int> pergunta)
{
    try { Console.WriteLine($"{nome}: {pergunta()}"); }
    catch (InvalidOperationException e) { Console.WriteLine($"{nome}: ERRO {e.Message}"); }
}
```

```bash
dotnet run falhas.cs
```

```text saída
First sem achar: ERRO Sequence contains no matching element
Single com dois: ERRO Sequence contains more than one matching element
FirstOrDefault: 0
com reserva: -1
```

| Método | Nenhum | Um | Vários |
| --- | --- | --- | --- |
| `First` | Erro | Ele | O primeiro |
| `FirstOrDefault` | Valor vazio | Ele | O primeiro |
| `Single` | Erro | Ele | **Erro** |
| `SingleOrDefault` | Valor vazio | Ele | **Erro** |

O "valor vazio" é `null` para classes e **0** para números. Com números isso engana: o 0 veio da lista ou quer dizer "não achei"? Passe a reserva como segundo parâmetro, ou transforme antes: `numeros.Cast<int?>().FirstOrDefault(...)`.

## Perguntar

```csharp perguntar.cs
string[] cesto = ["camisa", "meia", "lençol"];

Console.WriteLine(cesto.Any());
Console.WriteLine(cesto.Any(p => p.StartsWith('m')));
Console.WriteLine(cesto.All(p => p.Length > 3));
Console.WriteLine(cesto.Contains("toalha"));

string[] vazio = [];
Console.WriteLine(vazio.Any());
Console.WriteLine(vazio.All(p => p == "ouro"));
```

```bash
dotnet run perguntar.cs
```

```text saída
True
True
True
False
False
True
```

A última linha espanta: todas as peças do cesto vazio são de ouro? Para a lógica, **sim**, porque não há nenhuma que não seja. Se "todos pagaram" deve ser falso para um dia sem pedidos, pergunte as duas coisas: `dia.Any() && dia.All(p => p.Pago)`.

## Quantas perguntas foram feitas

```csharp quantas.cs
int[] numeros = Enumerable.Range(1, 1000).ToArray();
int olhadas = 0;

bool achou = numeros.Any(n => { olhadas++; return n == 10; });
Console.WriteLine($"Any: olhou {olhadas}");

olhadas = 0;
achou = numeros.Count(n => { olhadas++; return n == 10; }) > 0;
Console.WriteLine($"Count > 0: olhou {olhadas}");

olhadas = 0;
_ = numeros.Single(n => { olhadas++; return n == 10; });
Console.WriteLine($"Single: olhou {olhadas}");
```

```bash
dotnet run quantas.cs
```

```text saída
Any: olhou 10
Count > 0: olhou 1000
Single: olhou 1000
```

`Any` parou na décima. `Count` foi até o fim para dar um número que ninguém pediu. E `Single` também percorreu tudo, porque precisa ter certeza de que não há **outro**.

```ramos
Qual eu uso?
Procuro por um código que deve ser único -> Single, ou SingleOrDefault se pode não existir
Quero qualquer um, ou o primeiro em certa ordem -> First, ou FirstOrDefault
Não achar é defeito do programa -> Sem OrDefault. Deixe falhar
Não achar é normal -> Com OrDefault, e confira o null
Só quero saber se existe -> Any
Procuro por chave muitas vezes -> Um Dictionary
```

> [!nao] Em List, há Find e Exists
>
> `lista.Find(...)` e `lista.Exists(...)` são da própria `List` e fazem o mesmo que `FirstOrDefault` e `Any`. Use os do LINQ, que servem para qualquer coleção.

> [!atencao] FirstOrDefault()! por hábito
>
> `pedidos.FirstOrDefault(p => p.Id == id)!.Total` junta dois enganos: diz que pode não achar, e em seguida jura que achou. Quando falha, o erro é um `NullReferenceException` que não conta nada. Se tem de existir, use `First` ou `Single`, cuja mensagem diz o que houve.
