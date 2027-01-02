> [!definicao]
>
> **`HttpClient`** é a classe do .NET para chamar outras APIs. Ela parece simples de usar, e tem uma armadilha famosa: criar uma nova a cada chamada **esgota as conexões** da máquina. A **`IHttpClientFactory`** cuida disso.

> [!analogia] O telefone da loja
>
> Para ligar para a transportadora, ninguém **compra um telefone novo**, liga uma vez e joga fora. Em um dia, faltariam linhas na cidade. A loja tem **um** aparelho, com o número na memória e a saudação pronta. Mas, se a transportadora mudar de número, alguém precisa **atualizar a memória** de vez em quando.

```animacao
telefone-da-loja-cs
```

## Um cliente com nome

```csharp Program.cs
using System.Net;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddHttpClient<Transportadora>(c =>
{
    c.BaseAddress = new Uri(builder.Configuration["Transportadora"]!);   // termina com barra
    c.DefaultRequestHeaders.Add("X-Loja", "rute");
    c.Timeout = TimeSpan.FromSeconds(5);
});
var app = builder.Build();

app.MapGet("/frete/{cep}", async (string cep, Transportadora t, CancellationToken c) =>
    await t.CotarAsync(cep, c) is { } cotacao ? Results.Ok(cotacao) : Results.NotFound());

// uma transportadora de mentira, no mesmo programa
app.MapGet("/parceira/cotacoes/{cep}", (string cep, HttpRequest r) =>
    cep == "01000" ? Results.Ok(new { cep, valor = 12.5m, loja = r.Headers["X-Loja"].ToString() }) : Results.NotFound());

app.Run();

public record Cotacao(string Cep, decimal Valor, string Loja);

public class Transportadora(HttpClient http)
{
    public async Task<Cotacao?> CotarAsync(string cep, CancellationToken cancelar)
    {
        using var r = await http.GetAsync($"cotacoes/{Uri.EscapeDataString(cep)}", cancelar);
        if (r.StatusCode == HttpStatusCode.NotFound) return null;   // resposta esperada, e não erro
        r.EnsureSuccessStatusCode();                                // o resto vira exceção
        return await r.Content.ReadFromJsonAsync<Cotacao>(cancelar);
    }
}
```

```bash
curl -s localhost:5000/frete/01000; echo
curl -s -o /dev/null -w "%{http_code}\n" localhost:5000/frete/99999
```

```text saída
{"cep":"01000","valor":12.5,"loja":"rute"}
404
```

Quem usa a `Transportadora` não sabe que existe HTTP. E o endereço vem da configuração.

## A armadilha, explicada

Uma conexão fechada ainda ocupa a porta por um ou dois minutos. `using var http = new HttpClient()` dentro de um método chamado mil vezes por minuto acaba com as portas livres, e surgem erros de *socket*.

O outro extremo, um `static` para sempre, tem o problema contrário: ele guarda o endereço, e se o DNS mudar, continua ligando para o servidor **antigo**.

A fábrica resolve os dois: guarda a parte cara e a renova a cada dois minutos.

Fora do ASP.NET, sem contêiner de dependências:

```csharp trecho
static readonly HttpClient http = new(new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(2) });
```

## A barra do fim

| `BaseAddress` | Caminho | Resultado |
| --- | --- | --- |
| `https://api.x.com/v1/` | `cotacoes/1` | `https://api.x.com/v1/cotacoes/1` |
| `https://api.x.com/v1` | `cotacoes/1` | `https://api.x.com/cotacoes/1`: perdeu o v1 |
| `https://api.x.com/v1/` | `/cotacoes/1` | `https://api.x.com/cotacoes/1`: perdeu o v1 |

Base **com** barra, caminho **sem**. É a causa de metade dos 404 misteriosos.

## Algo em toda chamada

Um `DelegatingHandler` é um middleware do lado de quem chama. O uso clássico é pôr o token:

```csharp trecho
class ComToken(Tokens tokens) : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken c)
    {
        r.Headers.Authorization = new("Bearer", await tokens.AtualAsync(c));
        return await base.SendAsync(r, c);
    }
}

builder.Services.AddTransient<ComToken>();
builder.Services.AddHttpClient<Transportadora>(…).AddHttpMessageHandler<ComToken>();
```

## Arquivo grande

`GetAsync` guarda a resposta **inteira** na memória. Para baixar um arquivo, peça só os cabeçalhos e copie aos poucos:

```csharp trecho
using var r = await http.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, cancelar);
await using var destino = File.Create("nota.pdf");
await r.Content.CopyToAsync(destino, cancelar);
```

> [!nao] Cliente tipado em singleton
>
> A `Transportadora` guardada em um *singleton* segura o mesmo `HttpClient` para sempre, e a renovação deixa de valer. Em *singletons*, injete a `IHttpClientFactory` e peça um cliente a cada uso.

> [!atencao] Endereço que veio do usuário
>
> Se a URL veio de fora, a sua API pode ser usada para alcançar serviços internos. Aceite só endereços de uma lista sua. Veja a [lista de segurança](/conceitos/lista-de-verificacao-de-seguranca-do-aspnet).
