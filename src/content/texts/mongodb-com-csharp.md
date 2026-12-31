> [!definicao]
>
> O **MongoDB.Driver** é o driver oficial para .NET. As fichas são classes ou records, e as consultas podem ser escritas em **LINQ**.

> [!analogia] Formulário que se traduz sozinho
>
> Você preenche em português, e o formulário chega ao outro lado **já em japonês**. O LINQ é o que você escreve. O que chega ao banco é um filtro do MongoDB. Só que algumas gírias **não têm tradução**.

```animacao
formulario-que-traduz-mongodb
```

Este artigo foi montado com a documentação oficial do driver, versão 3, em dezembro de 2026. Os trechos não foram executados aqui, ao contrário dos outros desta seção.

## Instalar

```bash instalar
dotnet add package MongoDB.Driver
```

## A ficha

```csharp Produto.cs
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

public record Produto
{
    [BsonId, BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; init; }

    [BsonElement("nome")]
    public required string Nome { get; init; }

    [BsonElement("preco"), BsonRepresentation(BsonType.Decimal128)]
    public decimal Preco { get; init; }

    [BsonElement("tags")]
    public List<string> Tags { get; init; } = [];
}
```

`BsonRepresentation` diz como guardar. Na versão 3, o `decimal` já vai como `Decimal128`. Nas anteriores, virava **texto**, e a ordem e a soma saíam erradas. Deixar escrito evita surpresa com fichas antigas.

## Buscar e mudar

```csharp Program.cs
using MongoDB.Driver;

var cliente = new MongoClient(Environment.GetEnvironmentVariable("MONGODB_URI"));
var produtos = cliente.GetDatabase("loja").GetCollection<Produto>("produtos");

await produtos.InsertOneAsync(new Produto { Nome = "Caneca", Preco = 30m, Tags = ["casa"] });

// com LINQ
var baratos = await produtos.AsQueryable()
    .Where(p => p.Preco < 100 && p.Tags.Contains("casa"))
    .OrderBy(p => p.Nome)
    .ToListAsync();

// com construtores
var filtro = Builders<Produto>.Filter.Eq(p => p.Nome, "Caneca");
var mudanca = Builders<Produto>.Update.Inc(p => p.Preco, 5m).AddToSet(p => p.Tags, "promo");
var resultado = await produtos.UpdateOneAsync(filtro, mudanca);
Console.WriteLine(resultado.ModifiedCount);
```

Os dois jeitos convivem. O LINQ é gostoso para ler. Os construtores cobrem tudo o que o MongoDB faz, como `$push` com `$slice`.

## No ASP.NET Core

```csharp trecho
builder.Services.AddSingleton<IMongoClient>(_ =>
    new MongoClient(builder.Configuration.GetConnectionString("Mongo")));
builder.Services.AddScoped(sp => sp.GetRequiredService<IMongoClient>().GetDatabase("loja"));
```

**Singleton**, e não `Scoped`: o cliente guarda o [pool](/conceitos/pool-de-conexoes-do-mongodb) e serve a todos os pedidos.

## Entity Framework Core

O pacote `MongoDB.EntityFrameworkCore` é o provedor oficial. Você usa `DbContext` e `SaveChanges`, como com SQL. É confortável para quem vem de lá. Agregações e recursos próprios do MongoDB continuam mais à mão no driver.

```ramos
Driver ou Entity Framework?
A equipe já usa EF, e as telas são cadastros -> EF
Muita agregação, listas e mudanças parciais -> Driver
Os dois -> Podem dividir o mesmo MongoClient
```

> [!nao] LINQ sem tradução
>
> Um método seu dentro do `Where`, como `p => MeuTeste(p.Nome)`, não existe no banco, e o driver lança `ExpressionNotSupportedException`. Não "conserte" pondo `ToList()` antes: isso baixa a coleção inteira.

> [!atencao] Veja o que foi gerado
>
> Com o log do driver em nível `Debug`, ou chamando `ToString()` na consulta LINQ, aparece o pipeline de verdade. É o que você leva para o [`explain`](/conceitos/explain-no-mongodb).
