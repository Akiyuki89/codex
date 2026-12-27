> [!definicao]
>
> **BFF** é a sigla de *Backend for Frontend*, “servidor para a tela”. Ele fica **no meio**: de um lado, a tela; do outro, os sistemas da empresa. Busca o que a tela precisa e devolve pronto.

> [!analogia] A recepcionista da clínica
>
> Você quer marcar uma cirurgia. Precisa falar com o convênio, com o médico e com o hospital. A recepcionista liga para os três e volta com **uma folha só**: data, valor, preparo. Você não conhece os telefones internos, nem precisa. E ela usa o crachá **dela** para entrar em cada setor.

```animacao
recepcionista-da-clinica-nextjs
```

## O caso mais comum: nem precisa de rota

A sua empresa já tem uma API em Java, .NET ou outra linguagem. A página fala com ela direto do servidor:

```ts lib/api.ts
import "server-only";

export async function chamarApi<T>(caminho: string): Promise<T> {
  const resposta = await fetch(`${process.env.API_URL}${caminho}`, {
    headers: { Authorization: `Bearer ${process.env.API_TOKEN}` },
    signal: AbortSignal.timeout(5000), // desiste depois de 5 segundos
  });
  if (!resposta.ok) throw new Error(`API respondeu ${resposta.status} em ${caminho}`);
  return resposta.json();
}
```

```tsx app/painel/page.tsx
import { connection } from "next/server";
import { Suspense } from "react";
import { chamarApi } from "@/lib/api";

type Pedido = { id: number; total: number; custoInterno: number };
type Estoque = { prato: string; restam: number };

async function Resumo() {
  await connection();
  const [pedidos, estoque] = await Promise.all([
    chamarApi<Pedido[]>("/pedidos"),
    chamarApi<Estoque[]>("/estoque"),
  ]);
  const acabando = estoque.filter((item) => item.restam < 5);

  return (
    <p id="resumo">
      {`${pedidos.length} pedidos. Acabando: ${acabando.map((i) => i.prato).join(", ")}`}
    </p>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p>Montando o painel…</p>}>
      <Resumo />
    </Suspense>
  );
}
```

```text O que chega ao navegador
<p id="resumo">2 pedidos. Acabando: Moqueca</p>
```

O token ficou no servidor. O `custoInterno` também: ele nunca saiu, porque só o texto pronto foi enviado. Isso já é um BFF.

## Quando a tela precisa buscar sozinha

Um gráfico que se atualiza a cada minuto roda no navegador, e aí sim precisa de uma rota sua:

```ts app/api/vendas/route.ts
import { chamarApi } from "@/lib/api";

type Pedido = { id: number; total: number; custoInterno: number };

export async function GET(request: Request) {
  if (!request.headers.get("cookie")?.includes("sessao=")) {
    return Response.json({ erro: "Entre na sua conta" }, { status: 401 });
  }
  try {
    const pedidos = await chamarApi<Pedido[]>("/pedidos");
    return Response.json({ total: pedidos.reduce((soma, p) => soma + p.total, 0) });
  } catch (erro) {
    console.error(erro); // o detalhe fica no servidor
    return Response.json({ erro: "Vendas indisponíveis agora" }, { status: 502 });
  }
}
```

```bash
curl -s -w "\n" http://localhost:3000/api/vendas
curl -s -w "\n" -b "sessao=abc" http://localhost:3000/api/vendas
```

```text
{"erro":"Entre na sua conta"}
{"total":152}
```

O status **502** quer dizer: “eu estou bem, quem falhou foi o sistema de trás”. A conferência de sessão aqui é um esboço. A de verdade está em [sessões](/conceitos/sessoes-no-nextjs).

## Server Action ou Route Handler?

| Pergunta | Server Action | Route Handler |
| --- | --- | --- |
| Quem chama? | A sua própria tela | Qualquer cliente |
| Endereço fixo? | Não | Sim |
| Métodos | Só POST | Todos |
| Atualiza a página junto? | Sim | Não |
| Vários ao mesmo tempo? | Não, um por vez | Sim |

```ramos
Quem vai chamar?
Preciso de algo no servidor
Ler dados para desenhar a página: Server Component
Mudar dados a partir da minha tela: Server Action
Ler dados do navegador, a toda hora: Route Handler
Atender aplicativo, parceiro ou webhook: Route Handler
```

## Só repassar

Se a rota apenas repete o que a API disse, não escreva código. Uma [reescrita](/conceitos/regras-de-rota-no-next-config) no `next.config.ts` faz isso.

> [!nao] Deixar a tela escolher o endereço de trás
>
> Uma rota que recebe `?url=` e busca esse endereço vira um túnel para dentro da sua rede. É o ataque chamado SSRF. Escreva a lista dos caminhos permitidos.

> [!nao] Colocar tudo no Next.js
>
> Processamento de horas, filas e regras usadas por cinco sistemas pedem um backend próprio. O Next.js atende bem a **sua tela**.

> [!atencao] Repassar o erro inteiro
>
> A mensagem do sistema de trás pode trazer nome de tabela, servidor e usuário. Registre o detalhe e devolva uma frase sua.
