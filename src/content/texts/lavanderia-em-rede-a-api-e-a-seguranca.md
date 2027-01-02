> [!definicao]
>
> A **API** é a recepção da rede. Ela confere quem chega, traduz o pedido para a linguagem do domínio e traduz a resposta de volta. Regra de negócio, aqui, não entra.

> [!analogia] O porteiro e o crachá
>
> O porteiro não pergunta "o senhor é o gerente?". Ele **lê o crachá**. Quem diz ser gerente, sem crachá de gerente, sobe como visitante. E porta sem placa é porta **trancada**.

```animacao
porteiro-e-cracha-cs
```

## As rotas

| Rota | Quem |
| --- | --- |
| `GET /vagas?dia=` | Todos |
| `POST /contas` e `POST /entrar` | Todos, até 10 por minuto |
| `POST /pedidos` | Com login |
| `GET /pedidos/{id}` | O dono, a loja e a rede |
| `POST /pedidos/{id}/avancar` | A loja do pedido |
| `POST /pedidos/{id}/cancelar` | O dono, a loja e a rede |
| `GET /rede/repasse` | A rede |

## Fechado por padrão

```csharp Api/Program.cs (parte)
builder.Services.AddAuthentication().AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new()
    {
        IssuerSigningKey = chave, ValidIssuer = Crachas.Quem, ValidAudience = Crachas.Para,
        ValidAlgorithms = [SecurityAlgorithms.HmacSha256], RoleClaimType = "papel", ClockSkew = TimeSpan.FromSeconds(30)
    };
});
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
    .AddPolicy("loja", p => p.RequireRole(nameof(Papel.Atendente)))
    .AddPolicy("rede", p => p.RequireRole(nameof(Papel.Rede)));
```

O `SetFallbackPolicy` é a linha mais importante da página. Uma rota sem nenhuma anotação **exige login**. Esquecer, aqui, tranca a porta, em vez de abrir.

O `ValidAlgorithms` aceita uma só forma de assinatura. E a chave vem da configuração: sem ela, o programa nem sobe.

## Quem está falando

```csharp Api/Crachas.cs (parte)
public sealed class QuemPelaRequisicao(IHttpContextAccessor acesso) : IQuem
{
    ClaimsPrincipal? U => acesso.HttpContext?.User;
    public string Id => U?.FindFirstValue("sub") ?? "";
    public Papel Papel => Enum.TryParse<Papel>(U?.FindFirstValue("papel"), out var p) ? p : Papel.Ninguem;
    public int Unidade => int.TryParse(U?.FindFirstValue("unidade"), out var n) ? n : 0;
}
```

Este `IQuem` é o que o [filtro do banco](/conceitos/lavanderia-em-rede-banco-concorrencia-e-dinheiro) consulta. Sem crachá, a pessoa é `Ninguem`, e não vê nada.

## Entrar

```csharp Api/Entrada.cs (parte)
// conferida quando o e-mail não existe, para a resposta demorar o mesmo tanto
static readonly string SenhaDeNinguem = new PasswordHasher<Conta>().HashPassword(null!, Guid.NewGuid().ToString());

aberto.MapPost("/entrar", async (Entrar e, RedeDb db, PasswordHasher<Conta> senhas, Crachas crachas, CancellationToken c) =>
{
    var email = e.Email.ToLowerInvariant();
    var conta = await db.Contas.AsNoTracking().FirstOrDefaultAsync(x => x.Email == email, c);
    var deu = senhas.VerifyHashedPassword(conta!, conta?.Senha ?? SenhaDeNinguem, e.Senha) != PasswordVerificationResult.Failed;
    return deu && conta is not null
        ? Results.Ok(new { token = crachas.Fazer(conta) })
        : Results.Problem("e-mail ou senha não conferem", statusCode: 401);
});
```

Conferir uma senha demora de propósito. Se o e-mail não existisse e a resposta voltasse na hora, daria para descobrir **quem tem conta** só com um cronômetro. Por isso há uma senha de ninguém, conferida do mesmo jeito. O texto do erro também é igual nos dois casos.

Pela internet, `POST /contas` só cria `Cliente`. Atendente e rede nascem por um comando, rodado por quem cuida do servidor: `dotnet Api.dll conta rui@… Atendente 1`.

## Reservar

```csharp Api/Rotas.cs (parte)
pedidos.MapPost("/", async ([FromHeader(Name = "Idempotency-Key"), Required, StringLength(64, MinimumLength = 8)] string chave,
    NovoPedido n, IQuem quem, Reservar reservar, CancellationToken c) =>
{
    var r = await reservar.ExecutarAsync(new(quem.Id, chave, n.Unidade, Agenda.Inicio(n.Dia, n.Hora), n.Pecas), c);
    return r.Falha is { } f ? Recusar(f) : Results.Created($"/pedidos/{r.Valor.Id}", PedidoVisto.De(r.Valor));
});
```

- O `quem.Id` vem do crachá. Se viesse no corpo, a Ana reservaria no nome do Davi.
- A chave de idempotência é **obrigatória**. O aplicativo cria uma por toque e a repete ao tentar de novo.
- O cliente manda `dia` e `hora`. O fuso é assunto nosso.

O formato é conferido por atributos, antes de chegar ao domínio:

```csharp Api/Rotas.cs (os dados que entram e saem)
public sealed record NovoPedido([Range(1, 10_000)] int Unidade, DateOnly Dia, [Range(8, 19)] int Hora, [Required, MinLength(1)] Dictionary<string, int> Pecas);
public sealed record PedidoVisto(Guid Id, int Unidade, DateTimeOffset Janela, string Estado, decimal Total)
{
    public static PedidoVisto De(Pedido p) => new(p.Id, p.Unidade, p.Janela, p.Estado.ToString(), p.Total.Valor);
}
```

`PedidoVisto` mostra só o necessário. Devolver o `Pedido` inteiro entregaria a chave e a divisão do dinheiro.

## De falha para número

```csharp Api/Rotas.cs (parte)
static IResult Recusar(Falha f) => Results.Problem(f.Texto, title: f.Codigo, statusCode: f.Codigo switch
{
    "nao-existe" => 404,
    "lotado" or "chave-reusada" or "mudou" or "terminado" or "tarde-demais" => 409,
    _ => 422
});
```

O celular lê o `title`, que é um código estável, como `lotado`. O texto pode mudar, e ser traduzido, sem quebrar ninguém.

## A prova

```csharp Testes/RedeTestes.cs (parte)
public async Task O_pedido_dos_outros_nao_existe()
{
    var criado = await Reservar(casa.Como("lia@x.com"), 13, "da-lia-01");
    var endereco = criado.Headers.Location;

    Assert.Equal(HttpStatusCode.OK, (await casa.Como("lia@x.com").GetAsync(endereco, C)).StatusCode);
    Assert.Equal(HttpStatusCode.NotFound, (await casa.Como("davi@x.com").GetAsync(endereco, C)).StatusCode);
    Assert.Equal(HttpStatusCode.NotFound, (await casa.Como("bia@loja2", Papel.Atendente, 2).PostAsync($"{endereco}/avancar", null, C)).StatusCode);
    Assert.Equal(HttpStatusCode.OK, (await casa.Como("rui@loja1", Papel.Atendente, 1).PostAsync($"{endereco}/avancar", null, C)).StatusCode);
    Assert.Equal(HttpStatusCode.Forbidden, (await casa.Como("lia@x.com").PostAsync($"{endereco}/avancar", null, C)).StatusCode);
    Assert.Equal(HttpStatusCode.Unauthorized, (await casa.CreateClient().GetAsync(endereco, C)).StatusCode);
}
```

Este teste foi **estragado de propósito**: trocamos o filtro por `true`, e ele falhou. Agora sabemos que ele vigia de verdade.

> [!nao] 404, e não 403
>
> "Proibido" confirma que o pedido **existe**. Para quem não é dono, a resposta é a mesma de um número inventado. O 403 fica para quando a pessoa sabe que a rota existe, e não tem o cargo.

> [!atencao] O que falta antes de abrir ao público
>
> Confirmar o e-mail, recuperar a senha, segundo fator para a rede, renovar o crachá sem novo login, e proteger o `/contas` contra robôs. O ASP.NET [Identity](/conceitos/aspnet-identity) traz boa parte pronta. E, atrás de um proxy, configure os cabeçalhos encaminhados: sem isso, o limite por IP enxerga **um** IP só.
