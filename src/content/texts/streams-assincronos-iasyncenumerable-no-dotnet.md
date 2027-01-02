> [!definicao]
>
> **IAsyncEnumerable<T>** é uma sequência em que cada item pode **demorar** a chegar. Junta duas ideias que você já viu: o [yield](/conceitos/yield-produzir-um-item-por-vez-em-csharp), que entrega um por vez, e o `await`, que espera sem prender ninguém. Quem lê usa **await foreach**.

> [!analogia] A novela em capítulos
>
> A novela passa **um capítulo por noite**. Você assiste ao de hoje e vai dormir. Amanhã tem outro. Ninguém espera os cento e oitenta ficarem gravados para começar, e a sua estante não precisa guardar todos. Se a história cansou, você desliga e não acompanha o resto. Já quem compra a caixa completa espera o final da novela e precisa de uma prateleira.

```animacao
novela-em-capitulos-cs
```

## Tudo de uma vez ou em capítulos

```csharp novela.cs
await foreach (string capitulo in NovelaAsync()) Console.WriteLine($"assisti: {capitulo}");

static async IAsyncEnumerable<string> NovelaAsync()
{
    for (int n = 1; n <= 3; n++)
    {
        await Task.Delay(50);
        Console.WriteLine($"  gravado o {n}");
        yield return $"capítulo {n}";
    }
}
```

```bash
dotnet run novela.cs
```

```text saída
  gravado o 1
assisti: capítulo 1
  gravado o 2
assisti: capítulo 2
  gravado o 3
assisti: capítulo 3
```

Gravado, assistido, gravado, assistido. O método tem `async`, `await` **e** `yield return`, e o tipo de retorno não tem `Task` em volta.

Compare com devolver uma lista:

| | `Task<List<T>>` | `IAsyncEnumerable<T>` |
| --- | --- | --- |
| Primeiro item | Quando o último ficar pronto | Assim que existir |
| Memória | Todos os itens | Um por vez |
| Quantas esperas | Uma | Uma por item |
| Bom para | Poucos itens, usados juntos | Muitos itens, ou que chegam aos poucos |

## Parar no meio

```csharp parar.cs
await foreach (int pagina in PaginasAsync())
{
    Console.WriteLine($"li a {pagina}");
    if (pagina == 2) break;
}
static async Task<int> VirarAsync(int n) { await Task.Delay(10); return n; }

static async IAsyncEnumerable<int> PaginasAsync()
{
    try
    {
        for (int n = 1; ; n++) yield return await VirarAsync(n);
    }
    finally { Console.WriteLine("fechei o arquivo"); }
}
```

```bash
dotnet run parar.cs
```

```text saída
li a 1
li a 2
fechei o arquivo
```

O `yield return` aceita um `await` na mesma linha. A sequência não tinha fim. Com o `break`, a produção parou, e o `finally` rodou. É assim que a conexão com o banco é devolvida quando você desiste no meio.

## Uma API que responde em páginas

Este é o uso clássico. O servidor manda de dois em dois, e quem chama não quer saber de páginas:

```csharp paginas.cs
await foreach (string cliente in ClientesAsync())
    Console.WriteLine(cliente);

static async IAsyncEnumerable<string> ClientesAsync()
{
    int pagina = 1;
    string[] lote;

    do
    {
        lote = await BuscarPaginaAsync(pagina++);
        foreach (string c in lote) yield return c;
    } while (lote.Length == 2);
}

static async Task<string[]> BuscarPaginaAsync(int pagina)
{
    await Task.Delay(20);
    Console.WriteLine($"  (pedi a página {pagina})");
    return pagina == 1 ? ["Ana", "Beto"] : ["Célia"];
}
```

```bash
dotnet run paginas.cs
```

```text saída
  (pedi a página 1)
Ana
Beto
  (pedi a página 2)
Célia
```

A página 2 só foi pedida depois que os clientes da primeira foram usados.

## LINQ também funciona

Desde o .NET 10, os métodos do [LINQ](/conceitos/o-que-e-linq) valem para sequências assíncronas sem instalar nada. Antes era preciso o pacote `System.Linq.Async`.

```csharp filtro.cs
List<int> grandes = await PesosAsync().Where(g => g > 500).Take(2).ToListAsync();

Console.WriteLine(string.Join(", ", grandes));

static async IAsyncEnumerable<int> PesosAsync()
{
    foreach (int g in new[] { 300, 900, 200, 1200, 5000 }) { await Task.Delay(10); yield return g; }
}
```

```bash
dotnet run filtro.cs
```

```text saída
900, 1200
```

O `ToListAsync` no fim junta tudo em uma lista, com um `await` só. Use quando já sabe que o resultado é pequeno.

## Cancelar

Quem produz recebe o token em um parâmetro marcado. Quem consome o entrega com `WithCancellation`:

```csharp cancelar.cs
using System.Runtime.CompilerServices;

using CancellationTokenSource prazo = new(TimeSpan.FromMilliseconds(250));

try
{
    await foreach (int n in AvisosAsync().WithCancellation(prazo.Token)) Console.WriteLine($"aviso {n}");
}
catch (OperationCanceledException) { Console.WriteLine("parei de ouvir"); }

static async IAsyncEnumerable<int> AvisosAsync([EnumeratorCancellation] CancellationToken parar = default)
{
    yield return 1;
    await Task.Delay(5000, parar);
    yield return 2;
}
```

```bash
dotnet run cancelar.cs
```

```text saída
aviso 1
parei de ouvir
```

O atributo `EnumeratorCancellation` liga as duas pontas. Se ele faltar, o compilador avisa, e o token do `WithCancellation` é ignorado. Você também pode passar o token direto: `AvisosAsync(prazo.Token)`.

## Onde você vai encontrar

- **EF Core e arquivos**: `banco.Pedidos.AsAsyncEnumerable()` e `File.ReadLinesAsync` entregam uma linha por vez.
- **ASP.NET Core**: um endpoint que devolve `IAsyncEnumerable<T>` manda o JSON aos poucos. Os [Server-Sent Events](/conceitos/server-sent-events-no-aspnet) usam o mesmo tipo.

- **Modelos de IA**: a resposta que aparece palavra por palavra é uma dessas sequências.

```ramos
Lista ou IAsyncEnumerable?
São vinte itens para uma tela -> Lista, com ToListAsync
São cem mil linhas para exportar -> IAsyncEnumerable
Os itens chegam com o tempo, sem hora para acabar -> IAsyncEnumerable
Várias tarefas produzem ao mesmo tempo -> Um Channel
```

> [!nao] Um por vez, mesmo
>
> O `await foreach` não faz nada em paralelo: o item 2 só é pedido depois que você terminou com o 1. Se produzir e consumir devem andar **ao mesmo tempo**, use um [Channel](/conceitos/channels-a-esteira-entre-tarefas-no-dotnet) entre os dois.

> [!atencao] Percorrer duas vezes repete o trabalho
>
> Cada `await foreach` recomeça do zero. Fazer `await clientes.CountAsync()` e depois percorrer `clientes` pede todas as páginas **duas** vezes à API. Se precisa de duas passadas, guarde em uma lista.
