> [!definicao]
>
> Procurar "vestidos manchados" e achar "vestido com mancha" pede um **buscador de texto**. Ele quebra as frases em palavras, tira plural e acento e monta um índice. O mais conhecido à parte do banco é o **Elasticsearch**. Antes dele, vale saber que o **PostgreSQL** já traz um.

> [!analogia] A bibliotecária
>
> O `Contains` é alguém folheando livro por livro atrás das letras exatas. A **bibliotecária** entende: você diz "aquele dos cachorros perdidos", e ela pensa em *cão*, *perder*, e traz os três mais prováveis, **o melhor em cima**. Contratar uma só para três prateleiras é exagero. Para uma biblioteca inteira, é indispensável.

```animacao
a-bibliotecaria-cs
```

## Primeiro passo: o PostgreSQL

```csharp busca.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using NpgsqlTypes;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();
banco.AddRange(
    new Nota { Texto = "Vestido de noiva com mancha de vinho na barra" },
    new Nota { Texto = "Dois vestidos manchados, lavar separado. Mancha antiga." },
    new Nota { Texto = "Toalha com mancha de café" },
    new Nota { Texto = "Camisa social, sem goma" });
await banco.SaveChangesAsync();

const string procura = "vestidos manchados";
Console.WriteLine($"Contains achou {await banco.Notas.CountAsync(n => n.Texto.ToLower().Contains(procura))}");

var achados = await banco.Notas
    .Where(n => n.Busca.Matches(EF.Functions.WebSearchToTsQuery("portuguese", procura)))
    .OrderByDescending(n => n.Busca.Rank(EF.Functions.WebSearchToTsQuery("portuguese", procura)))
    .Select(n => n.Texto)
    .ToListAsync();

Console.WriteLine("busca por palavras:");
achados.ForEach(t => Console.WriteLine($"  {t}"));

class Nota
{
    public int Id { get; set; }
    public required string Texto { get; set; }
    public NpgsqlTsVector Busca { get; set; } = null!;   // preenchida pelo banco
}

class LavanderiaDb : DbContext
{
    public DbSet<Nota> Notas => Set<Nota>();

    protected override void OnModelCreating(ModelBuilder modelo) => modelo.Entity<Nota>()
        .HasGeneratedTsVectorColumn(n => n.Busca, "portuguese", n => n.Texto)
        .HasIndex(n => n.Busca).HasMethod("GIN");

    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

O resultado:

```text saída
Contains achou 1
busca por palavras:
  Dois vestidos manchados, lavar separado. Mancha antiga.
  Vestido de noiva com mancha de vinho na barra
```

O `Contains` só achou a frase com as letras exatas. A busca por palavras entendeu plural e singular, e trouxe as duas notas certas. Para milhares ou alguns milhões de textos, isso costuma ser suficiente, **sem um servidor a mais**. Para erro de digitação, some a extensão `pg_trgm`.

## Quando o Elasticsearch entra

```ramos
Do que a minha busca precisa?
Palavras, plural, ordem por relevância -> PostgreSQL
Erro de digitação em nomes curtos -> PostgreSQL com pg_trgm
Sugestão a cada tecla, sinônimos, filtros com contagem -> Elasticsearch ou OpenSearch
Centenas de milhões de textos ou logs -> Elasticsearch ou OpenSearch
```

## O cliente oficial

Não temos um Elasticsearch no nosso laboratório. Estes trechos seguem a documentação do pacote `Elastic.Clients.Elasticsearch`:

```csharp trecho
var cliente = new ElasticsearchClient(new ElasticsearchClientSettings(new Uri("https://localhost:9200"))
    .DefaultIndex("notas")
    .Authentication(new ApiKey(chave)));

await cliente.IndexAsync(new Nota(7, "Vestido com mancha de vinho"));

var resposta = await cliente.SearchAsync<Nota>(s => s
    .Query(q => q.Match(m => m
        .Field(n => n.Texto)
        .Query("vestdo manchado")
        .Fuzziness(new Fuzziness("AUTO")))));   // perdoa o erro de digitação

foreach (var nota in resposta.Documents) Console.WriteLine(nota.Texto);
```

Se o servidor for **OpenSearch**, o pacote é outro: `OpenSearch.Client`.

## Manter a cópia em dia

O buscador é uma **cópia** do banco. O desafio é que ela não fique para trás:

**Do banco ao buscador**

```fluxo
Grava no banco | Junto, uma linha na outbox
Um trabalhador lê a outbox | Em segundo plano
Envia ao buscador | Pode repetir sem problema: mesma chave, mesmo documento
Algo deu errado de vez? | Reindexa tudo, a partir do banco
```

Gravar nos dois dentro do mesmo pedido parece mais direto. Quando o segundo falha, eles passam a discordar, e ninguém percebe. Por isso a [outbox](/conceitos/outbox-em-csharp).

> [!nao] Guardar só no buscador
>
> O Elasticsearch não foi feito para ser a única casa do dado. Trate-o como algo que pode ser **apagado e refeito** a qualquer momento.

> [!atencao] Meça a busca
>
> Guarde o que as pessoas procuram e **não acham**. Essa lista ensina quais sinônimos faltam, e às vezes qual produto falta na loja.
