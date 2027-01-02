> [!definicao]
>
> A expressão **with** cria uma **cópia** de um objeto trocando alguns dados no caminho: `novo = antigo with { Preco = 12m }`. O antigo não é alterado.

> [!analogia] O de sempre, sem cebola
>
> Célia chega à padaria e diz: "**o de sempre, só que sem cebola**". A moça não pergunta pão, queijo, ponto da carne. Parte do pedido habitual e muda **uma** coisa. O "de sempre" continua anotado como era, para amanhã. O `with` é essa frase: igual àquele, exceto por isto.

```animacao
o-de-sempre-sem-cebola-cs
```

## Mudar sem mudar

```csharp pedido.cs
Pedido ontem = new("Célia", 4, "recebido");
Pedido hoje = ontem with { Situacao = "lavando" };

Console.WriteLine(ontem);
Console.WriteLine(hoje);

record Pedido(string Cliente, int Pecas, string Situacao);
```

```bash
dotnet run pedido.cs
```

```text saída
Pedido { Cliente = Célia, Pecas = 4, Situacao = recebido }
Pedido { Cliente = Célia, Pecas = 4, Situacao = lavando }
```

Os dois existem. O que não foi citado veio igual. Dá para trocar vários de uma vez: `with { Pecas = 5, Situacao = "pronto" }`.

Com `with { }`, sem nada dentro, sai uma cópia exata.

## Para que serve

**Guardar a história.** Como ninguém altera o anterior, cada versão fica à disposição:

```csharp historia.cs
List<Pedido> historia = [new("Célia", "recebido")];

historia.Add(historia[^1] with { Situacao = "lavando" });
historia.Add(historia[^1] with { Situacao = "pronto" });

Console.WriteLine(string.Join(" > ", historia.Select(p => p.Situacao)));

record Pedido(string Cliente, string Situacao);
```

```bash
dotnet run historia.cs
```

```text saída
recebido > lavando > pronto
```

**Repartir sem medo.** Um objeto que não muda pode ser usado por várias partes do programa, e por várias threads, sem que uma estrague o da outra.

**Montar dados de teste.** Um pedido completo serve de base, e cada teste diz só o que interessa a ele.

## Com quais tipos funciona

| Tipo | `with` funciona? |
| --- | --- |
| `record` e `record struct` | Sim |
| `struct` comum | Sim |
| [Tipo anônimo](/conceitos/tipos-anonimos-em-csharp) | Sim |
| `class` comum | Não |

```csharp classe.cs
Cliente a = new() { Nome = "Célia" };
Cliente b = a with { Nome = "Ana" };

class Cliente { public string Nome { get; init; } = ""; }
```

```bash
dotnet run classe.cs
```

```text saída
classe.cs(2,13): error CS8858: The receiver type 'Cliente' is not a valid record type and is not a struct type.
```

O recado pede um tipo que saiba se copiar. Se você quer esse comportamento, troque `class` por `record`.

## A cópia é rasa

```csharp rasa.cs
Cesto a = new("Célia", ["meia"]);
Cesto b = a with { Cliente = "Beto" };

b.Pecas.Add("gravata");
Console.WriteLine($"{a.Cliente}: {string.Join(", ", a.Pecas)}");

Cesto c = a with { Cliente = "Ana", Pecas = [.. a.Pecas] };
c.Pecas.Add("lenço");
Console.WriteLine($"{a.Cliente}: {string.Join(", ", a.Pecas)}");

record Cesto(string Cliente, List<string> Pecas);
```

```bash
dotnet run rasa.cs
```

```text saída
Célia: meia, gravata
Célia: meia, gravata
```

Na primeira cópia, a gravata do Beto foi parar no cesto da Célia. O `with` copiou o **caminho** para a lista, e os dois dividem a mesma. Na segunda, a lista também foi copiada, com `[.. a.Pecas]`, e o lenço não apareceu.

Com `ImmutableList`, a dúvida some: pôr um item já devolve outra lista.

## A conferência que o with pula

```csharp pula.cs
Peso p = new(500);
Peso errado = p with { Gramas = -3 };
Console.WriteLine(errado.Gramas);

record Peso
{
    public int Gramas { get; init; }

    public Peso(int gramas)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(gramas);
        Gramas = gramas;
    }
}
```

```bash
dotnet run pula.cs
```

```text saída
-3
```

O peso ficou negativo. O `with` copia o objeto e depois escreve na propriedade: o construtor **não roda**. A regra precisa estar no `init` da propriedade, com a palavra [field](/conceitos/a-palavra-field-nas-propriedades-em-csharp):

```csharp
public int Gramas
{
    get;
    init
    {
        ArgumentOutOfRangeException.ThrowIfNegative(value);
        field = value;
    }
}
```

Assim ela vale na criação e na cópia.

```ramos
Alterar ou copiar?
É um dado que passa de mão em mão -> Copie, com with
É uma entidade com vida longa, como Pedido no sistema -> Altere, por um método
Mudaria milhares de vezes em um laço -> Altere um objeto só, e congele no fim
```

> [!nao] Custa caro?
>
> Cada `with` em um record cria um objeto novo, pequeno. Em código comum não se nota. Em um laço com milhões de voltas, sim, e aí vale medir.

> [!atencao] Calculado e guardado
>
> Se o record guarda uma conta feita na criação, como `public decimal Total { get; } = Quantidade * Preco;`, a cópia com outra `Quantidade` leva o **total antigo**. Use a seta: `public decimal Total => Quantidade * Preco;`, que refaz a conta quando perguntam.
