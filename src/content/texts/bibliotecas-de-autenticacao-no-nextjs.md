> [!definicao]
>
> Uma **biblioteca de autenticação** traz prontas as partes difíceis do login: entrar com Google, confirmar e-mail, recuperar senha, segundo fator. Você configura e usa, em vez de escrever cada uma.

> [!analogia] O chaveiro
>
> Dá para fazer uma fechadura em casa. Há vídeos ensinando, e ela até fecha. O problema é que você só descobre que é ruim **depois** que alguém abre. O chaveiro já viu mil portas arrombadas e sabe onde a gazua entra. Contratar um não é preguiça: é aprender com os erros dos outros.

```animacao
chaveiro-da-porta-nextjs
```

## Dois tipos

| | Biblioteca no seu servidor | Serviço contratado |
| --- | --- | --- |
| Exemplos | Better Auth, NextAuth | Clerk, Auth0, WorkOS |
| Onde ficam os usuários | No seu banco | No banco deles |
| Custo | O do seu servidor | Mensalidade, conforme o uso |
| Telas prontas | Poucas | Muitas |
| Trocar depois | Os dados já são seus | Exige migração |

Perguntas que decidem: posso guardar os dados das pessoas fora do país? Preciso de login de empresa (SSO)? Quem cuida disto às três da manhã?

## Como o “entrar com Google” funciona

O padrão se chama **OAuth**. A senha do Google nunca passa pelo seu site:

**Entrar com Google**

```fluxo
A pessoa clica no botão do seu site
Seu site a manda para o Google, com um pedido
Ela confirma, no Google
O Google a devolve ao seu site com um código
O seu servidor troca o código pelos dados dela
O seu site cria a sessão
```

O endereço de volta se chama ***callback***. Você o cadastra no painel do Google, e ele precisa ser idêntico, letra por letra.

## Um exemplo com Better Auth

Mostramos a versão 1.7. O login com Google depende de uma conta sua no painel deles, então aqui você vê a **configuração**, e não um login real.

```ts lib/auth.ts
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { banco } from "./banco";

export const auth = betterAuth({
  database: banco,
  emailAndPassword: { enabled: true, minPasswordLength: 12 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [nextCookies()], // deixa as Server Actions gravarem o cookie
});
```

Uma rota só atende todos os endereços da biblioteca:

```ts app/api/auth/[...all]/route.ts
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
```

E a leitura da sessão mora na sua [camada de dados](/conceitos/data-access-layer), para o resto do projeto não saber qual biblioteca você usa:

```ts dados/usuario.ts
import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

export const exigirUsuario = cache(async () => {
  const sessao = await auth.api.getSession({ headers: await headers() });
  if (!sessao) redirect("/entrar");
  return { id: sessao.user.id, nome: sessao.user.name };
});
```

> [!sim] Esconda a biblioteca atrás de uma função sua
>
> Se só `dados/usuario.ts` importa a biblioteca, trocá-la muda um arquivo, e não cem.

## O que ela não faz por você

- **Permissão.** Ela diz “esta é a Ana”. Se Ana pode ver o pedido 2, quem responde é o seu código.
- **Conferir dentro das ações.** Cada Server Action ainda precisa chamar `exigirUsuario`.
- **O Suspense.** Ler a sessão é ler cookies. Vale tudo o que está em [login com páginas rápidas](/conceitos/autenticacao-com-cache-components).

> [!nao] Seguir um tutorial antigo
>
> Muitos usam `middleware.ts` e leem `cookies()` sem `await`. Na versão 16, o arquivo é `proxy.ts`, e as leituras são assíncronas. Prefira a documentação da própria biblioteca, na versão que você instalou.

> [!atencao] Guarde o id da biblioteca, não o e-mail
>
> Pessoas trocam de e-mail. Se os pedidos de Ana estão ligados ao e-mail dela, trocar vira uma dor de cabeça. Ligue-os ao **id**.
