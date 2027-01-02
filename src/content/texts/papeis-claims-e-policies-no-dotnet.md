> [!definicao]
>
> Um **papel** (*role*) agrupa pessoas: gerente, atendente. Uma **claim** é uma afirmação solta: "a loja é a do centro", "nasceu em 2001". Uma **policy** (política) é uma **regra com nome**, que combina isso tudo: "pode estornar".

> [!analogia] A placa na porta
>
> Uma porta com a placa "só gerentes e supervisores da matriz com mais de um ano de casa" precisa ser **repintada** quando a regra muda, e há doze portas iguais. Melhor escrever "**acesso ao cofre**" em todas, e ter **um** papel na portaria dizendo quem tem esse acesso. Mudou? Muda-se um papel.

```animacao
placa-na-porta-cs
```

## Três tipos de regra

```csharp Program.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication("Teste").AddScheme<Microsoft.AspNetCore.Authentication.AuthenticationSchemeOptions, Crachas>("Teste", null);

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("ver-caixa", p => p.RequireRole("gerente", "contador"))             // papel: um OU outro
    .AddPolicy("centro", p => p.RequireClaim("loja", "centro"))                    // claim com valor
    .AddPolicy("estornar", p => p.RequireRole("gerente")                           // as duas: E
                                 .AddRequirements(new TempoDeCasa(Meses: 12)));
builder.Services.AddSingleton<IAuthorizationHandler, ConferirTempoDeCasa>();
builder.Services.AddSingleton(TimeProvider.System);

var app = builder.Build();
app.MapGet("/caixa", () => "ok").RequireAuthorization("ver-caixa");
app.MapGet("/centro", () => "ok").RequireAuthorization("centro");
app.MapPost("/estornos", () => "ok").RequireAuthorization("estornar");
app.Run();

record TempoDeCasa(int Meses) : IAuthorizationRequirement;

class ConferirTempoDeCasa(TimeProvider relogio) : AuthorizationHandler<TempoDeCasa>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext c, TempoDeCasa regra)
    {
        if (DateOnly.TryParseExact(c.User.FindFirstValue("admissao"), "yyyy-MM-dd", out var desde)
            && desde.AddMonths(regra.Meses) <= DateOnly.FromDateTime(relogio.GetUtcNow().Date))
            c.Succeed(regra);

        return Task.CompletedTask;   // não disse "Succeed": não passou
    }
}
```

Três pessoas tentam as três portas:

```bash
portas() {
  printf "%-28s" "$1"
  for r in "GET caixa" "GET centro" "POST estornos"; do set -- $r
    printf "%s %s   " "$2" "$(curl -s -o /dev/null -w '%{http_code}' -X "$1" "localhost:5000/$2" -H "Cracha: $cracha")"; done; echo; }

cracha="Rute;gerente;centro;2019-03-01";  portas "Rute, gerente desde 2019"
cracha="Bia;gerente;praia;2026-12-01";    portas "Bia, gerente nova, praia"
cracha="Davi;atendente;centro;2020-01-15"; portas "Davi, atendente, centro"
```

```text saída
Rute, gerente desde 2019    caixa 200   centro 200   estornos 200   
Bia, gerente nova, praia    caixa 200   centro 403   estornos 403   
Davi, atendente, centro     caixa 403   centro 200   estornos 403   
```

A Bia é gerente, e mesmo assim não estorna: falta tempo de casa. Nenhum endpoint precisou saber disso. Os crachás desta demonstração vêm de um cabeçalho de mentira; em uma API de verdade, vêm do cookie ou do token.

## E, ou, não

| Escrevi | Vale |
| --- | --- |
| `RequireRole("a", "b")` | `a` **ou** `b` |
| `RequireRole("a").RequireRole("b")` | `a` **e** `b` |
| Dois handlers para a mesma exigência | Passa se **um** disser `Succeed` |
| `c.Fail()` | Veto: recusa mesmo que outro aprove |
| `RequireAssertion(c => …)` | Uma condição curta, sem criar classe |

## Nomeie pela ação

```csharp trecho
[Authorize(Roles = "gerente,supervisor,admin")]  // espalhado em quarenta lugares
[Authorize(Policy = "estornar")]                  // a regra mora em um só
```

Quando criarem o papel de "coordenador", você muda **uma** linha. Guarde os nomes em constantes, para o compilador pegar erros de digitação. Uma policy com nome errado só estoura quando alguém chama o endpoint.

## Permissões que mudam pela tela

Se o dono da loja marca caixinhas do que cada um pode, as permissões moram no **banco**. O caminho comum:

1. uma tabela de papel e permissão;
2. na entrada, ou com um `IClaimsTransformation` com cache curto, as permissões viram claims;
3. cada policy exige uma delas: `RequireClaim("permissao", "pedidos.estornar")`.

> [!nao] O papel no token envelhece
>
> Tiraram o papel da Bia às dez horas. O token dela, emitido às nove e cinquenta e cinco, continua dizendo "gerente" até vencer. Para ações graves, confira no **banco**, dentro do handler.

> [!atencao] Teste as recusas
>
> O teste que mostra a gerente entrando prova pouco. Escreva um para **cada papel que não deveria entrar**, esperando 403. Falhas de autorização são quase sempre uma porta aberta demais, e ninguém reclama de porta aberta.
