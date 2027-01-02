> [!definicao]
>
> O **ASP.NET Core Identity** é o sistema de contas que vem com o ASP.NET: cadastro, senha, confirmação de e-mail, segundo fator, bloqueio por tentativas e papéis. Os usuários ficam no **seu** banco, em tabelas que ele cria com o EF Core.

> [!analogia] A portaria pronta
>
> Dá para construir a portaria do zero: fazer a tranca, o livro de visitas, o alarme. Muita gente fez, e quase todas têm uma **fresta**. O Identity é a portaria **de fábrica**, usada por milhares de prédios, em que as frestas conhecidas já foram fechadas. Você escolhe a cor e as regras.

```animacao
portaria-pronta-cs
```

## Uma API com contas

```csharp Program.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<LavanderiaDb>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Lavanderia")));

builder.Services.AddIdentityApiEndpoints<Usuario>(o =>
    {
        o.Password.RequiredLength = 10;
        o.Password.RequireNonAlphanumeric = false;
        o.Password.RequireUppercase = false;
        o.Lockout.MaxFailedAccessAttempts = 3;
        o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    })
    .AddEntityFrameworkStores<LavanderiaDb>();
builder.Services.AddAuthorization();

var app = builder.Build();

using (var escopo = app.Services.CreateScope())   // só para estudo: em produção, migrations
    escopo.ServiceProvider.GetRequiredService<LavanderiaDb>().Database.EnsureCreated();

app.MapGroup("/conta").MapIdentityApi<Usuario>();
app.MapGet("/eu", (ClaimsPrincipal u) => $"olá, {u.Identity!.Name}").RequireAuthorization();
app.Run();

class Usuario : IdentityUser { public string? Loja { get; set; } }
class LavanderiaDb(DbContextOptions<LavanderiaDb> o) : IdentityDbContext<Usuario>(o);
```

```bash
json="Content-Type: application/json"
enviar() { curl -s -w "[%{http_code}]" localhost:5000/conta/$1 -H "$json" -d "$2"; echo; }

echo "--- senha fraca"; enviar register '{"email":"ana@exemplo.com","password":"abc"}' | grep -oE '"Password[A-Za-z]+"|\[[0-9]+\]'
echo "--- cadastro";    enviar register '{"email":"ana@exemplo.com","password":"lavar roupa 7 vezes"}'

t=$(curl -s localhost:5000/conta/login -H "$json" -d '{"email":"ana@exemplo.com","password":"lavar roupa 7 vezes"}' \
    | python3 -c 'import sys,json; d=json.load(sys.stdin); print(d["accessToken"])')
echo "--- com o token"; curl -s localhost:5000/eu -H "Authorization: Bearer $t"; echo

echo "--- errando a senha"
for i in 1 2 3 4; do enviar login '{"email":"ana@exemplo.com","password":"chute numero um"}' | grep -oE '"detail":"[A-Za-z]+"'; done
echo "--- agora com a certa"; enviar login '{"email":"ana@exemplo.com","password":"lavar roupa 7 vezes"}' | grep -oE '"detail":"[A-Za-z]+"'
```

```text saída
--- senha fraca
"PasswordTooShort"
"PasswordRequiresDigit"
[400]
--- cadastro
[200]
--- com o token
olá, ana@exemplo.com
--- errando a senha
"detail":"Failed"
"detail":"Failed"
"detail":"LockedOut"
"detail":"LockedOut"
--- agora com a certa
"detail":"LockedOut"
```

Na terceira falha, a conta foi **trancada**. Depois disso, nem a senha certa entra, até passarem cinco minutos. É o que torna inútil ficar tentando.

## Os endereços que nasceram

| Endereço | Faz |
| --- | --- |
| `POST /register` | Cadastra |
| `POST /login` | Entra. Com `?useCookies=true`, devolve cookie em vez de token |
| `POST /refresh` | [Renova](/conceitos/refresh-token-no-aspnet) |
| `GET /confirmEmail` | Recebe o clique no link do e-mail |
| `POST /forgotPassword` e `/resetPassword` | Troca a senha esquecida |
| `POST /manage/2fa` | Segundo fator com aplicativo |

Os e-mails só saem se você registrar um `IEmailSender<Usuario>`. Sem ele, o padrão **não envia nada**.

## Token do Identity não é JWT

O `accessToken` devolvido é um texto cifrado que só **esta** aplicação entende. Para uma API só, está ótimo. Se outros sistemas precisam conferir o token sozinhos, aí sim [JWT](/conceitos/jwt-no-aspnet), ou um provedor separado.

## Fazer pelo código

Para o seu próprio cadastro, com mais campos, use as duas classes do Identity:

```csharp trecho
app.MapPost("/funcionarios", async (Novo n, UserManager<Usuario> usuarios) =>
{
    var u = new Usuario { UserName = n.Email, Email = n.Email, Loja = n.Loja };
    var r = await usuarios.CreateAsync(u, n.Senha);
    if (!r.Succeeded) return Results.ValidationProblem(r.Errors.ToDictionary(e => e.Code, e => new[] { e.Description }));

    await usuarios.AddToRoleAsync(u, "atendente");
    return Results.Created();
});
```

`UserManager` cuida das contas; `SignInManager`, das entradas. Papéis pedem `.AddRoles<IdentityRole>()` no registro.

## Identity ou um provedor de fora?

```ramos
Quem são os meus usuários?
Clientes de uma aplicação minha -> Identity
Funcionários que já têm conta na empresa -> Entra ID ou Keycloak
Várias aplicações, um login só -> Keycloak, Entra ID ou Auth0
Ninguém quer cuidar de senhas -> Login social ou passkeys
```

> [!nao] O e-mail já existe
>
> Um cadastro que responde "este e-mail já está em uso" conta a qualquer um quem é seu cliente. O jeito discreto é responder sempre "enviamos uma mensagem", e escrever ao dono da conta. Decida de acordo com o quanto isso importa no seu caso.

> [!atencao] Regras de senha
>
> Exigir símbolo, maiúscula e número leva a `Senha@123`. As recomendações atuais, como as do NIST, preferem **comprimento** e a recusa de senhas vazadas. Dez ou mais caracteres, sem exigências estranhas, é um bom ponto de partida.
