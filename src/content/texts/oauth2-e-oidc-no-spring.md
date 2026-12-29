> [!definicao]
>
> **OAuth 2** é um acordo para dar a um programa uma **permissão limitada**, sem entregar a senha. **OpenID Connect** (OIDC) é uma camada por cima que também diz **quem** é a pessoa. É o “Entrar com Google”.

> [!analogia] A chave do manobrista
>
> Alguns carros têm uma segunda chave. Ela **liga e anda**, e não abre o porta-malas nem o porta-luvas. Você entrega essa ao manobrista, e fica com a sua. Se ele sumir com ela, você a cancela, e a sua continua boa. Antes disso, as pessoas entregavam a chave inteira, com a casa no mesmo chaveiro. Dar a sua senha do e-mail a um aplicativo é isso.

```animacao
chave-do-manobrista-java
```

## Os três papéis

| Papel | O que faz | Dependência no Boot 4 |
| --- | --- | --- |
| **Cliente** | Leva a pessoa para entrar | `...-security-oauth2-client` |
| **Servidor de recursos** | A API que recebe o token | `...-security-oauth2-resource-server` |
| **Servidor de autorização** | Confere a senha e emite o token | `...-security-oauth2-authorization-server` |

O terceiro costuma ser de outra pessoa: Google, Microsoft Entra ID, Auth0, ou um **Keycloak** que a sua empresa hospeda.

## Entrar com Google

```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: ${GOOGLE_ID}
            client-secret: ${GOOGLE_SEGREDO}
            scope: openid, profile, email
```

```java
http.authorizeHttpRequests(a -> a.anyRequest().authenticated())
    .oauth2Login(withDefaults());
```

É só. O Spring já conhece Google, GitHub e outros. Você precisa cadastrar o seu programa lá e informar o endereço de volta: `https://seu-site/login/oauth2/code/google`.

**O que acontece por trás**

```fluxo
a pessoa clica -> vai ao Google -> entra lá -> volta com um código -> o seu servidor troca o código por um token -> sessão aberta
```

O navegador nunca vê o token: só um **código**, que vale por segundos e uma vez. A troca é feita entre os servidores. O Spring cuida ainda do `state` e do PKCE, que impedem alguém de usar o código de outra pessoa. O [passo a passo](/conceitos/oauth-2-passo-a-passo) mostra cada mensagem.

Depois, no controlador:

```java
@GetMapping("/eu")
String eu(@AuthenticationPrincipal OidcUser p) { return p.getEmail(); }
```

Para reconhecer a pessoa no seu banco, use o `getSubject()`, e não o e-mail. O e-mail muda, e alguns provedores deixam cadastrar um que não é da pessoa.

## O seu próprio servidor

O **Spring Authorization Server** agora faz parte do Spring Security. Aqui, um pequeno, para **programas** conversarem entre si, sem nenhuma pessoa:

```yaml src/main/resources/application.yml
spring:
  security:
    oauth2:
      authorizationserver:
        issuer: http://localhost:8080
        client:
          robo-do-estoque:
            registration:
              client-id: robo-do-estoque
              client-secret: "{noop}so-para-teste"
              client-authentication-methods: client_secret_basic
              authorization-grant-types: client_credentials
              scopes: estoque.ler
            token:
              access-token-time-to-live: 5m
```

O resultado:

```text saída
o que ele oferece:
  "issuer":"http://localhost:8080"
  "authorization_endpoint":"http://localhost:8080/oauth2/authorize"
  "token_endpoint":"http://localhost:8080/oauth2/token"
  "jwks_uri":"http://localhost:8080/oauth2/jwks"
pedir um token:
{"access_token":"eyJraWQiOiI3...","scope":"estoque.ler","token_type":"Bearer","expires_in":299}
dentro dele:
{"sub":"robo-do-estoque","aud":"robo-do-estoque","nbf":...,"scope":["estoque.ler"],"iss":"http://localhost:8080","exp":...,"iat":...,"jti":"..."}
pedir mais do que pode:
{"error":"invalid_scope"}
```

O robô pediu `estoque.ler`, e recebeu. Pediu `tudo`, e ouviu **não**. É a chave do manobrista.

## Ter o seu, ou usar um pronto?

Um servidor de login precisa de recuperação de senha, segundo fator, bloqueio, auditoria e alguém de plantão. Quase sempre, use o Keycloak ou um serviço pago. Faça o seu só se esse for o produto da sua empresa.

- [ ] O endereço de volta é exato, sem `*`
- [ ] O segredo do cliente não está no repositório
- [ ] Peço só os escopos que uso
- [ ] Reconheço a pessoa pelo `sub`
- [ ] Programas usam `client_credentials`, e não a senha de alguém

> [!nao] Tipos que saíram de uso
>
> O fluxo *implicit* e o de senha (*password*) não devem ser usados em nada novo. O Spring Security já os removeu.

> [!atencao] OAuth como login
>
> Receber um token de acesso prova que alguém **deu uma permissão**, e não quem é a pessoa. Para identidade, é preciso o `id_token`, do OpenID Connect. Por isso o escopo `openid` está na lista.
