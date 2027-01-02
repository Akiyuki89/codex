> [!definicao]
>
> Políticas respondem "ela pode **ver pedidos**?". Falta a segunda pergunta: "ela pode ver **este** pedido?". Essa depende do **registro**, e é a que mais se esquece. A OWASP põe essa falha em primeiro lugar entre os riscos de APIs.

> [!analogia] A chave do quarto
>
> Todo hóspede tem direito a **entrar em quartos**: por isso recebeu um cartão. Mas o cartão do 207 não abre o 208. Se abrisse, o hotel teria um problema sério, e o hóspede do 207 nem precisaria de má intenção: bastou errar a porta. Conferir "é hóspede?" não é conferir "é o quarto **dele**?".

```animacao
cartao-do-quarto-cs
```

## Errado e certo, lado a lado

```csharp trecho
// falta uma pergunta: qualquer cliente logado vê qualquer pedido
app.MapGet("/pedidos/{id:int}", async (int id, LavanderiaDb banco) =>
    await banco.Pedidos.FindAsync(id)).RequireAuthorization();

// o dono entra na consulta
app.MapGet("/pedidos/{id:int}", async (int id, ClaimsPrincipal eu, LavanderiaDb banco) =>
    await banco.Pedidos.FirstOrDefaultAsync(p => p.Id == id && p.ClienteId == eu.Id()) is { } p
        ? Results.Ok(p) : Results.NotFound()).RequireAuthorization();
```

A segunda forma tem uma vantagem: o pedido alheio **nem sai do banco**. E responde 404, sem confirmar que aquele número existe.

## Quando a regra é maior

"O dono vê. O gerente da mesma loja vê. Cancelar, só o dono, e enquanto não estiver pronto." Isso não cabe em um `Where`. Busque o pedido e pergunte ao serviço de autorização:

```csharp Program.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authorization.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication("Teste").AddScheme<Microsoft.AspNetCore.Authentication.AuthenticationSchemeOptions, Crachas>("Teste", null);
builder.Services.AddAuthorization();
builder.Services.AddSingleton<IAuthorizationHandler, RegrasDoPedido>();
var app = builder.Build();

var pedidos = new Dictionary<int, Pedido>
{
    [7] = new(7, Dono: "ana", Loja: "centro", Situacao: "recebido"),
    [8] = new(8, Dono: "ana", Loja: "centro", Situacao: "pronto"),
};

app.MapGet("/pedidos/{id:int}", (int id, ClaimsPrincipal eu, IAuthorizationService regras) => Tentar(id, eu, regras, Acao.Ver));
app.MapDelete("/pedidos/{id:int}", (int id, ClaimsPrincipal eu, IAuthorizationService regras) => Tentar(id, eu, regras, Acao.Cancelar));
app.Run();

async Task<IResult> Tentar(int id, ClaimsPrincipal eu, IAuthorizationService regras, OperationAuthorizationRequirement acao)
{
    if (!pedidos.TryGetValue(id, out var pedido)) return Results.NotFound();
    if (!(await regras.AuthorizeAsync(eu, pedido, Acao.Ver)).Succeeded) return Results.NotFound();   // nem admite que existe
    if (!(await regras.AuthorizeAsync(eu, pedido, acao)).Succeeded) return Results.Forbid();
    return Results.Ok($"{acao.Name}: ok");
}

record Pedido(int Id, string Dono, string Loja, string Situacao);

static class Acao
{
    public static readonly OperationAuthorizationRequirement Ver = new() { Name = nameof(Ver) };
    public static readonly OperationAuthorizationRequirement Cancelar = new() { Name = nameof(Cancelar) };
}

class RegrasDoPedido : AuthorizationHandler<OperationAuthorizationRequirement, Pedido>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext c, OperationAuthorizationRequirement acao, Pedido pedido)
    {
        var dono = c.User.Identity?.Name == pedido.Dono;
        var gerenteDaLoja = c.User.IsInRole("gerente") && c.User.HasClaim("loja", pedido.Loja);

        var pode = acao.Name switch
        {
            nameof(Acao.Ver) => dono || gerenteDaLoja,
            nameof(Acao.Cancelar) => dono && pedido.Situacao != "pronto",
            _ => false,   // ação nova nasce proibida
        };
        if (pode) c.Succeed(acao);
        return Task.CompletedTask;
    }
}
```

```bash
tentar() { printf "%-22s %-7s pedido %s: " "$1" "$3" "$4"; curl -s -o /dev/null -w "%{http_code}\n" -X "$3" localhost:5000/pedidos/$4 -H "Cracha: $2"; }

tentar "Ana, a dona"         "ana;cliente;-"       GET 7
tentar "Davi, outro cliente" "davi;cliente;-"      GET 7
tentar "gerente do centro"   "rute;gerente;centro" GET 7
tentar "gerente da praia"    "bia;gerente;praia"   GET 7
tentar "gerente do centro"   "rute;gerente;centro" DELETE 7
tentar "Ana, já pronto"      "ana;cliente;-"       DELETE 8
tentar "Ana, a dona"         "ana;cliente;-"       DELETE 7
```

```text saída
Ana, a dona            GET     pedido 7: 200
Davi, outro cliente    GET     pedido 7: 404
gerente do centro      GET     pedido 7: 200
gerente da praia       GET     pedido 7: 404
gerente do centro      DELETE  pedido 7: 403
Ana, já pronto        DELETE  pedido 8: 403
Ana, a dona            DELETE  pedido 7: 200
```

Todas as regras sobre quem mexe em pedidos estão em **uma** classe, que dá para testar sem subir servidor.

## Onde mais ela se esconde

- **Listas.** `GET /pedidos?clienteId=9` aceita o número que mandarem. Ignore o parâmetro para quem é cliente e use o do crachá.
- **Objetos de dentro.** `/pedidos/7/fotos/31`: a foto 31 é **do** pedido 7?
- **Gravação.** O corpo traz `"clienteId": 9`. Veja [mass assignment](/conceitos/mass-assignment-e-excesso-de-dados-no-aspnet).
- **Arquivos.** O endereço da nota fiscal em PDF costuma ficar de fora da conferência.

> [!nao] Guid não é proteção
>
> Trocar 7 por um Guid dificulta adivinhar. Mas endereços vazam em e-mails, logs e capturas de tela. Use Guid se quiser, e confira o dono **do mesmo jeito**.

> [!atencao] O teste das duas contas
>
> Para cada endereço com número, escreva um teste: a Ana cria, o **Davi** tenta ler, mudar e apagar. Se algum passar, achou uma falha séria antes dos outros.
