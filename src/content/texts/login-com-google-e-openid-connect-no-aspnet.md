> [!definicao]
>
> **OpenID Connect** é um combinado entre sites para dizer "**esta pessoa é fulana, eu confirmo**". Com ele, o seu site aceita a conta do Google, da Microsoft ou da empresa, sem nunca ver a senha.

> [!analogia] A carta de apresentação
>
> Você quer entrar em um clube onde ninguém o conhece. Em vez de contar a vida, vai ao **clube vizinho**, que o conhece bem. Lá, mostra o documento e recebe uma **senha de retirada**. O porteiro do primeiro clube liga para o vizinho, dá a senha e ouve: "é a Ana, pode confiar". Ele não viu o seu documento em momento nenhum.

```animacao
carta-de-apresentacao-cs
```

## O passo a passo

**Entrar com o Google**

```fluxo
A pessoa clica em Entrar com Google | O seu site a manda para o Google
Ela entra e autoriza | No endereço do Google
O Google a manda de volta | Com um código que vale uma vez, por segundos
O seu servidor troca o código | Direto com o Google, mostrando a senha do aplicativo
Chega o id_token | Assinado: nome, e-mail e o número da pessoa
O seu site cria o cookie dele | Daqui em diante, o Google saiu da história
```

O código passa pelo navegador, e sozinho não vale nada. A troca é feita de servidor para servidor. Um complemento chamado **PKCE**, que o ASP.NET já usa, garante que só quem começou o processo pode terminá-lo.

## Ligar

Primeiro, crie o aplicativo no painel do Google Cloud, em credenciais do tipo OAuth. Ele pede o **endereço de retorno**: `https://localhost:7001/signin-google` no desenvolvimento, e o do seu site na produção. Vêm de lá um identificador e um segredo.

Os trechos abaixo seguem a documentação oficial. Não os rodamos, porque dependem de uma conta real:

```csharp trecho
builder.Services
    .AddAuthentication(o =>
    {
        o.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        o.DefaultChallengeScheme = GoogleDefaults.AuthenticationScheme;
    })
    .AddCookie()
    .AddGoogle(o =>
    {
        o.ClientId = builder.Configuration["Google:ClientId"]!;
        o.ClientSecret = builder.Configuration["Google:ClientSecret"]!;
    });

app.MapGet("/entrar", () => TypedResults.Challenge(
    new AuthenticationProperties { RedirectUri = "/" },
    [GoogleDefaults.AuthenticationScheme]));
```

O pacote é `Microsoft.AspNetCore.Authentication.Google`. Há pacotes parecidos para Microsoft e Facebook, e a comunidade mantém os de GitHub, Apple e muitos outros.

## O caso geral

Qualquer provedor que fale OpenID Connect entra com o mesmo código, mudando o endereço:

```csharp trecho
.AddOpenIdConnect(o =>
{
    o.Authority = "https://login.minhaempresa.exemplo";   // descobre o resto sozinho
    o.ClientId = builder.Configuration["Oidc:ClientId"];
    o.ClientSecret = builder.Configuration["Oidc:ClientSecret"];
    o.ResponseType = "code";
    o.SignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    o.MapInboundClaims = false;
    o.Scope.Add("email");
});
```

O ASP.NET visita `{Authority}/.well-known/openid-configuration` e aprende os endereços e as chaves públicas do provedor.

## Os nomes que confundem

| Nome | É |
| --- | --- |
| OAuth 2.0 | Regras para dar **permissão** a um aplicativo |
| OpenID Connect | OAuth mais **identidade** |
| `id_token` | Diz quem é. É para o **seu site** ler |
| `access_token` | Permite chamar uma API. É para a **API** ler |
| `sub` | O número da pessoa no provedor. Nunca muda |
| *Scope* | O que você está pedindo: `openid`, `email`, `profile` |

## Ligar a pessoa ao seu cadastro

Guarde o par **provedor mais `sub`** como identificação. O e-mail não serve de chave: a pessoa pode trocar de e-mail, e alguns provedores aceitam endereços que ninguém confirmou. Juntar contas pelo e-mail só é seguro quando o provedor afirma `email_verified`, e mesmo assim convém pedir a senha antiga antes de unir.

> [!nao] redirect_uri_mismatch
>
> O erro mais comum. O endereço de retorno precisa ser **idêntico** ao cadastrado: `http` contra `https`, porta e barra no fim contam. Atrás de um proxy, o ASP.NET pode achar que está em `http`. O conserto está em [servidor com Nginx](/conceitos/aspnet-em-um-servidor-linux-com-nginx), na parte dos cabeçalhos repassados.

> [!atencao] E o site em React?
>
> A tendência atual é o navegador **não guardar token**. O servidor faz a conversa com o provedor, guarda os tokens e entrega ao navegador um cookie `HttpOnly`. Esse desenho se chama BFF (*Backend for Frontend*).
