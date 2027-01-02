> [!definicao]
>
> Hora de juntar o módulo inteiro. A API recebe pedidos, calcula o preço e leva cada um pelas etapas, **sem deixar pular nenhuma**.

> [!analogia] A régua das etapas
>
> Na parede há uma régua com quatro marcas: recebido, lavando, pronto, entregue. O pedido anda **uma marca por vez, sempre para a direita**. Ninguém entrega roupa molhada, e ninguém devolve para a máquina o que já foi embora. Se a régua é clara, o código também é.

```animacao
regua-das-etapas-cs
```

## A regra, sem nada de web

```csharp Pedidos.cs
using System.Collections.Concurrent;

public enum Situacao { Recebido, Lavando, Pronto, Entregue }

public record Pedido(int Id, string Cliente, int Pecas, decimal Total, Situacao Situacao, DateTimeOffset Desde);

public class Balcao(TimeProvider relogio)
{
    private const decimal PrecoPorPeca = 9.50m;
    private readonly ConcurrentDictionary<int, Pedido> pedidos = new();
    private int ultimo;

    public IEnumerable<Pedido> Listar(Situacao? situacao) =>
        pedidos.Values.Where(p => situacao is null || p.Situacao == situacao).OrderBy(p => p.Id);

    public Pedido? Achar(int id) => pedidos.GetValueOrDefault(id);

    public Pedido Receber(string cliente, int pecas)
    {
        var total = pecas * PrecoPorPeca;
        if (pecas >= 10) total *= 0.9m; // dez peças ou mais: 10% de desconto

        var pedido = new Pedido(Interlocked.Increment(ref ultimo), cliente, pecas, total,
            Situacao.Recebido, relogio.GetLocalNow());
        return pedidos[pedido.Id] = pedido;
    }

    /// <summary>Anda uma etapa. Devolve false se já foi entregue ou se outro atendente mudou antes.</summary>
    public bool Avancar(Pedido atual, out Pedido novo)
    {
        novo = atual;
        if (atual.Situacao == Situacao.Entregue) return false;

        novo = atual with { Situacao = atual.Situacao + 1, Desde = relogio.GetLocalNow() };
        return pedidos.TryUpdate(atual.Id, novo, atual);
    }
}
```

## Os endereços

```csharp Program.cs
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<Balcao>();
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

var app = builder.Build();
var pedidos = app.MapGroup("/pedidos").WithTags("Pedidos");

pedidos.MapGet("/", (Balcao b, Situacao? situacao) => b.Listar(situacao));

pedidos.MapGet("/{id:int}", Results<Ok<Pedido>, NotFound> (int id, Balcao b) =>
    b.Achar(id) is { } p ? TypedResults.Ok(p) : TypedResults.NotFound()).WithName("VerPedido");

pedidos.MapPost("/", (NovoPedido novo, Balcao b) =>
{
    var p = b.Receber(novo.Cliente, novo.Pecas);
    return TypedResults.CreatedAtRoute(p, "VerPedido", new { id = p.Id });
})
.AddEndpointFilter(async (c, proximo) =>
    c.GetArgument<NovoPedido>(0) is { Pecas: > 0 and <= 50, Cliente.Length: > 1 }
        ? await proximo(c)
        : TypedResults.Problem("Informe o cliente e de 1 a 50 peças.", statusCode: 400));

pedidos.MapPost("/{id:int}/avancar", Results<Ok<Pedido>, NotFound, ProblemHttpResult> (int id, Balcao b) =>
    b.Achar(id) is not { } atual ? TypedResults.NotFound()
    : b.Avancar(atual, out var novo) ? TypedResults.Ok(novo)
    : TypedResults.Problem($"O pedido {id} não pode avançar.", statusCode: 409));

app.Run();

record NovoPedido(string Cliente, int Pecas);
```

## Um dia de trabalho

```bash
api=localhost:5000/pedidos
criar() { curl -s $api -H "Content-Type: application/json" -d "$1" | cut -d, -f1-5; }

criar '{"cliente":"Célia","pecas":4}'
criar '{"cliente":"Hotel Sol","pecas":20}'
criar '{"cliente":"Otávio","pecas":0}'
for i in 1 2 3 4; do curl -s -X POST $api/1/avancar | grep -oE '"(situacao|detail)":"[^"]*"'; done
curl -s "$api?situacao=Recebido" | cut -d, -f1-5
```

```text saída
{"id":1,"cliente":"Célia","pecas":4,"total":38.00,"situacao":"Recebido"
{"id":2,"cliente":"Hotel Sol","pecas":20,"total":171.000,"situacao":"Recebido"
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"Bad Request","status":400,"detail":"Informe o cliente e de 1 a 50 peças."}
"situacao":"Lavando"
"situacao":"Pronto"
"situacao":"Entregue"
"detail":"O pedido 1 não pode avançar."
[{"id":2,"cliente":"Hotel Sol","pecas":20,"total":171.000,"situacao":"Recebido"
```

O hotel ganhou 10% de desconto: 20 × 9,50 = 190, menos 19. O pedido sem peças foi recusado. Na quarta tentativa de avançar, a régua acabou.

## Repare nas escolhas

- **`TryUpdate`** só troca se ninguém mexeu antes. Dois atendentes clicando juntos não pulam uma etapa.
- **`TimeProvider`** no lugar de `DateTime.Now` permite que o teste escolha a hora.
- **`Balcao` não conhece HTTP.** Amanhã um aplicativo de caixa pode usar a mesma classe.

## Desafios

- [ ] Crie `DELETE /pedidos/{id}`, que só cancela quem ainda está em `Recebido`.
- [ ] Adicione `GET /pedidos/resumo` com quantos há em cada situação.
- [ ] Faça `?cliente=cel` filtrar por parte do nome, sem diferenciar maiúsculas.
- [ ] Transforme o preço por peça em configuração, com o [padrão Options](/conceitos/o-padrao-options-no-aspnet).

> [!nao] Situação por número
>
> `atual.Situacao + 1` depende da ordem do enum. Para uma régua reta funciona. Com desvios, como "cancelado" ou "relavar", escreva uma tabela dizendo de onde para onde se pode ir.

> [!atencao] O próximo passo
>
> Pare e ligue de novo: os pedidos sumiram. Essa falta tem nome, **persistência**, e é o assunto do [Entity Framework Core](/conceitos/o-que-e-um-orm-e-o-que-e-o-ef-core).
