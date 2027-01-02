> [!definicao]
>
> Quando a empresa tem **várias aplicações**, cada uma com seu cadastro vira bagunça. Um **provedor de identidade** cuida de contas, senhas, segundo fator e entrada única. As aplicações só perguntam a ele. Dois muito usados com .NET são o **Keycloak** e o **Microsoft Entra ID** (o antigo Azure AD).

> [!analogia] A central de crachás
>
> Antes, cada sala do campus fazia o próprio crachá. Gente que saiu continuava entrando na biblioteca, porque só o RH tinha sido avisado. Agora há uma **central**: um crachá para tudo. A pessoa saiu? Um clique, e **todas** as portas ficam sabendo.

```animacao
central-de-crachas-cs
```

## A API protegida por um provedor

Você não cria usuários nem emite tokens. Só confere:

```csharp trecho
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.Authority = "https://identidade.empresa.exemplo/realms/lavanderia"; // Keycloak
        o.Audience = "lavanderia-api";
        o.MapInboundClaims = false;
    });
```

Com o `Authority`, o ASP.NET busca sozinho as **chaves públicas** e acompanha quando o provedor as troca. Nenhum segredo fica na API.

## Keycloak

É um projeto aberto e gratuito, que você mesmo hospeda. Para experimentar, segundo a documentação oficial:

```bash terminal
docker run -p 127.0.0.1:8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=troque-isto \
  quay.io/keycloak/keycloak:latest start-dev
```

Dentro dele, um **realm** é um mundo separado de usuários, e um **client** é cada aplicação. Dois tropeços esperam quem usa .NET:

**O destino não vem.** Por padrão, o token não traz a sua API em `aud`, e ela responde 401. Crie no client um *mapper* do tipo Audience. Desligar a conferência "resolve" e deixa a API aceitar tokens feitos para outra.

**Os papéis vêm escondidos.** Eles chegam dentro de um objeto, e o `RequireRole` não os vê:

```json pedaço do token
{ "sub": "7f…", "realm_access": { "roles": ["gerente", "atendente"] } }
```

Um transformador copia cada um para onde o ASP.NET procura:

```csharp trecho
class PapeisDoKeycloak : IClaimsTransformation
{
    public Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal usuario)
    {
        if (usuario.FindFirst("realm_access") is { } acesso && !usuario.HasClaim(c => c.Type == ClaimTypes.Role))
        {
            var papeis = JsonDocument.Parse(acesso.Value).RootElement.GetProperty("roles").EnumerateArray();
            usuario.AddIdentity(new ClaimsIdentity(papeis.Select(p => new Claim(ClaimTypes.Role, p.GetString()!))));
        }
        return Task.FromResult(usuario);
    }
}

builder.Services.AddSingleton<IClaimsTransformation, PapeisDoKeycloak>();
```

A conferência de "já tem papel?" existe porque o método pode ser chamado **mais de uma vez** no mesmo pedido.

## Microsoft Entra ID

Quem usa Microsoft 365 já tem um. O pacote `Microsoft.Identity.Web` lê tudo da configuração:

```csharp trecho
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApi(builder.Configuration.GetSection("AzureAd"));
```

```json appsettings.json
{
  "AzureAd": {
    "Instance": "https://login.microsoftonline.com/",
    "TenantId": "00000000-0000-0000-0000-000000000000",
    "ClientId": "00000000-0000-0000-0000-000000000000"
  }
}
```

No portal, você registra a aplicação, declara os papéis (*app roles*) e os atribui a pessoas ou grupos. Eles chegam na afirmação `roles`, que o pacote já entende.

Nada desta página foi executado aqui: o Keycloak não está no nosso laboratório, e o Entra pede uma conta da empresa.

## Qual deles

```ramos
Qual provedor faz sentido?
A empresa usa Microsoft 365 -> Entra ID
Precisa rodar na própria casa, sem custo de licença -> Keycloak
Quer um serviço pronto, pagando por usuário -> Auth0, Okta e parecidos
Uma aplicação só, com clientes próprios -> Talvez nem precise: veja o Identity
```

## Um sistema chamando outro

Sem pessoa nenhuma, o serviço se apresenta com o próprio nome e segredo, e recebe um token dele. Esse caminho se chama **client credentials**. Peça um token e **guarde-o** até perto de vencer, em vez de pedir um por chamada.

> [!nao] O provedor é peça central
>
> Se ele cair, ninguém novo entra em nada. Com Keycloak próprio, isso é responsabilidade **sua**: duas cópias, banco com backup e atualizações em dia. Coloque esse custo na conta ao comparar com um serviço pago.

> [!atencao] Papel de quem?
>
> Deixe no provedor o que vale para a empresa toda: "funcionário", "gerente". O que é da aplicação, como "pode estornar pagamento", fica **nela**. Senão cada regra nova vira um pedido para a equipe de identidade.
