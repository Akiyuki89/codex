> [!definicao]
>
> O **Microsoft Entra External ID** é o serviço de identidade para quem é **de fora**: clientes que se cadastram na loja e parceiros convidados.

> [!analogia] Porta dos funcionários e porta da loja
>
> O funcionário entra pelos fundos, com crachá. O cliente entra pela frente, com **conta Google ou e-mail**. Ninguém daria crachá de funcionário a cada comprador.

```animacao
duas-portas
```

## Dois cenários com o mesmo nome

| | Convidados (B2B) | Clientes (CIAM) |
| --- | --- | --- |
| Quem | Fornecedor, consultor | Compradores do site |
| Onde vivem | **No seu** tenant, como convidado | Em um **tenant externo**, à parte |
| Entram com | A conta da empresa deles | E-mail, senha, código, Google, Apple |
| Acessam | Teams, SharePoint, seus sistemas | O **seu aplicativo** |

> [!atencao] E o Azure AD B2C?
>
> Desde **1º de maio de 2025**, ele não é vendido a novos clientes. Quem já usa continua. Tutoriais com `b2clogin.com` e *custom policies* em XML são desse produto. O novo usa `ciamlogin.com`.

## Do clique ao login

```fluxo
O cliente clica em Entrar
Vai para a página de login, com a sua marca
Volta com um código de uso único
O seu servidor troca o código por tokens
Cria a sessão, em um cookie HttpOnly
```

É o fluxo *authorization code* com **PKCE**, o mesmo de qualquer provedor OpenID Connect.

## Conferir o token na API

```ts conferir.ts
import { createRemoteJWKSet, jwtVerify } from "jose";

const TENANT = process.env.TENANT_ID!;
const BASE = `https://${TENANT}.ciamlogin.com/${TENANT}`;
const chaves = createRemoteJWKSet(new URL(`${BASE}/discovery/v2.0/keys`));

export async function quemE(autorizacao: string | undefined) {
  const token = autorizacao?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  const { payload } = await jwtVerify(token, chaves, {
    issuer: `${BASE}/v2.0`,
    audience: process.env.API_CLIENT_ID!, // é para mim?
  });
  return { id: payload.oid as string, permissoes: String(payload.scp ?? "").split(" ") };
}
```

Pegue os endereços exatos no documento `/.well-known/openid-configuration` do seu tenant.

## O que ele não faz

O login diz **quem é**. Se o João pode ver o pedido 991, quem decide é o **seu código**: o pedido é dele? Guarde o `oid` como chave do cliente no seu banco, e nunca o e-mail, que **muda**.

> [!sim] Comece pelo código por e-mail
>
> *One-time passcode* dispensa senha: não há o que vazar nem o que esquecer. Adicione Google e Apple depois.
