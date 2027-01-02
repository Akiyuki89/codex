> [!definicao]
>
> São duas perguntas, sempre nesta ordem. **Autenticação**: "quem é você?". **Autorização**: "você pode fazer isto?". No ASP.NET Core, cada uma tem o seu serviço e o seu ponto no caminho do pedido.

> [!analogia] O crachá e a porta
>
> Na portaria, você mostra o documento e recebe um **crachá**: isso é autenticação. Dentro do prédio, cada porta olha o crachá e decide se abre: isso é autorização. Sem crachá, a porta manda você **voltar à portaria** (401). Com crachá do estagiário na porta do cofre, a resposta é **não** (403), e voltar à portaria não adianta.

```animacao
cracha-e-porta-cs
```

## As duas perguntas em código

Aqui o crachá é emitido de um jeito improvisado, só para ver o caminho. Nos próximos artigos, ele vem de um [cookie](/conceitos/cookies-no-aspnet) ou de um [token](/conceitos/jwt-no-aspnet).

```csharp Program.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o =>
    {
        // em uma API, responder com número em vez de mandar para a tela de login
        o.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };
        o.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; };
    });

builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
    .AddPolicy("gerencia", p => p.RequireRole("gerente"));

var app = builder.Build();
app.UseAuthentication();   // quem é?
app.UseAuthorization();    // pode?

app.MapGet("/precos", () => "tabela de preços").AllowAnonymous();

app.MapGet("/entrar/{nome}/{papel}", (string nome, string papel, HttpContext http) =>
{
    var identidade = new ClaimsIdentity(
        [new(ClaimTypes.Name, nome), new(ClaimTypes.Role, papel)],
        CookieAuthenticationDefaults.AuthenticationScheme);
    return http.SignInAsync(new ClaimsPrincipal(identidade));
}).AllowAnonymous();

app.MapGet("/pedidos", (ClaimsPrincipal usuario) => $"pedidos de {usuario.Identity!.Name}");
app.MapGet("/caixa", () => "saldo do dia").RequireAuthorization("gerencia");

app.Run();
```

```bash
ver() { curl -s -w " [%{http_code}]\n" "$@"; }

echo "--- sem crachá";     ver localhost:5000/precos; ver localhost:5000/pedidos
curl -s -c davi.txt localhost:5000/entrar/Davi/atendente
echo "--- Davi, atendente"; ver -b davi.txt localhost:5000/pedidos; ver -b davi.txt localhost:5000/caixa
curl -s -c rute.txt localhost:5000/entrar/Rute/gerente
echo "--- Rute, gerente";  ver -b rute.txt localhost:5000/caixa
```

```text saída
--- sem crachá
tabela de preços [200]
 [401]
--- Davi, atendente
pedidos de Davi [200]
 [403]
--- Rute, gerente
saldo do dia [200]
```

Repare que `/pedidos` não pediu nada, e mesmo assim recusou quem não se identificou. Foi o `SetFallbackPolicy`.

## Fechado por padrão

Sem aquela linha, um endpoint novo nasce **aberto**, e a proteção depende de alguém lembrar. Com ela, nasce **fechado**, e quem quer abrir escreve `AllowAnonymous`. Esquecer vira um erro que se nota na hora, e não um vazamento.

## O usuário é uma lista de afirmações

O ASP.NET representa a pessoa com um `ClaimsPrincipal`. Dentro dele há **claims**, que são afirmações: "o nome é Davi", "o papel é atendente", "a loja é a do centro".

| Quero | Escreva |
| --- | --- |
| Está identificado? | `usuario.Identity?.IsAuthenticated` |
| O número dele | `usuario.FindFirstValue(ClaimTypes.NameIdentifier)` |
| Tem o papel? | `usuario.IsInRole("gerente")` |
| Uma afirmação sua | `usuario.FindFirstValue("loja")` |

Em minimal APIs, receba `ClaimsPrincipal` como parâmetro. Em controllers, é a propriedade `User`.

## Qual forma de entrar

```ramos
Quem vai chamar a API?
Site no mesmo endereço, aberto no navegador -> Cookie
Aplicativo de celular ou outro domínio -> Token JWT
Outro sistema da empresa, sem pessoa -> Chave de API ou token de serviço
Login da empresa ou do Google -> OpenID Connect
```

## A ordem importa

`UseAuthentication` vem antes de `UseAuthorization`, e os dois antes dos endpoints que dependem deles. O `WebApplication` acrescenta os dois sozinho quando você registra os serviços, na posição certa. Se você escrever `UseRouting` ou `UseCors` à mão, escreva estes também, para garantir a [ordem](/conceitos/a-ordem-dos-middlewares-no-aspnet).

> [!nao] Esconder o botão não é autorizar
>
> Tirar "Caixa" do menu do Davi deixa a tela arrumada. Quem digita o endereço, ou chama a API direto, continua entrando. A conferência que vale é a do **servidor**, em cada endpoint.

> [!atencao] 404 em vez de 403
>
> Se o Davi pede o pedido de outro cliente, responder 403 confirma que aquele número **existe**. Muitas APIs respondem 404 nesses casos. Veja [autorização por recurso](/conceitos/autorizacao-por-recurso-no-dotnet).
