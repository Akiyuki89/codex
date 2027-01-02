> [!definicao]
>
> **OpenAPI** é um formato de arquivo que descreve uma API inteira: endereços, parâmetros, corpos e respostas. Pessoas leem com uma tela bonita, e **programas** leem para gerar clientes e testes. No ASP.NET, ele é feito a partir do código.

> [!analogia] A planta da casa
>
> Para reformar uma casa, ninguém sai quebrando parede para achar o cano. Olha-se a **planta**. Se a planta é desenhada à mão por alguém de boa vontade, fica velha na primeira reforma. Aqui, a planta **se redesenha sozinha** toda vez que uma parede muda de lugar.

```animacao
planta-da-casa-cs
```

## Duas linhas

```csharp Program.cs
using System.ComponentModel;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();

var app = builder.Build();
app.MapOpenApi();            // /openapi/v1.json

var pedidos = app.MapGroup("/pedidos").WithTags("Pedidos");

pedidos.MapGet("/{id:int}", Results<Ok<Pedido>, NotFound> (
        [Description("Número impresso na comanda")] int id) =>
        id == 7 ? TypedResults.Ok(new Pedido(7, "Célia", 38m)) : TypedResults.NotFound())
    .WithName("VerPedido")
    .WithSummary("Mostra um pedido")
    .WithDescription("Use para acompanhar a situação. Não traz o histórico.");

app.Run();

/// <summary>Um pedido da lavanderia.</summary>
/// <param name="Id">Número da comanda.</param>
/// <param name="Cliente">Nome de quem deixou as roupas.</param>
/// <param name="Total">Valor em reais.</param>
record Pedido(int Id, string Cliente, decimal Total);
```

```xml Lavanderia.csproj
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <GenerateDocumentationFile>true</GenerateDocumentationFile>
    <NoWarn>$(NoWarn);1591</NoWarn>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.OpenApi" Version="10.*" />
  </ItemGroup>
</Project>
```

O `GenerateDocumentationFile` faz os comentários `///` entrarem na descrição.

```bash
curl -s localhost:5000/openapi/v1.json | python3 -c '
import json, sys
d = json.load(sys.stdin)
print("versão do formato:", d["openapi"])
g = d["paths"]["/pedidos/{id}"]["get"]
print("nome:", g["operationId"], "|", g["summary"])
print("parâmetro:", g["parameters"][0]["name"], "-", g["parameters"][0]["description"])
print("respostas:", ", ".join(g["responses"]))
for nome, campo in d["components"]["schemas"]["Pedido"]["properties"].items():
    print("  " + nome + ":", campo["description"])'
```

```text saída
versão do formato: 3.1.1
nome: VerPedido | Mostra um pedido
parâmetro: id - Número impresso na comanda
respostas: 200, 404
  id: Número da comanda.
  cliente: Nome de quem deixou as roupas.
  total: Valor em reais.
```

Ninguém escreveu que o endereço pode dar 404. Isso saiu do tipo `Results<Ok<Pedido>, NotFound>`.

## Enriquecer

| Quero dizer | Escreva |
| --- | --- |
| Um título curto | `.WithSummary("…")` ou `/// <summary>` no método |
| Em qual assunto entra | `.WithTags("Pedidos")` |
| Uma resposta que o tipo não mostra | `.ProducesProblem(409)` |
| Esconder da documentação | `.ExcludeFromDescription()` |
| Um campo obrigatório | `required` ou `[Required]` |
| Nome da operação | `.WithName("VerPedido")`: vira o nome do método no cliente gerado |

## Mudar o documento inteiro

Transformadores editam o documento antes de ele sair. Este põe título e avisa que a API usa token:

```csharp trecho
builder.Services.AddOpenApi(o => o.AddDocumentTransformer((doc, _, _) =>
{
    doc.Info.Title = "Lavanderia da Rute";
    doc.Info.Version = "1.0";
    return Task.CompletedTask;
}));
```

## Gerar no build

Com o pacote `Microsoft.Extensions.ApiDescription.Server`, o arquivo é escrito a cada `dotnet build`. Guardado no Git, ele vira um **alarme**: se alguém renomeia um campo, a mudança aparece no *pull request*, à vista de todos, antes de quebrar o aplicativo.

> [!nao] Aberto em produção
>
> O documento conta todos os seus endereços. Em API pública, é o que se quer. Em API interna, deixe só no desenvolvimento, com `if (app.Environment.IsDevelopment()) app.MapOpenApi();`, ou exija login. Esconder o documento **não protege** os endereços: quem protege é a autorização.

> [!atencao] Swashbuckle, NSwag ou isto?
>
> Até o .NET 8, o modelo de projeto vinha com o Swashbuckle. Desde o .NET 9, a geração é da própria Microsoft. Se o seu projeto antigo usa Swashbuckle e está tudo bem, não há pressa: o documento que sai é do mesmo formato.
