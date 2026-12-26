> [!definicao]
>
> **Autenticar** é descobrir **quem** está chamando. **[Autorizar](/conceitos/autorizacao-no-graphql)** é decidir o que essa pessoa **pode**.

> [!analogia] A recepção
>
> Ela confere o documento **uma vez**, na entrada, e entrega o crachá. Os andares só olham o crachá. O crachá é o [context](/conceitos/context-no-graphql).

## Os três jeitos

| Jeito | Bom para | Cuidado |
| --- | --- | --- |
| **Token** no cabeçalho `Authorization` | Aplicativos e outros serviços | Vida curta, com renovação |
| **Cookie** de sessão | Navegador, com um [BFF](/conceitos/graphql-como-bff) | `HttpOnly`, `Secure`, `SameSite` |
| **Chave de API** | Parceiros e sistemas | Escopo, limite e troca periódica |

## Lendo o token

```ts autenticar.ts
import { GraphQLError } from "graphql";
import { jwtVerify } from "jose";

const segredo = new TextEncoder().encode(process.env.JWT_SECRET);

export async function lerUsuario(cabecalho?: string) {
  if (!cabecalho) return null; // visitante

  const [tipo, token] = cabecalho.split(" ");
  try {
    if (tipo !== "Bearer" || !token) throw new Error("Formato inválido");
    const { payload } = await jwtVerify(token, segredo, { issuer: "loja", algorithms: ["HS256"] });
    return { id: String(payload.sub), tenantId: String(payload.tenant) };
  } catch {
    throw new GraphQLError("Sessão inválida ou vencida", {
      extensions: { code: "UNAUTHENTICATED", http: { status: 401 } },
    });
  }
}
```

Sem token, a pessoa é **visitante** e pode ver o que é público. Com token **errado**, a requisição para ali.

## Onde fica o login

`entrar` costuma ser uma mutation pública. Uma rota REST comum também serve, e facilita o uso de cookies e do login social.

> [!atencao] Cookie e CSRF
>
> O Apollo Server já recusa requisições que outro site consegue disparar sozinho, como um formulário. Não desligue `csrfPrevention`, e libere no CORS só os **seus** domínios.
