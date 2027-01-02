> [!definicao]
>
> O **MongoDB** guarda **documentos**, que são como objetos em JSON, em vez de linhas em tabelas. O pedido vai com as peças **dentro**. Em C#, o pacote oficial `MongoDB.Driver` transforma as suas classes em documentos e de volta.

> [!analogia] A pasta e o fichário
>
> No fichário (banco de tabelas), o pedido está em uma ficha, as peças em outra gaveta, o cliente em uma terceira. Na **pasta** (documento), tudo do pedido 7 está junto: abre-se uma e vê-se o todo. Ótimo para consultar **um** pedido. Somar todas as camisas da loja exige abrir pasta por pasta.

```animacao
pasta-e-fichario-cs
```

## Gravar, buscar, mudar

```csharp mongo.cs
#:package MongoDB.Driver@3.*
#:property PublishAot=false
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Driver;
using MongoDB.Driver.Linq;

using var cliente = new MongoClient("mongodb://localhost:27017");
var pedidos = cliente.GetDatabase("lavanderia").GetCollection<Pedido>("pedidos");
await pedidos.DeleteManyAsync(FilterDefinition<Pedido>.Empty);

await pedidos.InsertManyAsync([
    new("Ana", "recebido", [new("camisa", 9m), new("vestido", 38m)]),
    new("Davi", "recebido", [new("calça", 12m)]),
]);

// LINQ, traduzido para uma consulta do MongoDB
var comVestido = await pedidos.AsQueryable()
    .Where(p => p.Pecas.Any(x => x.Tipo == "vestido"))
    .Select(p => new { p.Cliente, Total = p.Pecas.Sum(x => x.Preco) })
    .ToListAsync();
Console.WriteLine($"com vestido: {comVestido[0].Cliente}, {comVestido[0].Total:C}");

// mudar só um pedaço do documento, sem ler antes
var mudou = await pedidos.UpdateOneAsync(
    p => p.Cliente == "Davi" && p.Situacao == "recebido",
    Builders<Pedido>.Update.Set(p => p.Situacao, "lavando").Push(p => p.Pecas, new Peca("gravata", 7m)));
Console.WriteLine($"mudou: {mudou.ModifiedCount}");

var davi = await pedidos.Find(p => p.Cliente == "Davi").SingleAsync();
davi.Id = ObjectId.Empty;   // só para a saída caber igual toda vez
Console.WriteLine(davi.ToBsonDocument());

record Peca(string Tipo, [property: BsonRepresentation(BsonType.Decimal128)] decimal Preco);

record Pedido(string Cliente, string Situacao, List<Peca> Pecas)
{
    public ObjectId Id { get; set; }
}
```

O resultado:

```text saída
com vestido: Ana, R$ 47,00
mudou: 1
{ "Cliente" : "Davi", "Situacao" : "lavando", "Pecas" : [{ "Tipo" : "calça", "Preco" : { "$numberDecimal" : "12" } }, { "Tipo" : "gravata", "Preco" : { "$numberDecimal" : "7" } }], "_id" : { "$oid" : "000000000000000000000000" } }
```

Nenhuma tabela foi criada, nem migration. A coleção nasceu no primeiro `Insert`. Sem o `BsonRepresentation`, o `decimal` iria como **texto**, e o banco não conseguiria somar.

## Em uma API

```csharp trecho
builder.Services.AddSingleton<IMongoClient>(_ =>
    new MongoClient(builder.Configuration.GetConnectionString("Mongo")));
builder.Services.AddSingleton(s => s.GetRequiredService<IMongoClient>()
    .GetDatabase("lavanderia").GetCollection<Pedido>("pedidos"));

app.MapGet("/pedidos/{id}", async (string id, IMongoCollection<Pedido> pedidos) =>
    ObjectId.TryParse(id, out var chave) && await pedidos.Find(p => p.Id == chave).FirstOrDefaultAsync() is { } p
        ? Results.Ok(p) : Results.NotFound());
```

O `MongoClient` já tem o estoque de conexões dentro. Criar um a cada pedido abre centenas de conexões.

## Tabelas ou documentos?

```ramos
Como são os meus dados?
Muitas ligações entre coisas diferentes -> PostgreSQL ou SQL Server
Relatórios somando tudo de vários jeitos -> PostgreSQL ou SQL Server
Cada item tem um formato, lido sempre inteiro -> MongoDB
Só um pedaço varia -> PostgreSQL com coluna JSON
```

Não ter esquema **no banco** não quer dizer que ele não existe: ele passa a morar no seu código, e os documentos antigos continuam com o formato de quando nasceram.

## Com o EF Core

Existe o provedor `MongoDB.EntityFrameworkCore`, oficial, que permite usar `DbContext`. Serve a quem já conhece o EF e quer operações comuns. As funções próprias do MongoDB ficam no driver.

> [!nao] Índice também existe aqui
>
> Sem ele, cada busca lê a coleção inteira, igual a uma tabela. Crie na partida com `pedidos.Indexes.CreateOneAsync(…)`, ou à parte, no deploy.

> [!atencao] Atualizar com a situação no filtro
>
> O `p.Situacao == "recebido"` no filtro do `UpdateOneAsync` não é enfeite. Se outra pessoa já mudou o pedido, `ModifiedCount` volta **zero**, e você percebe a disputa sem trava nenhuma.
