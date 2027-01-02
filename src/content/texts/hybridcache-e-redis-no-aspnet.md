> [!definicao]
>
> O **`HybridCache`** é o cache atual do .NET. Ele olha primeiro na **memória do processo**, depois em um **cache compartilhado** por todas as cópias da API, geralmente o Redis, e só então vai à fonte. E garante que, com o cache vazio, **um só** vá buscar enquanto os outros esperam.

> [!analogia] A garrafa de água
>
> Cada funcionário tem uma **garrafa na mesa** (memória local). Acabou, enche no **bebedouro do andar** (Redis), que é de todos. Só quando o bebedouro seca alguém desce ao **poço** (banco). E aí não desce o andar inteiro: desce **um**, e os demais aguardam o balde.

```animacao
garrafa-e-bebedouro-cs
```

## A fila educada

Cem pedidos chegam juntos, com o cache vazio. Veja quantos foram ao banco em cada tipo de cache:

```csharp fila.cs
#:package Microsoft.Extensions.Caching.Hybrid@10.*
#:package Microsoft.Extensions.DependencyInjection@10.*
#:property PublishAot=false
using Microsoft.Extensions.Caching.Hybrid;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.DependencyInjection;

var servicos = new ServiceCollection().AddMemoryCache();
servicos.AddHybridCache();
await using var caixa = servicos.BuildServiceProvider();

var idas = 0;
async Task<string> Banco()
{
    Interlocked.Increment(ref idas);
    await Task.Delay(200);
    return "tabela de preços";
}

var memoria = caixa.GetRequiredService<IMemoryCache>();
await Task.WhenAll(Enumerable.Range(0, 100).Select(_ => memoria.GetOrCreateAsync("precos", _ => Banco())));
Console.WriteLine($"IMemoryCache: {idas} idas ao banco");

idas = 0;
var hibrido = caixa.GetRequiredService<HybridCache>();
await Task.WhenAll(Enumerable.Range(0, 100).Select(_ => hibrido.GetOrCreateAsync("precos", async _ => await Banco()).AsTask()));
Console.WriteLine($"HybridCache:  {idas} ida ao banco");
```

O resultado:

```text saída
IMemoryCache: 100 idas ao banco
HybridCache:  1 ida ao banco
```

Esse aperto de todos ao mesmo tempo tem nome: **estouro da boiada** (*cache stampede*). É o momento em que o cache vence, e o banco cai.

## Com o Redis, em uma API

```csharp Program.cs
using Microsoft.Extensions.Caching.Hybrid;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddStackExchangeRedisCache(o =>
    o.Configuration = builder.Configuration.GetConnectionString("Redis"));

builder.Services.AddHybridCache(o => o.DefaultEntryOptions = new()
{
    Expiration = TimeSpan.FromMinutes(10),          // no Redis
    LocalCacheExpiration = TimeSpan.FromMinutes(1), // na memória
});

var app = builder.Build();
var leituras = 0;

app.MapGet("/clientes/{id:int}", async (int id, HybridCache cache, CancellationToken cancelar) =>
    await cache.GetOrCreateAsync(
        $"cliente:{id}",
        async _ => { leituras++; await Task.Delay(50); return new Cliente(id, "Ana", leituras); },
        tags: ["clientes"],
        cancellationToken: cancelar));

app.MapDelete("/cache/clientes", (HybridCache cache) => cache.RemoveByTagAsync("clientes"));

app.Run();

record Cliente(int Id, string Nome, int LidoDoBanco);
```

```bash
curl -s localhost:5000/clientes/7; echo
curl -s localhost:5000/clientes/7; echo
curl -s -X DELETE localhost:5000/cache/clientes
curl -s localhost:5000/clientes/7; echo
```

```text saída
{"id":7,"nome":"Ana","lidoDoBanco":1}
{"id":7,"nome":"Ana","lidoDoBanco":1}
{"id":7,"nome":"Ana","lidoDoBanco":2}
```

E no Redis ficou guardado:

```text chaves no Redis
cliente:7
__MSFT_HCT__clientes
```

A chave `cliente:7` é a entrada. As outras são marcas de tempo das etiquetas: "tudo que tem a etiqueta `clientes` e é mais velho do que isto não vale mais".

## Usar o Redis direto

Nem tudo é cache. Contador, fila, trava e *ranking* usam o cliente oficial, `StackExchange.Redis`:

```csharp contador.cs
#:package StackExchange.Redis@3.*
#:property PublishAot=false
using StackExchange.Redis;

await using var redis = await ConnectionMultiplexer.ConnectAsync("localhost:6379");
var banco = redis.GetDatabase();
await banco.KeyDeleteAsync(["visitas", "ranking"]);

await Task.WhenAll(Enumerable.Range(0, 50).Select(_ => banco.StringIncrementAsync("visitas")));
Console.WriteLine($"visitas: {await banco.StringGetAsync("visitas")}");

await banco.SortedSetIncrementAsync("ranking", "Ana", 3);
await banco.SortedSetIncrementAsync("ranking", "Davi", 5);
foreach (var (nome, pontos) in (await banco.SortedSetRangeByRankWithScoresAsync("ranking", 0, 2, Order.Descending)).Select(e => (e.Element, e.Score)))
    Console.WriteLine($"{nome}: {pontos}");
```

O resultado:

```text saída
visitas: 50
Davi: 5
Ana: 3
```

A conexão (`ConnectionMultiplexer`) é **uma para o programa inteiro**. Registre como *singleton*. Os comandos do Redis estão na [trilha dele](/conceitos/estruturas-do-redis).

## O que mudou de outros tempos

| Peça | Situação |
| --- | --- |
| `IMemoryCache` | Continua ótimo para uma cópia só |
| `IDistributedCache` | A base antiga: trabalha com bytes, e você converte tudo |
| `HybridCache` | Une os dois, com fila e etiquetas. Ponto de partida |

> [!nao] O atraso entre as cópias
>
> Ao apagar uma entrada, ela some do Redis e da memória **desta** cópia. As outras seguem com a garrafa delas até vencer. Por isso o prazo local é curto. Se um minuto de dado velho é inaceitável, não use cache nesse dado.

> [!atencao] O Redis pode cair
>
> Quando ele não responde, o `HybridCache` segue com a memória e com a fonte. O site fica mais lento, e continua de pé. Teste isso de propósito, desligando o Redis no seu computador.
