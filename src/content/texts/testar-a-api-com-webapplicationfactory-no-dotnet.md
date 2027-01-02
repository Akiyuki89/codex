> [!definicao]
>
> O **`WebApplicationFactory`** sobe a sua API **dentro do teste**, com o `Program.cs` de verdade. O teste ganha um `HttpClient` e faz pedidos de verdade. Passa por rotas, validação, JSON e autorização, sem usar a rede.

> [!analogia] O ensaio geral
>
> Testar cada ator sozinho, decorando as falas, é bom. Mas é no **ensaio geral** que se descobre que a porta do cenário abre para o lado errado. Com figurino, luz e palco, e **sem público**. Só o canhão de confete é de mentira, porque limpar custa caro.

```animacao
ensaio-geral-cs
```

## A API e o ensaio

```csharp Api/Program.cs
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
builder.Services.AddProblemDetails();
builder.Services.AddSingleton<IMensageiro, MensageiroDaOperadora>();
builder.Services.AddSingleton<Pedidos>();
var app = builder.Build();

app.MapPost("/pedidos", (Novo n, Pedidos pedidos) =>
{
    var id = pedidos.Guardar(n);
    return Results.Created($"/pedidos/{id}", new { id, n.Cliente });
});

app.MapPost("/pedidos/{id:int}/aviso", async (int id, Pedidos pedidos, IMensageiro m) =>
{
    if (pedidos.Achar(id) is not { } p) return Results.NotFound();
    await m.EnviarAsync(p.Telefone, $"Pedido {id} pronto");
    return Results.Accepted();
});

app.Run();

public record Novo([Required, StringLength(80, MinimumLength = 2)] string Cliente, [Required] string Telefone);
public interface IMensageiro { Task EnviarAsync(string telefone, string texto); }
public class MensageiroDaOperadora : IMensageiro
{
    public Task EnviarAsync(string telefone, string texto) => throw new("Isto custaria dinheiro de verdade!");
}
public class Pedidos
{
    readonly List<Novo> lista = [];
    public int Guardar(Novo n) { lista.Add(n); return lista.Count; }
    public Novo? Achar(int id) => lista.ElementAtOrDefault(id - 1);
}
```

```csharp Testes/PedidosTestes.cs
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

public class ApiDeTeste : WebApplicationFactory<Program>
{
    public MensageiroDeMentira Mensageiro { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        builder.ConfigureTestServices(s => s.AddSingleton<IMensageiro>(Mensageiro));   // o último registro vence
}

public class MensageiroDeMentira : IMensageiro
{
    public List<string> Enviadas { get; } = [];
    public Task EnviarAsync(string telefone, string texto) { Enviadas.Add($"{telefone}: {texto}"); return Task.CompletedTask; }
}

public class PedidosTestes(ApiDeTeste api) : IClassFixture<ApiDeTeste>
{
    readonly HttpClient cliente = api.CreateClient();

    [Fact]
    public async Task Cria_e_avisa()
    {
        var criado = await cliente.PostAsJsonAsync("/pedidos", new { cliente = "Ana", telefone = "1111" });
        Assert.Equal(HttpStatusCode.Created, criado.StatusCode);

        var aviso = await cliente.PostAsync($"{criado.Headers.Location}/aviso", null);
        Assert.Equal(HttpStatusCode.Accepted, aviso.StatusCode);
        Assert.Contains(api.Mensageiro.Enviadas, m => m.StartsWith("1111"));
    }

    [Theory]
    [InlineData("A", "1111")]
    [InlineData("Ana", null)]
    public async Task Recusa_dado_errado(string nome, string? telefone)
    {
        var r = await cliente.PostAsJsonAsync("/pedidos", new { cliente = nome, telefone });
        Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        Assert.Equal("application/problem+json", r.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Pedido_que_nao_existe_da_404() =>
        Assert.Equal(HttpStatusCode.NotFound, (await cliente.PostAsync("/pedidos/999/aviso", null)).StatusCode);
}
```

O resultado:

```text saída
passed PedidosTestes.Pedido_que_nao_existe_da_404
passed PedidosTestes.Recusa_dado_errado(nome: "A", telefone: "1111")
passed PedidosTestes.Recusa_dado_errado(nome: "Ana", telefone: null)
passed PedidosTestes.Cria_e_avisa
Test run summary: Passed!
  total: 4
  failed: 0
  succeeded: 4
```

O mensageiro de verdade lança uma exceção se for chamado. Não foi. Todo o resto é a API **como ela é**.

## Como ele acha o Program

Com minimal APIs, o compilador cria a classe `Program` escondida. Desde o .NET 10, ela já nasce pública para isto. Em versões anteriores, acrescente no fim do `Program.cs`:

```csharp trecho
public partial class Program;
```

## Mudar a configuração

```csharp trecho
builder.UseEnvironment("Testes");
builder.UseSetting("ConnectionStrings:Lavanderia", conexaoDoTeste);
```

`UseSetting` vale antes de o `Program.cs` ler a configuração. É o jeito mais seguro de trocar a string do banco.

## Falhou com 500 e não diz por quê

O corpo vem sem detalhes, de propósito. Ponha o ambiente em `Development`, ou leia o log da API, que o xUnit mostra junto do teste que falhou.

## Quantos destes?

Cada um leva alguns milissegundos depois que a API sobe. Dá para ter **centenas**. Um bom ponto de partida: para cada endereço, o caminho feliz, uma entrada errada, um 404 e um 403. As contas e regras ficam nos testes de unidade, que são ainda mais rápidos.

> [!nao] Estado que vaza
>
> A API é dividida por toda a classe, e o que um teste grava, o outro vê. Use dados próprios em cada um, e não confira "a lista tem exatamente um item".

> [!atencao] Navegador e porta de verdade
>
> Desde o .NET 10, `UseKestrel()` na fábrica abre uma porta real. Serve para apontar o [Playwright](/conceitos/testes-de-ponta-a-ponta-com-playwright-para-dotnet) para a mesma API do teste.
