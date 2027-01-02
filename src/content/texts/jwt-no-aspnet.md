> [!definicao]
>
> **JWT** (*JSON Web Token*) é um crachá em forma de texto. Ele carrega dados, como o número e o papel da pessoa, e uma **assinatura**. Com a chave certa, qualquer servidor confere que ninguém mexeu, **sem consultar o banco**.

> [!analogia] O atestado com firma reconhecida
>
> O atestado diz: "Ana, auxiliar, válido até sexta", e tem o **carimbo do cartório**. Qualquer pessoa **lê** o que está escrito: não é segredo. Mas ninguém consegue trocar "auxiliar" por "diretora" sem estragar o carimbo. E, uma vez entregue, ele vale até sexta, mesmo que a Ana seja demitida na quarta.

```animacao
atestado-com-carimbo-cs
```

## Emitir e conferir

```csharp Program.cs
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

var chave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
    builder.Configuration["Jwt:Chave"] ?? throw new InvalidOperationException("Faltou Jwt:Chave")));

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.MapInboundClaims = false;   // mantém os nomes curtos: sub, role
        o.TokenValidationParameters = new()
        {
            ValidIssuer = "lavanderia",
            ValidAudience = "lavanderia-app",
            IssuerSigningKey = chave,
            NameClaimType = "name",
            RoleClaimType = "role",
            ClockSkew = TimeSpan.FromSeconds(30),
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.MapPost("/token", (Entrada e) =>
{
    // aqui entraria a conferência da senha
    var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
    {
        Issuer = "lavanderia",
        Audience = "lavanderia-app",
        Expires = DateTime.UtcNow.AddMinutes(10),
        SigningCredentials = new(chave, SecurityAlgorithms.HmacSha256),
        Subject = new ClaimsIdentity([new("sub", "7"), new("name", e.Nome), new("role", "atendente")]),
    });
    return new { token };
});

app.MapGet("/eu", (ClaimsPrincipal u) => $"{u.FindFirstValue("sub")} {u.Identity!.Name}, gerente? {u.IsInRole("gerente")}")
   .RequireAuthorization();

app.Run();

record Entrada(string Nome);
```

```bash
t=$(curl -s localhost:5000/token -H "Content-Type: application/json" -d '{"nome":"Davi"}' | cut -d'"' -f4)

echo "três partes: $(echo "$t" | tr '.' '\n' | wc -l)"
echo "a do meio, aberta por qualquer um:"
echo "$t" | python3 -c 'import sys,base64; print(base64.urlsafe_b64decode(sys.stdin.read().split(".")[1] + "==").decode())' | sed -E 's/:[0-9]{10}/:…/g'

ver() { curl -s -w " [%{http_code}]\n" localhost:5000/eu -H "Authorization: Bearer $1"; }
echo "--- certo";       ver "$t"
echo "--- adulterado";  ver "$(echo "$t" | sed 's/\.eyJ/.eyK/')"
```

```text saída
três partes: 3
a do meio, aberta por qualquer um:
{"aud":"lavanderia-app","iss":"lavanderia","exp":…,"sub":"7","name":"Davi","role":"atendente","iat":…,"nbf":…}
--- certo
7 Davi, gerente? False [200]
--- adulterado
 [401]
```

Ninguém precisou de chave para **ler** a parte do meio. Nunca ponha ali senha, CPF ou qualquer coisa reservada.

## O que a API confere

| Conferência | Evita |
| --- | --- |
| Assinatura | Token fabricado ou alterado |
| `iss`, o emissor | Token de outro sistema |
| `aud`, o destino | Token feito para outra API |
| `exp`, o prazo | Token velho |

As quatro vêm **ligadas**. Exemplos da internet costumam trazer `ValidateAudience = false` e `ValidateIssuer = false` "para funcionar". Cada linha dessas apaga uma proteção.

## Chave secreta ou par de chaves

Com `HmacSha256`, a **mesma** chave assina e confere. Todo servidor que confere também consegue fabricar. Serve quando quem emite e quem recebe são a mesma aplicação. Quando há várias APIs, use um par (`RS256` ou `ES256`): só o emissor tem a chave que assina, e as outras recebem a que **só confere**. É o que fazem [Keycloak e Entra](/conceitos/keycloak-e-microsoft-entra-com-aspnet).

A chave de texto precisa de pelo menos 32 caracteres, sorteados, guardada nos [segredos](/conceitos/segredos-em-producao-no-dotnet), e nunca no código.

## Um token para testar

Em desenvolvimento, o .NET emite tokens sem você escrever nada disso:

```bash terminal
dotnet user-jwts create --name Davi --role atendente
```

Com um `AddJwtBearer()` sem opções, a API já aceita esses tokens no seu computador.

## Quando o 401 não se explica

A resposta traz o motivo no cabeçalho `WWW-Authenticate`. Os mais comuns:

| Mensagem | Causa |
| --- | --- |
| `The token expired at…` | Venceu. Use o [refresh token](/conceitos/refresh-token-no-aspnet) |
| `The audience '…' is invalid` | Destino diferente do configurado |
| `The signature key was not found` | Chave ou emissor errado |
| Cabeçalho sem mensagem nenhuma | O token não chegou: falta a palavra `Bearer` |

> [!nao] Sair não apaga o token
>
> Ele vale até vencer, mesmo depois do "sair". Por isso a vida curta: **5 a 15 minutos**. Quem precisa cortar o acesso na hora deve usar cookie, ou manter uma lista de tokens cancelados e consultá-la.

> [!atencao] Precisa mesmo de JWT?
>
> Se o seu site e a sua API moram no mesmo domínio, o [cookie](/conceitos/cookies-no-aspnet) dá conta, com menos peças. JWT brilha entre sistemas diferentes e em aplicativos.
