> [!definicao]
>
> O **Refit** transforma uma **interface** em um cliente HTTP. Você escreve os métodos e anota a rota de cada um. Ele gera o código que monta a URL, envia, confere e converte o JSON.

> [!analogia] O formulário e o despachante
>
> Você não vai ao cartório. Preenche um **formulário**: o que quer, em nome de quem. O **despachante** sabe o endereço, a fila, o carimbo, e volta com o documento. Você nunca aprende o caminho do cartório. Se o formulário diz "segunda via", ele sabe o guichê.

```animacao
formulario-e-despachante-cs
```

## A interface é o cliente

```csharp Program.cs
using Refit;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddRefitClient<ITransportadora>()
    .ConfigureHttpClient(c => c.BaseAddress = new Uri(builder.Configuration["Transportadora"]!));
var app = builder.Build();

app.MapGet("/teste", async (ITransportadora t) =>
{
    var criada = await t.Agendar(new("Ana", "01000"));
    var lista = await t.Listar(cidade: "São Paulo", pagina: 2);
    var sumida = await t.Achar(99);                                  // não lança: traz o status
    return new { criada, lista, status99 = (int?)sumida.StatusCode };
});

// a transportadora de mentira
app.MapPost("/parceira/coletas", (NovaColeta n) => Results.Created("/parceira/coletas/1", new Coleta(1, n.Cliente)));
app.MapGet("/parceira/coletas", (string cidade, int pagina) => new[] { new Coleta(pagina * 10, cidade) });
app.MapGet("/parceira/coletas/{id:int}", (int id) => Results.NotFound());
app.Run();

public record NovaColeta(string Cliente, string Cep);
public record Coleta(int Id, string Cliente);

[Headers("User-Agent: lavanderia-da-rute")]
public interface ITransportadora
{
    [Post("/coletas")] Task<Coleta> Agendar([Body] NovaColeta coleta);
    [Get("/coletas")] Task<List<Coleta>> Listar(string cidade, int pagina);      // viram ?cidade=…&pagina=…
    [Get("/coletas/{id}")] Task<ApiResponse<Coleta>> Achar(int id);
}
```

```bash
curl -s localhost:5000/teste | jq -c .
```

```text saída
{"criada":{"id":1,"cliente":"Ana"},"lista":[{"id":20,"cliente":"São Paulo"}],"status99":404}
```

Ninguém implementou a `ITransportadora`. O acento de "São Paulo" foi codificado na URL sem você lembrar disso.

Aqui a regra da barra é o **contrário** do `HttpClient` puro: caminho **com** barra no começo, base sem barra no fim.

## Erros

| O método devolve | Com 404 ou 500 |
| --- | --- |
| `Task<Coleta>` | Lança `ApiException`, com o corpo em `Content` |
| `Task<ApiResponse<Coleta>>` | Não lança. Você olha `IsSuccessful`, `StatusCode` e `Error` |

Use o primeiro quando a falha é mesmo inesperada.

## Junto com o resto

Ele usa a `IHttpClientFactory` por baixo. Tudo que se pendura nela funciona igual:

```csharp trecho
builder.Services.AddRefitClient<ITransportadora>()
    .ConfigureHttpClient(…)
    .AddHttpMessageHandler<ComToken>()
    .AddStandardResilienceHandler();
```

Desde a versão 18, o `AddRefitClient` mora em um pacote à parte, o `Refit.HttpClientFactory.Reflection`, instalado junto do principal. Para Native AOT, há o `AddRefitGeneratedClient`, que recebe um [contexto de JSON](/conceitos/json-sem-reflexao-geradores-de-codigo-em-csharp) e não usa reflexão.

## Nos testes

Um ganho discreto: a dependência já **é** uma interface. `Substitute.For<ITransportadora>()` e pronto.

Mas o dublê não confere se a rota está certa. Tenha ao menos um teste contra uma resposta HTTP gravada.

## Refit ou gerador?

```ramos
A outra API publica um documento OpenAPI?
Sim, e é grande -> Gere com Kiota ou NSwag
Sim, e uso três rotas -> Refit, à mão
Não -> Refit, ou HttpClient
É a minha outra API em .NET -> Refit, ou gRPC
```

O gerador cria centenas de arquivos, sempre em dia com o documento. O Refit cria um, que você lê em um minuto.

> [!nao] Interface pública
>
> O Refit gera código ao compilar e precisa enxergar a interface. Se ela estiver dentro de outra classe ou for privada, aparece um aviso, e a chamada falha ao rodar.

> [!atencao] Ele não é a fronteira
>
> `ITransportadora` fala a língua **deles**: coleta, cep, página. Se o seu domínio pensa diferente, ponha um [adaptador](/conceitos/ports-and-adapters-em-csharp) no meio.
