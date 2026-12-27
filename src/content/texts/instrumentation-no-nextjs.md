> [!definicao]
>
> **Instrumentar** é colocar medidores no programa para saber o que acontece **em produção**, onde você não está olhando. No Next.js, isso mora em dois arquivos na raiz: `instrumentation.ts` (servidor) e `instrumentation-client.ts` (navegador).

> [!analogia] A caixa-preta do avião
>
> Durante o voo, ninguém olha para ela. Ela grava altitude, velocidade e cada alarme. Se algo dá errado, os técnicos **não dependem da memória** dos passageiros: abrem a gravação. Instale antes de decolar, porque depois é tarde.

```animacao
caixa-preta-nextjs
```

## No servidor

```ts instrumentation.ts
import type { Instrumentation } from "next";

export function register() {
  console.log("[inicio] servidor ligado");
}

export const onRequestError: Instrumentation.onRequestError = async (erro, pedido, contexto) => {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  console.log(
    "[erro]",
    JSON.stringify({ mensagem, metodo: pedido.method, rota: contexto.routePath, tipo: contexto.routeType }),
  );
  // aqui você enviaria para o seu serviço, com await fetch(...)
};
```

- **`register`** roda **uma vez**, quando o servidor liga. O primeiro pedido espera por ela. Serve para ligar ferramentas de medição.
- **`onRequestError`** roda a cada erro no servidor: em páginas, rotas, actions e proxy.

Duas rotas com defeito para testar:

```ts app/api/estoque/route.ts
import { connection } from "next/server";

export async function GET() {
  await connection();
  throw new Error("estoque fora do ar");
}
```

```tsx app/conta/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";

async function Total(): Promise<React.ReactNode> {
  await connection();
  throw new Error("total sem valor");
}

export default function Page() {
  return (
    <Suspense fallback={<p>Somando…</p>}>
      <Total />
    </Suspense>
  );
}
```

```bash
curl -s -o /dev/null http://localhost:3000/api/estoque
curl -s -o /dev/null http://localhost:3000/conta
```

```text No terminal do servidor, só as linhas do nosso código
[inicio] servidor ligado
[erro] {"mensagem":"estoque fora do ar","metodo":"GET","rota":"/api/estoque","tipo":"route"}
[erro] {"mensagem":"total sem valor","metodo":"GET","rota":"/conta","tipo":"render"}
```

O `tipo` separa os casos: `route` é uma rota, `render` é um componente, `action` é uma Server Action, e `proxy` é o proxy.

## No navegador

Este arquivo roda depois do HTML e **antes do React**. Por isso, pega até os erros da partida:

```ts instrumentation-client.ts
function avisar(mensagem: string) {
  const corpo = JSON.stringify({ mensagem, pagina: location.pathname });
  navigator.sendBeacon("/api/erros", corpo);
}

window.addEventListener("error", (evento) => avisar(evento.message));
window.addEventListener("unhandledrejection", (evento) => avisar(String(evento.reason)));

export function onRouterTransitionStart(url: string, tipo: "push" | "replace" | "traverse") {
  console.debug("indo para", url, tipo);
}
```

O `sendBeacon` entrega o recado mesmo se a pessoa fechar a página. O `onRouterTransitionStart` avisa cada navegação, e ajuda a reconstruir o caminho até o erro.

> [!atencao] Seja leve
>
> Esse código roda antes de a página responder a toques. Em desenvolvimento, o Next.js avisa se ele passar de 16 milissegundos.

## Um serviço ou a sua rota?

Guardar erros em uma tabela resolve no começo. Um serviço como **Sentry**, Datadog ou Better Stack acrescenta o que dá trabalho: juntar mil erros iguais em um, mostrar o código original e avisar no celular. Os pacotes deles para o Next.js se encaixam nesses mesmos arquivos.

## Os erros que a pessoa vê

Um erro dentro do [`error.tsx`](/conceitos/erros-no-nextjs) já foi capturado pelo React. Se nasceu no navegador, envie dali mesmo, em um efeito. Se nasceu no servidor, o `onRequestError` já contou, e o **digest** é o mesmo nos dois lados. Mostre esse código na tela: a pessoa informa, e você acha o log.

> [!nao] Mandar tudo
>
> Um erro pode carregar cookie, e-mail e endereço de casa. Envie a mensagem, a rota e o digest. Cabeçalhos como `cookie` e `authorization` ficam de fora.

## Erro comum: importar pacote de Node no topo

O Next.js chama o `register` em cada ambiente. Um pacote que só funciona no Node.js deve ser importado **dentro** da função, depois de conferir:

```ts
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./lib/medicao");
  }
}
```

> [!atencao] O arquivo que ninguém lê
>
> Se nada aparece, confira o lugar: na raiz do projeto, ao lado de `app/`, ou dentro de `src/`, se você usa essa pasta. Dentro de `app/`, ele é ignorado em silêncio.
