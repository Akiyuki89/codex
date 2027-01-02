> [!definicao]
>
> Uma **API inteira** em uma página, para copiar o pedaço que falta. Este programa roda do jeito que está.

> [!analogia] O mapa na parede da recepção
>
> Quem trabalha ali conhece o prédio. Mesmo assim, olha o mapa quando alguém pergunta pela **sala 12**.

## O Program.cs

```csharp api.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);

// 1. serviços
builder.Services.AddProblemDetails();          // erros em formato padrão
builder.Services.AddValidation();              // confere os atributos
builder.Services.AddSingleton<Loja>();         // um só para todos
// AddScoped: um por pedido   AddTransient: um a cada vez que pedem

var app = builder.Build();

// 2. a fila de peças, nesta ordem
app.UseExceptionHandler();
app.UseStatusCodePages();
// app.UseHttpsRedirection(); app.UseCors(); app.UseAuthentication(); app.UseAuthorization(); app.UseRateLimiter();

// 3. rotas
var pecas = app.MapGroup("/pecas");
pecas.MapGet("/", (Loja l, string? nome, int pagina = 1) => l.Listar(nome, pagina));
pecas.MapGet("/{id:int}", Results<Ok<Peca>, NotFound> (int id, Loja l) =>
    l.Achar(id) is { } p ? TypedResults.Ok(p) : TypedResults.NotFound()).WithName("peca");
pecas.MapPost("/", (Nova n, Loja l) =>
{
    var p = l.Criar(n);
    return p is null
        ? Results.Problem("já existe", statusCode: 409)
        : Results.CreatedAtRoute("peca", new { id = p.Id }, p);
});
pecas.MapDelete("/{id:int}", (int id, Loja l) => l.Tirar(id) ? Results.NoContent() : Results.NotFound());

app.Run();

public record Nova([Required, StringLength(20)] string Nome, [Range(1, 500)] decimal Preco);
record Peca(int Id, string Nome, decimal Preco);

class Loja
{
    readonly List<Peca> _l = [new(1, "camisa", 9.90m)];
    public IEnumerable<Peca> Listar(string? n, int pagina) => _l.Where(p => n is null || p.Nome.Contains(n)).Skip((pagina - 1) * 20).Take(20);
    public Peca? Achar(int id) => _l.Find(p => p.Id == id);
    public Peca? Criar(Nova n) { if (_l.Exists(p => p.Nome == n.Nome)) return null; var p = new Peca(_l.Count + 1, n.Nome, n.Preco); _l.Add(p); return p; }
    public bool Tirar(int id) => _l.RemoveAll(p => p.Id == id) > 0;
}
```

```text o que volta
GET /pecas       200  [{"id":1,"nome":"camisa","preco":9.90}]
GET /pecas/9     404  {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.5","title":"Not Found","status":404,"
GET /pecas/abc   404  {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.5","title":"Not Found","status":404,"
POST nova        201  {"id":2,"nome":"calça","preco":15}
POST repetida    409  {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.10","title":"Conflict","status":409,"
POST preço 0     400  {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation er
DELETE /pecas/1  204  
```

O `public` no `record Nova` importa: a validação embutida **pula** os tipos que não são públicos, sem avisar.

## De onde vem cada coisa

| No método | Vem de |
| --- | --- |
| `int id`, com `{id}` na rota | O endereço |
| `string? nome` | `?nome=` |
| Um `record` | O corpo, em JSON |
| Um serviço registrado | O container |
| `[FromHeader(Name = "X-Loja")] string loja` | O cabeçalho |
| `[AsParameters] Filtro f` | Vários juntos |
| `IFormFile foto` | Arquivo enviado |
| `ClaimsPrincipal user` | Quem está logado |
| `HttpContext`, `CancellationToken` | O próprio ASP.NET |

## Qual resposta

| | Quando |
| --- | --- |
| 200 | Deu certo, e aqui está |
| 201 | Criei. Veja em `Location` |
| 202 | Recebi, faço depois |
| 204 | Deu certo, e não há o que mostrar |
| 400 | O pedido está malformado |
| 401 | Não sei quem é você |
| 403 | Sei, e você não pode |
| 404 | Não existe |
| 409 | Conflito com o que já está lá |
| 422 | Entendi, e a regra não deixa |
| 429 | Pedidos demais |
| 500 | Erro **meu** |

## Proteger

```csharp trecho
builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorizationBuilder().AddPolicy("gerente", p => p.RequireRole("gerente"));

app.MapDelete("/pecas/{id}", …).RequireAuthorization("gerente");
app.MapPost("/entrar", …).AllowAnonymous().RequireRateLimiting("login");
```

## Configurar

```csharp trecho
builder.Services.AddOptions<Smtp>().BindConfiguration("Smtp").ValidateDataAnnotations().ValidateOnStart();
var banco = builder.Configuration.GetConnectionString("Lavanderia");
```

A última vence: `appsettings.json`, depois `appsettings.Production.json`, *user secrets*, variáveis de ambiente e linha de comando. Em variáveis, dois sublinhados separam: `Smtp__Servidor`.

## Chamar outro serviço

```csharp trecho
builder.Services.AddHttpClient<Cep>(c => c.BaseAddress = new("https://…")).AddStandardResilienceHandler();
```

> [!atencao] Scoped em Singleton
>
> Um serviço de fundo é único para o programa. Para usar o `DbContext` nele, abra um escopo: `using var e = fabrica.CreateScope();`.
