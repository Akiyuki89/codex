> [!definicao]
>
> Com **Native AOT**, a sua API é traduzida **inteira** para a língua do processador na hora de publicar. Sai um arquivo só. Ele parte quase na hora e ocupa pouca memória. Em troca, nem toda biblioteca serve, e a publicação demora mais.

> [!analogia] O carro de passeio e o de corrida
>
> No de corrida, tiraram o rádio, o banco de trás e o estepe. Ele arranca **na hora**, e é leve. Só que não dá para pôr um reboque no caminho: tudo foi decidido **na oficina**. Para a viagem da família, o de passeio é melhor.

```animacao
passeio-e-corrida-cs
```

## Uma API pronta para isso

```csharp Program.cs
using System.Text.Json.Serialization;

var builder = WebApplication.CreateSlimBuilder(args);                 // só o essencial
builder.Logging.ClearProviders();
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.TypeInfoResolverChain.Insert(0, Contexto.Default));

var app = builder.Build();
app.MapGet("/pedidos/{id:int}", (int id) => id == 7
    ? Results.Ok(new Pedido(7, "Ana", 29.70m))
    : Results.NotFound());
app.Run();

record Pedido(int Id, string Cliente, decimal Valor);

[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(Pedido))]                                    // um para cada tipo que entra ou sai
partial class Contexto : JsonSerializerContext;
```

```xml Lavanderia.csproj
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <PublishAot>true</PublishAot>
    <InvariantGlobalization>true</InvariantGlobalization>
  </PropertyGroup>
</Project>
```

O modelo `dotnet new webapiaot` já cria assim.

## Comparar os dois

Publicamos duas vezes: com AOT, e do jeito comum levando o .NET junto.

```bash terminal
dotnet publish -o aot
dotnet publish -o comum -p:PublishAot=false --self-contained
```

```text medido
            tamanho   1ª resposta  memória depois
aot           10 MB          17 ms            20 MB
comum        106 MB         149 ms            67 MB
```

Os números são desta máquina. A **proporção** é o que interessa.

## Quando vale

```ramos
Como esta API roda?
Liga e desliga o tempo todo, como função na nuvem -> Vale muito
Muitas cópias pequenas, conta de memória alta -> Vale testar
Ligada o mês inteiro, com EF Core e controllers -> Fique no comum
```

Depois de **quente**, o jeito comum costuma empatar ou ganhar em velocidade: o compilador vai melhorando o código enquanto ele roda. O AOT não muda mais.

## O que funciona

| Serve | Não serve |
| --- | --- |
| Minimal APIs | Controllers, Razor Pages, Blazor Server |
| JWT, CORS, limite de taxa, health checks | Sessão |
| gRPC | SignalR, só em parte |
| Npgsql, Dapper.AOT | EF Core: ainda experimental |
| OpenTelemetry, Serilog com cuidado | Bibliotecas que dependem de reflexão |

Confira na documentação da versão que você usa: a coluna da esquerda cresce a cada ano.

## Os avisos não são enfeite

A publicação pode mostrar `IL2026` ou `IL3050`. Querem dizer: "este trecho pode **quebrar** depois de publicado". Em modo de desenvolvimento, tudo funciona, porque ali o .NET comum está rodando. Trate cada aviso como erro, e **teste o arquivo publicado**, e não só o `dotnet run`.

O esquecimento mais comum é um tipo sem `[JsonSerializable]`. A API responde 500 na primeira vez que alguém o usa.

> [!nao] Um sistema de cada vez
>
> O arquivo feito no Linux não roda no Windows, e o de processador x64 não roda no ARM. Publique dentro de um container do sistema de destino. A imagem `sdk` com o sufixo `-aot` já traz o que falta.

> [!atencao] O meio do caminho
>
> Sem trocar nada no código, `PublishReadyToRun` deixa boa parte já compilada e acelera a partida do jeito comum. O pacote fica maior, e tudo continua funcionando. Tente **antes** do AOT.
