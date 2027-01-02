> [!definicao]
>
> O documento [OpenAPI](/conceitos/openapi-no-aspnet) é um JSON enorme, ruim de ler. **Scalar** e **Swagger UI** são páginas prontas que leem esse arquivo e mostram uma documentação navegável, com um botão para **testar cada endereço**.

> [!analogia] A maquete
>
> A planta da casa está certa, mas só arquiteto entende. A **maquete** mostra o mesmo, e qualquer pessoa enxerga a sala e abre a portinha com o dedo. Scalar e Swagger UI são duas maqueteiras diferentes, trabalhando com **a mesma planta**.

```animacao
maquete-da-casa-cs
```

## Scalar

```csharp Program.cs
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();   // abre em /scalar
}

app.MapGet("/pedidos", () => new[] { "pedido 1", "pedido 2" }).WithSummary("Lista os pedidos");
app.Run();
```

```bash
curl -sL localhost:5000/scalar | grep -oE "<title>.*</title>"
curl -s -o /dev/null -w "documento: %{http_code}\n" localhost:5000/openapi/v1.json
```

```text em desenvolvimento
<title>Scalar API Reference</title>
documento: 200
```

```text em produção
documento: 404
```

Em desenvolvimento, abra `http://localhost:5000/scalar` no navegador. Em produção, nem a página nem o documento existem.

## Swagger UI

Quem já conhece a tela verde pode continuar com ela, apontando para o mesmo documento. O pacote é só o da tela, `Swashbuckle.AspNetCore.SwaggerUI`:

```csharp trecho
app.MapOpenApi();
app.UseSwaggerUI(o => o.SwaggerEndpoint("/openapi/v1.json", "Lavanderia v1"));
```

## Diferenças

| | Scalar | Swagger UI |
| --- | --- | --- |
| Aparência | Moderna, com busca | Clássica |
| Exemplos de código | Em várias linguagens | Só `curl` |
| Conhecida por quem chega | Cada vez mais | Quase todos |
| Licença | Aberta | Aberta |

## Testar endereços com login

A tela tem um campo para o token. Ele só aparece se o documento disser que a API usa um. Isso se declara com um transformador que acrescenta o esquema *bearer*, como mostra a [documentação oficial](https://learn.microsoft.com/aspnet/core/fundamentals/openapi/customize-openapi).

O token que você cola ali faz pedidos **de verdade**. Testar "apagar pedido" na tela apaga o pedido.

> [!nao] "O Swagger sumiu"
>
> Quem cria um projeto com `dotnet new webapi` e abre `/swagger` encontra 404. O modelo atual só gera o documento em `/openapi/v1.json`. A tela é por sua conta, com um dos dois pacotes.

> [!atencao] Abrir direto
>
> No `launchSettings.json`, ponha `"launchUrl": "scalar"` e `"launchBrowser": true`. Ao rodar o projeto, o navegador já abre na documentação.
