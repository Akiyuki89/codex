> [!definicao]
>
> Um **JWT**, *JSON Web Token*, é um pequeno texto **assinado** com informações dentro: quem é, para quem serve, até quando vale. Quem recebe confere a assinatura e não precisa consultar ninguém.

> [!analogia] O vale-brinde assinado
>
> A loja entrega um **vale**: “1 brinde, válido até sexta, só na loja do centro”, com a **assinatura** da gerente. Qualquer um **lê** o vale. Ninguém consegue **mudar** “1” para “10” sem estragar a assinatura. O caixa não telefona para a gerente: confere a assinatura, a data e a loja. E há um porém: se a gerente se arrepende, **o vale já está na rua**. E quem achar no chão pode usar.

```animacao
vale-brinde-assinado-cy
```

## Por dentro

São três partes, separadas por ponto:

```text
eyJhbGciOiJFUzI1NiIsInR5cCI6ImF0K2p3dCJ9 . eyJwYXBlbCI6ImFsdW5vIiwic3ViIjoiNyIs… . KG3kjSQE7N5RJH4X…
cabeçalho                                   conteúdo                                 assinatura
```

As duas primeiras são só [Base64](/conceitos/codificacoes-url-base64-e-html) em versão para URL. Abrindo, sem chave nenhuma:

```json
{ "alg": "ES256", "typ": "at+jwt" }
```

```json
{
  "papel": "aluno",
  "sub": "7",
  "iss": "https://portal.escola.example",
  "aud": "api.escola.example",
  "iat": 1798501952,
  "exp": 1798502552
}
```

| Campo | Diz |
| --- | --- |
| `sub` | De quem se trata |
| `iss` | Quem emitiu |
| `aud` | Para quem é |
| `iat` e `exp` | Quando nasceu e quando vence, em segundos |

Aqui, da emissão ao vencimento, são 600 segundos: 10 minutos.

## A falha: ler sem conferir

**Modelo mental.** Decodificar **não é** validar. O programa que abre o token e já acredita no `papel` aceita um vale escrito à mão. A outra versão do erro é deixar o próprio token escolher **como** será conferido, pelo campo `alg`. É o vale dizendo ao caixa: “desta vez não precisa olhar a assinatura”.

**Impacto.** Alguém se torna outro usuário, ou administrador.

**Como corrigir.** Use uma biblioteca e diga a ela **tudo** o que você exige. Aqui, a [jose](https://github.com/panva/jose) 6.3 no Node:

```js
const confere = async (token) =>
  (await jwtVerify(token, publicKey, {
    algorithms: ["ES256"],
    issuer: "https://portal.escola.example",
    audience: "api.escola.example",
    typ: "at+jwt",
    requiredClaims: ["exp", "sub"],
  })).payload;
```

Escrevemos um teste para cada recusa. Copie a ideia para o seu projeto:

```text
em ordem           aceito
conteúdo alterado  ERR_JWS_SIGNATURE_VERIFICATION_FAILED
vencido            ERR_JWT_EXPIRED
para outra API     ERR_JWT_CLAIM_VALIDATION_FAILED   unexpected "aud" claim value
de outro emissor   ERR_JWT_CLAIM_VALIDATION_FAILED   unexpected "iss" claim value
outra chave        ERR_JWS_SIGNATURE_VERIFICATION_FAILED
outro algoritmo    ERR_JOSE_ALG_NOT_ALLOWED
```

**Como aparece no log.** `ERR_JWT_EXPIRED` é rotina. Assinatura inválida e algoritmo recusado **não são**: um cliente normal nunca manda isso. Crie um alerta para os dois, e registre o motivo, nunca o token.

## O vale que já está na rua

Apagar uma [sessão](/conceitos/cookies-e-sessoes) no servidor encerra o acesso na hora. Um JWT continua valendo até o `exp`, mesmo que a pessoa saia ou seja demitida.

| Solução | Custo |
| --- | --- |
| Prazo de 5 a 15 minutos, com um [token de renovação](/conceitos/refresh-token-no-express) guardado no servidor | A saída demora alguns minutos para valer |
| Lista de tokens cancelados | Consultar a lista a cada pedido |
| Trocar a chave | Derruba **todo mundo**. É para emergência |

## Sessão ou JWT?

| Situação | Costuma servir melhor |
| --- | --- |
| Site com um servidor, ou com um banco em comum | Sessão com cookie |
| Várias APIs que conferem sem consultar uma central | JWT |
| Login de uma empresa em outra (OpenID Connect) | JWT, pela biblioteca do protocolo |
| Precisa expulsar alguém **agora** | Sessão |

- [ ] Nada secreto no conteúdo: nem senha, nem documento, nem dado de saúde
- [ ] Chave de assinatura fora do repositório, com plano de troca
- [ ] No navegador, em cookie `HttpOnly`, com proteção contra CSRF
- [ ] As recomendações da [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725) foram lidas

> [!nao] Guardar o token no localStorage por hábito
>
> Todo script da página lê o `localStorage`, inclusive um que entrou por uma falha de XSS. O cookie `HttpOnly` não é lido por nenhum.

> [!atencao] Segredo compartilhado precisa ser grande
>
> Com `HS256`, a mesma chave assina e confere: quem confere também pode emitir. E uma palavra como chave pode ser descoberta fora do seu servidor, sem deixar rastro no log. Use 32 bytes sorteados, ou prefira um par de chaves, como em `ES256`, em que só o emissor assina.
