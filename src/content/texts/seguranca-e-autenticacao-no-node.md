## O porteiro da aplicação

> [!definicao]
>
> **Autenticação** responde “quem é você?”. **Autorização** responde “o que você pode fazer?”. São etapas diferentes, e a segunda depende da primeira.

- **Authentication (AuthN):** login com senha, biometria, conta do Google.
- **Authorization (AuthZ):** permissões, papéis (roles) e escopos.

## Sessão ou token?

### Sessão — o servidor lembra

O servidor guarda quem está logado e entrega ao navegador só um identificador, em um cookie. Encerrar o acesso é imediato. Com várias instâncias, a sessão precisa ficar em um lugar comum, como o Redis.

### Token — o cliente carrega

O servidor assina um token com os dados e não guarda nada. Qualquer serviço com a chave consegue verificá-lo. Em troca, é difícil cancelar um token antes do prazo.

---

O token é popular em APIs e microsserviços. Para um site com um back-end só, a sessão continua sendo uma ótima escolha.

## JWT

O **JSON Web Token** (RFC 7519) é um token **assinado**: o servidor descobre se alguém o adulterou. São três partes separadas por pontos:

- **Header:** o algoritmo usado, como `HS256`.
- **Payload:** os dados, chamados de claims: id, papel, validade.
- **Signature:** o lacre. É calculada sobre as duas primeiras partes, com uma chave que só o servidor tem.

> [!nao] O payload não é secreto
>
> Ele é só texto em base64url: qualquer pessoa lê. Nunca coloque senhas ou dados sensíveis ali.

### O fluxo

```fluxo
Cliente envia e-mail e senha
Servidor confere e assina um JWT
Cliente envia o token em cada requisição
Servidor verifica a assinatura
```

O token segue no cabeçalho `Authorization: Bearer <token>`.

### O código

```js auth.js
import jwt from "jsonwebtoken";

const segredo = process.env.JWT_SECRET;

export function gerarToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, segredo, {
    expiresIn: "15m",
  });
}

// 401: não sei quem você é
export function autenticar(req, res, next) {
  const [tipo, token] = req.headers.authorization?.split(" ") ?? [];
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Token ausente" });
  }

  try {
    req.user = jwt.verify(token, segredo, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado" });
  }
  next();
}

// 403: sei quem você é, mas não pode
export const exigir = (role) => (req, res, next) =>
  req.user.role === role
    ? next()
    : res.status(403).json({ erro: "Sem permissão" });
```

```js Uso
app.delete("/users/:id", autenticar, exigir("admin"), removerUsuario);
```

---

## Passport.js

O **Passport.js** é um middleware que padroniza a autenticação. Ele funciona com **strategies**: você escolhe a forma de login, e o resultado sempre chega em `req.user`.

- **Senha:** `passport-local`, com usuário e senha.
- **Token:** `passport-jwt`, que extrai e valida o JWT.
- **Google:** `passport-google-oauth20`, para o login social.

O Passport organiza o fluxo, mas **não** cuida do hash da senha: isso é com você, usando `argon2`, `scrypt` ou `bcrypt`. No NestJS, o pacote `@nestjs/passport` faz a integração.

## OAuth 2.0 e OpenID Connect

O **OAuth 2.0** trata de **permissão**, e não de login: “Google, pode deixar o site MinhaLoja ver a minha agenda, mas não os meus e-mails”. O **OpenID Connect (OIDC)** é a camada por cima que trata de **identidade**. É ele que está por trás do “Entrar com o Google”.

O fluxo mais usado se chama **Authorization Code**:

1. A pessoa clica em “Entrar com o Google”.
2. A sua aplicação redireciona para o Google.
3. A pessoa faz o login **lá**. Você nunca vê a senha.
4. O Google redireciona de volta com um **código** na URL.
5. O seu back-end troca o código por tokens, direto com o Google.
6. A aplicação cria a sessão da pessoa.

Dois detalhes são obrigatórios hoje: o **PKCE**, que impede o uso de um código roubado, e o parâmetro **`state`**, que protege contra CSRF. Uma boa biblioteca cuida dos dois.

---

## Boas práticas

### A. Onde guardar o token no navegador?

A grande polêmica. Compare:

| | localStorage | Cookie HttpOnly |
| --- | --- | --- |
| Um script consegue ler? | Sim, e pode roubar o token | Não |
| Vai sozinho na requisição? | Não | Sim, então precisa de proteção contra CSRF |

Prefira o cookie `HttpOnly`, `Secure` e `SameSite`. Ele não elimina o XSS: um script malicioso ainda pode agir **enquanto a página está aberta**, mas não leva o token embora.

### B. Refresh token

O token de acesso deve durar pouco, como 15 minutos, para limitar o estrago se vazar. Para a pessoa não precisar entrar de novo, há o **refresh token**: vida longa, guardado no servidor (só o hash) e trocado a cada uso.

### C. Logout com JWT

O servidor não guarda nada, então o token continua válido até expirar. Há duas saídas:

- **Revogar o refresh token:** simples. O acesso termina em poucos minutos.
- **Manter uma lista de bloqueio no Redis:** o efeito é imediato. Cada item expira junto com o token.

### D. Proteger o login

Limite as tentativas e responda sempre “e-mail ou senha inválidos”, sem revelar qual dos dois está errado.

---

## Resumo

1. **JWT** é o crachá: assinado, legível e com prazo curto.
2. **Passport** é a portaria: sabe conferir crachás diferentes.
3. **OAuth 2.0** autoriza e **OpenID Connect** identifica, com a confiança de terceiros.
4. **Senhas** nunca em texto puro: use Argon2, scrypt ou bcrypt.
