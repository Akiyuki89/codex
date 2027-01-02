> [!definicao]
>
> Um **cookie** é um textinho que o servidor pede ao navegador para guardar. Em todo pedido seguinte **ao mesmo endereço**, o navegador o devolve sem ninguém mandar. Com ele, o servidor reconhece quem já entrou.

> [!analogia] A pulseira da festa
>
> Na entrada, conferem o seu nome e põem uma **pulseira**. Dali em diante, ninguém pergunta mais nada: olham o pulso. A pulseira tem um **lacre** que só a festa sabe fazer, então ninguém fabrica uma em casa. E ela perde a validade no fim da noite.

```animacao
pulseira-da-festa-cs
```

## Entrar, usar, sair

```csharp Program.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o =>
    {
        o.Cookie.Name = "lavanderia";
        o.Cookie.HttpOnly = true;                             // JavaScript não lê
        o.Cookie.SecurePolicy = CookieSecurePolicy.Always;    // só viaja em HTTPS
        o.Cookie.SameSite = SameSiteMode.Lax;                 // não sai em pedido de outro site
        o.ExpireTimeSpan = TimeSpan.FromHours(8);
        o.SlidingExpiration = true;                           // renova para quem está usando
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.MapPost("/entrar", async (Entrada dados, HttpContext http) =>
{
    // aqui entraria a conferência da senha: veja o ASP.NET Core Identity
    var eu = new ClaimsIdentity(
        [new(ClaimTypes.NameIdentifier, "7"), new(ClaimTypes.Name, dados.Nome)],
        CookieAuthenticationDefaults.AuthenticationScheme);

    await http.SignInAsync(new ClaimsPrincipal(eu), new() { IsPersistent = dados.Lembrar });
    return Results.NoContent();
});

app.MapGet("/eu", (ClaimsPrincipal u) => new { Id = u.FindFirstValue(ClaimTypes.NameIdentifier), u.Identity!.Name })
   .RequireAuthorization();

app.MapPost("/sair", (HttpContext http) => http.SignOutAsync());

app.Run();

record Entrada(string Nome, bool Lembrar);
```

```bash
curl -s -i localhost:5000/entrar -H "Content-Type: application/json" \
  -d '{"nome":"Ana","lembrar":true}' | grep -i "^set-cookie" | sed -E 's/(lavanderia=.{24})[^;]*/\1.../; s/expires=[^;]*/expires=.../'
```

```text o cookie que chegou
Set-Cookie: lavanderia=CfDJ8Iw4KMgwhJFFgASXY5ZY...; expires=...; path=/; secure; samesite=lax; httponly
```

O valor começa com `CfDJ8`, a marca do [Data Protection](/conceitos/data-protection-no-aspnet): o conteúdo está **cifrado e lacrado** com uma chave do servidor. Mudar uma letra o invalida.

## As três proteções

| Atributo | Impede |
| --- | --- |
| `HttpOnly` | Que um script na página leia o cookie |
| `Secure` | Que ele viaje sem criptografia |
| `SameSite` | Que outro site faça pedidos usando a sua pulseira |

As três já vêm bem escolhidas por padrão. Escrever deixa claro para quem lê. A terceira cuida da maior parte do [CSRF](/conceitos/xss-e-csrf-no-aspnet), e não de tudo.

## Sem "lembrar de mim"

Com `IsPersistent = false`, o cookie some quando o navegador fecha. Com `true`, vale até a data. O prazo **dentro** do lacre é conferido pelo servidor nos dois casos, então mexer no prazo do navegador não adianta.

## O que fazer quando a pessoa muda

A pulseira foi lacrada às nove da manhã, com o papel de gerente. Às dez, tiraram esse papel. O cookie **continua dizendo gerente** até vencer. Para os casos sérios, confira de tempos em tempos:

```csharp trecho
o.Events.OnValidatePrincipal = async c =>
{
    var usuarios = c.HttpContext.RequestServices.GetRequiredService<IUsuarios>();
    if (!await usuarios.ContinuaAtivoAsync(c.Principal!))
    {
        c.RejectPrincipal();
        await c.HttpContext.SignOutAsync();
    }
};
```

Isso vai ao banco em cada pedido. O Identity faz uma versão mais barata, conferindo a cada meia hora.

## Cookie ou token?

| | Cookie | [JWT](/conceitos/jwt-no-aspnet) no navegador |
| --- | --- | --- |
| Quem envia | O navegador, sozinho | O seu JavaScript |
| Um script malicioso lê? | Não, com `HttpOnly` | Sim, se estiver no `localStorage` |
| Precisa cuidar de CSRF | Sim | Não |
| Serve para aplicativo de celular | Mal | Bem |

Para um site React ou Angular servido **no mesmo domínio** da API, o cookie é a escolha mais segura e a que dá menos trabalho.

> [!nao] Duas cópias da API, uma deslogada
>
> Cada servidor cria a própria chave de lacre. Com duas cópias, a pulseira feita por uma é recusada pela outra, e a pessoa "cai" de vez em quando. Guarde as chaves em um lugar comum: está em [Data Protection](/conceitos/data-protection-no-aspnet).

> [!atencao] Cookie não é gaveta
>
> O limite é de uns 4 KB, e ele viaja em **cada** pedido. Ponha o número do usuário e o papel. O resto se busca no servidor.
