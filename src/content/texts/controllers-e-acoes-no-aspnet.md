> [!definicao]
>
> Um **controller** é uma classe cujos métodos atendem pedidos HTTP. Cada método é uma **ação**. É o modelo mais antigo do ASP.NET, presente na maioria dos sistemas de empresa que você vai encontrar.

> [!analogia] O guichê com nome
>
> Nas repartições há guichês com placas: "Pedidos", "Clientes". Em cada um, uma pessoa faz **várias coisas do mesmo assunto**: consulta, cria, cancela. O controller é o guichê. As ações são o que a pessoa daquele guichê sabe fazer.

```animacao
guiche-com-nome-cs
```

## Um guichê completo

```csharp Controllers/PedidosController.cs
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class PedidosController(Balcao balcao) : ControllerBase
{
    [HttpGet]
    public IEnumerable<Pedido> Listar() => balcao.Pedidos;

    [HttpGet("{id:int}")]
    public ActionResult<Pedido> Ver(int id) =>
        balcao.Pedidos.FirstOrDefault(p => p.Id == id) is { } pedido ? pedido : NotFound();

    [HttpPost]
    public ActionResult<Pedido> Criar(NovoPedido novo)
    {
        var pedido = balcao.Receber(novo);
        return CreatedAtAction(nameof(Ver), new { id = pedido.Id }, pedido);
    }
}
```

```csharp Balcao.cs
public record Pedido(int Id, string Cliente, int Pecas);
public record NovoPedido(string Cliente, int Pecas);

public class Balcao
{
    private readonly List<Pedido> pedidos = [];
    public IReadOnlyList<Pedido> Pedidos => pedidos;

    public Pedido Receber(NovoPedido novo)
    {
        lock (pedidos)
        {
            var pedido = new Pedido(pedidos.Count + 1, novo.Cliente, novo.Pecas);
            pedidos.Add(pedido);
            return pedido;
        }
    }
}
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();     // conhece os controllers
builder.Services.AddSingleton<Balcao>();

var app = builder.Build();
app.MapControllers();                  // liga as rotas dos atributos
app.Run();
```

```bash
json="Content-Type: application/json"
curl -si localhost:5000/api/pedidos -H "$json" -d '{"cliente":"Ana","pecas":3}' | grep -E "HTTP|Location|{"
curl -s -w " [%{http_code}]\n" localhost:5000/api/pedidos/1
curl -s -w " [%{http_code}]\n" localhost:5000/api/pedidos/9
```

```text saída
HTTP/1.1 201 Created
Location: http://localhost:5000/api/Pedidos/1
{"id":1,"cliente":"Ana","pecas":3}
{"id":1,"cliente":"Ana","pecas":3} [200]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.5","title":"Not Found","status":404,"traceId":"00-73ff8c9732e7dd1121a7be524d9ed49d-5a01f292333062ee-00"} [404]
```

O 404 veio com um corpo explicando o erro, sem você pedir. É obra do `[ApiController]`.

## As peças

| Peça | Papel |
| --- | --- |
| `ControllerBase` | Traz `Ok`, `NotFound`, `CreatedAtAction` e o `User` |
| `[Route("api/[controller]")]` | `[controller]` vira `Pedidos`: o nome da classe sem "Controller" (maiúscula ou minúscula, tanto faz) |
| `[HttpGet("{id:int}")]` | Verbo e o resto do endereço |
| `ActionResult<Pedido>` | Ou o pedido, ou um resultado de erro |
| `Controller`, sem *Base* | A versão com páginas HTML; em API, use `ControllerBase` |

## O que o ApiController liga

1. **Valida sozinho**: se os campos não passam nas regras, responde 400 antes de chamar a ação.
2. **Descobre a origem** dos parâmetros: objeto vem do corpo, sem precisar de `[FromBody]`.
3. **Padroniza o erro** no formato [Problem Details](/conceitos/problem-details-no-aspnet).
4. **Exige rota por atributo**.

Sem ele, você teria de escrever `if (!ModelState.IsValid) return BadRequest(ModelState);` no começo de cada ação.

## Um por pedido

O controller nasce quando o pedido chega e vai embora no fim. Guardar uma lista em um campo dele não funciona: o próximo pedido encontra outro controller, com a lista vazia. O que precisa durar mora em um [serviço](/conceitos/tempo-de-vida-singleton-scoped-e-transient-no-aspnet).

> [!nao] Controller gigante
>
> É comum achar um `PedidosController` com 2.000 linhas, 15 dependências e regra de preço no meio. A ação deveria ter poucas linhas: recebe, chama um serviço, devolve. A cura está em [refatorar um controller gigante](/conceitos/pratica-refatorar-um-controller-gigante-no-dotnet).

> [!atencao] Async sem medo
>
> `public async Task<ActionResult<Pedido>> Ver(int id)` é o normal quando há banco no caminho. O nome da ação perde o sufixo `Async` nas rotas: `VerAsync` vira `Ver`. Lembre disso ao usar `CreatedAtAction`.
