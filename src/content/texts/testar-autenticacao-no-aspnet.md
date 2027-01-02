> [!definicao]
>
> Para testar "só gerente estorna", o teste precisa **entrar como gerente**, sem passar por senha e token. A solução é trocar, no teste, **quem confere o crachá**. As regras de quem pode o quê continuam sendo as da API.

> [!analogia] O crachá de treinamento
>
> No dia do simulado, o pessoal usa crachás de **treinamento**: "hoje você é visitante", "você é médica". As portas não sabem da brincadeira e funcionam **como sempre**. É assim que se descobre que a farmácia abre para visitante. E os crachás de treino ficam trancados, para nunca serem usados em um dia comum.

```animacao
cracha-de-treinamento-cs
```

## O conferente de treino

```csharp Api/Program.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
    .AddPolicy("estornar", p => p.RequireRole("gerente"));
var app = builder.Build();

app.MapGet("/saude", () => "ok").AllowAnonymous();
app.MapGet("/eu", (ClaimsPrincipal eu) => eu.Identity!.Name);
app.MapPost("/estornos", () => Results.NoContent()).RequireAuthorization("estornar");
app.MapGet("/relatorio", () => "números").AllowAnonymous();   // alguém esqueceu isto aqui
app.Run();
```

```csharp Testes/Apoio.cs
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

public class ApiDeTeste : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder b) => b.ConfigureTestServices(s => s
        .AddAuthentication("Treino").AddScheme<AuthenticationSchemeOptions, CrachaDeTreino>("Treino", null));

    public HttpClient Como(string nome, string papel)
    {
        var cliente = CreateClient();
        cliente.DefaultRequestHeaders.Add("X-Treino", $"{nome};{papel}");
        return cliente;
    }
}

class CrachaDeTreino(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder u)
    : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, u)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (Request.Headers["X-Treino"].FirstOrDefault()?.Split(';') is not [var nome, var papel])
            return Task.FromResult(AuthenticateResult.NoResult());
        var eu = new ClaimsIdentity([new(ClaimTypes.Name, nome), new(ClaimTypes.Role, papel)], "Treino");
        return Task.FromResult(AuthenticateResult.Success(new(new ClaimsPrincipal(eu), "Treino")));
    }
}
```

```csharp Testes/PortasTestes.cs
using System.Net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

public class PortasTestes(ApiDeTeste api) : IClassFixture<ApiDeTeste>
{
    [Theory]
    [InlineData("gerente", HttpStatusCode.NoContent)]
    [InlineData("atendente", HttpStatusCode.Forbidden)]
    public async Task So_gerente_estorna(string papel, HttpStatusCode esperado) =>
        Assert.Equal(esperado, (await api.Como("Bia", papel).PostAsync("/estornos", null)).StatusCode);

    [Fact]
    public async Task Sem_cracha_nao_entra() =>
        Assert.Equal(HttpStatusCode.Unauthorized, (await api.CreateClient().GetAsync("/eu")).StatusCode);

    [Fact]
    public void Enderecos_abertos_sao_so_estes()
    {
        var abertos = api.Services.GetRequiredService<EndpointDataSource>().Endpoints
            .OfType<RouteEndpoint>()
            .Where(e => e.Metadata.GetMetadata<IAllowAnonymous>() is not null)
            .Select(e => e.RoutePattern.RawText);

        Assert.Equal(["/saude"], abertos);
    }
}
```

O resultado:

```text saída
failed PortasTestes.Enderecos_abertos_sao_so_estes
  Assert.Equal() Failure: Collections differ
  Expected: <generated>                                           ["/saude"]
  Actual:   IEnumerableWhereSelectIterator<RouteEndpoint, string> ["/saude", "/relatorio"]
                                                                             ↑ (pos 1)
    at PortasTestes.Enderecos_abertos_sao_so_estes() in Testes/PortasTestes.cs:26
passed PortasTestes.So_gerente_estorna(papel: "atendente", esperado: Forbidden)
passed PortasTestes.So_gerente_estorna(papel: "gerente", esperado: NoContent)
passed PortasTestes.Sem_cracha_nao_entra
Test run summary: Failed!
  total: 4
  failed: 1
  succeeded: 3
```

O último teste é o mais valioso. Ele lê **a lista de endereços da própria API** e descobriu o `/relatorio`, aberto por engano. Ninguém precisou lembrar de testar aquele endereço. Quando alguém abrir um novo de propósito, muda a lista do teste, e a mudança fica visível na revisão.

## Testar o token de verdade

O crachá de treino pula a conferência do JWT. Tenha **um ou dois** testes com token assinado por uma chave de teste, cobrindo: token certo, vencido, de outro emissor e com a assinatura mexida. Esses protegem a configuração do `AddJwtBearer`, onde mora o perigoso `ValidateAudience = false`.

## O teste das duas contas

```csharp trecho
var criado = await api.Como("ana", "cliente").PostAsJsonAsync("/pedidos", novo);
var outro = await api.Como("davi", "cliente").GetAsync(criado.Headers.Location);

Assert.Equal(HttpStatusCode.NotFound, outro.StatusCode);
```

Três linhas que pegam a falha [número um das APIs](/conceitos/autorizacao-por-recurso-no-dotnet).

> [!nao] O atalho dentro da API
>
> Nunca ponha no `Program.cs` um "se for teste, aceite qualquer um". Basta uma variável de ambiente errada em produção. O conferente de treino mora **só** no projeto de testes, que nunca é publicado.

> [!atencao] Uma tabela de quem pode o quê
>
> Uma teoria com papel, endereço e resposta esperada vira a **documentação** das permissões, e está sempre em dia, porque quebra quando mente.
