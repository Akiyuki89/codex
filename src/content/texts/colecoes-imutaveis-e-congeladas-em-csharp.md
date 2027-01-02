> [!definicao]
>
> Uma coleção **imutável** não muda depois de criada: "acrescentar" devolve uma coleção **nova**. Uma coleção **congelada** (*frozen*) também não muda, e além disso gasta um tempo extra na criação para que a **leitura** seja a mais rápida possível.

> [!analogia] O cardápio plastificado
>
> Um cardápio escrito a lápis, qualquer garçom rabisca. Depois de **plastificado**, todos leem e ninguém altera. Saiu um prato novo? Imprime-se **outro cardápio**, e quem está com o antigo na mão continua lendo o antigo, sem susto. Plastificar dá trabalho uma vez. Ler, todo mundo lê depressa, ao mesmo tempo.

```animacao
cardapio-plastificado-cs
```

## O problema

Uma lista entregue a alguém pode ser alterada por esse alguém:

```csharp rabisco.cs
List<string> servicos = ["lavar", "passar"];

Mostrar(servicos);
Console.WriteLine(servicos.Count);

void Mostrar(List<string> lista)
{
    Console.WriteLine(string.Join(", ", lista));
    lista.Clear();
}
```

```bash
dotnet run rabisco.cs
```

```text saída
lavar, passar
0
```

Um método chamado `Mostrar` apagou tudo. Ninguém esperava isso.

## Imutável: cada mudança é uma nova

```csharp imutavel.cs
using System.Collections.Immutable;

ImmutableList<string> servicos = ["lavar", "passar"];
ImmutableList<string> comSecagem = servicos.Add("secar");

Console.WriteLine($"antiga: {servicos.Count}, nova: {comSecagem.Count}");

servicos.Add("tingir");
Console.WriteLine($"esqueci de guardar: {servicos.Count}");
```

```bash
dotnet run imutavel.cs
```

```text saída
antiga: 2, nova: 3
esqueci de guardar: 2
```

É o mesmo comportamento da `string`: `Add` não mexe na original. Sem guardar o resultado, nada aconteceu. Por dentro, a lista nova **aproveita** quase tudo da antiga, então não há uma cópia inteira a cada vez.

Há uma para cada tipo: `ImmutableArray`, `ImmutableDictionary`, `ImmutableHashSet`. Para uma lista que você cria uma vez e só lê, prefira `ImmutableArray`, que é mais leve.

## Montar aos poucos

Muitas mudanças seguidas pedem um **construtor**, que aceita rabiscos e plastifica no fim:

```csharp montar.cs
using System.Collections.Immutable;

var rascunho = ImmutableArray.CreateBuilder<int>();
for (int i = 1; i <= 5; i++) rascunho.Add(i * 10);

ImmutableArray<int> pronta = rascunho.ToImmutable();
Console.WriteLine(string.Join(" ", pronta));
```

```bash
dotnet run montar.cs
```

```text saída
10 20 30 40 50
```

## Congelada: montada para ler

Algumas tabelas são criadas quando o programa abre e consultadas **milhões** de vezes: preços, países, permissões. Para elas existem `FrozenDictionary` e `FrozenSet`:

```csharp congelado.cs
using System.Collections.Frozen;

var rascunho = new Dictionary<string, decimal>
{
    ["camisa"] = 9.50m,
    ["calça"] = 12.00m,
    ["edredom"] = 45.00m
};

FrozenDictionary<string, decimal> precos = rascunho.ToFrozenDictionary();

Console.WriteLine(precos["calça"]);
Console.WriteLine(precos.TryGetValue("sofá", out _));
```

```bash
dotnet run congelado.cs
```

```text saída
12,00
False
```

Na criação, ele examina as chaves e escolhe a melhor forma de guardar **aquelas** chaves. Por isso criar é caro, e ler é barato. Não há `Add`. Se a tabela mudar, cria-se outra.

## Só leitura não é imutável

`AsReadOnly` cria uma vitrine. Quem está de fora não mexe, mas **o dono** mexe, e a vitrine mostra:

```csharp vitrine.cs
List<string> estoque = ["sabão"];
var vitrine = estoque.AsReadOnly();

estoque.Add("amaciante");
Console.WriteLine(vitrine.Count);
```

```bash
dotnet run vitrine.cs
```

```text saída
2
```

| | Quem recebe altera? | O dono altera? | "Adicionar" |
| --- | --- | --- | --- |
| `List` | Sim | Sim | Muda a própria |
| `AsReadOnly()` | Não | Sim | Só pelo dono |
| `Immutable…` | Não | Não | Devolve outra |
| `Frozen…` | Não | Não | Não existe |

```ramos
Quem vai mexer nesta coleção?
Só o método em que ela nasceu -> List ou Dictionary
Ninguém, e ela é lida o tempo todo -> FrozenDictionary ou FrozenSet
Muda às vezes, e várias threads leem -> Immutable
Entrego para fora e não quero que mexam -> Devolva IReadOnlyList
```

> [!nao] Ajuda em programas com várias threads
>
> O que não muda pode ser lido por muita gente ao mesmo tempo sem trava. É um dos motivos para essas coleções existirem. O próximo passo está em [coleções para várias threads](/conceitos/colecoes-para-varias-threads-em-csharp).

> [!atencao] Imutável por fora, mutável por dentro
>
> A coleção não deixa trocar o **item**, mas não protege o **interior** dele. Em uma `ImmutableList<Pedido>`, `lista[0].Pago = true` funciona se `Pedido` for uma classe comum. Para proteger os dois, os itens também precisam ser imutáveis, como um `record`.
