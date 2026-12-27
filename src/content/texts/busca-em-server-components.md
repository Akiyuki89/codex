> [!definicao]
>
> Buscar dados num Server Component é escrever **`await`** dentro do próprio componente. Ele espera a resposta e já devolve a tela preenchida.

> [!analogia] O bibliotecário
>
> Você quer três livros. Se for buscar **um por vez**, atravessa o salão três vezes. O bibliotecário trabalha **ao lado das estantes**: ouve o pedido, pega os três e entrega tudo no balcão. O servidor está perto do banco. O navegador da pessoa está do outro lado da cidade.

```animacao
bibliotecario-nextjs
```

## Uma busca, do começo ao fim

```tsx app/page.tsx
import { Suspense } from "react";

type Prato = { id: number; nome: string; preco: number };

async function buscarCardapio(): Promise<Prato[]> {
  const resposta = await fetch("http://localhost:4000/pratos");

  if (!resposta.ok) {
    throw new Error(`O cardápio respondeu ${resposta.status}`);
  }

  return resposta.json();
}

async function Cardapio() {
  const pratos = await buscarCardapio();

  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>{prato.nome}</li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <main>
      <h1>Cardápio</h1>
      <Suspense fallback={<p>Buscando…</p>}>
        <Cardapio />
      </Suspense>
    </main>
  );
}
```

Compare com o jeito antigo, no navegador: um estado para os dados, um para o erro, um para “carregando”, e um [`useEffect`](/conceitos/efeitos-no-react) para juntar tudo. Aqui sobrou a parte que interessa.

| Quem cuida | De quê |
| --- | --- |
| `await` | Esperar a resposta |
| [`<Suspense>`](/conceitos/streaming-no-nextjs) | Mostrar algo durante a espera |
| [`error.tsx`](/conceitos/erros-no-nextjs) | Mostrar algo se der errado |

## O fetch não avisa que deu erro

Se a API responder 500, o `fetch` **não** lança erro. Para ele, “recebi uma resposta” já é sucesso. Sem o `if (!resposta.ok)`, você tentaria mostrar a mensagem de erro como se fosse o cardápio.

## Busca de novo a cada visita

Este contador mostra quantas vezes a API foi chamada depois de três visitas à página:

```bash
curl -s http://localhost:4000/zerar; for i in 1 2 3; do curl -s -o /dev/null http://localhost:3000; done
curl -s http://localhost:4000/chamadas
```

```text
chamadas à API: 3
```

Três visitas, três chamadas. Para guardar o resultado, é **você** quem pede, com [`"use cache"`](/conceitos/use-cache):

```tsx app/guardado/page.tsx
async function buscarCardapio() {
  "use cache";
  const resposta = await fetch("http://localhost:4000/pratos");
  return (await resposta.json()) as { nome: string }[];
}

export default async function Page() {
  const pratos = await buscarCardapio();
  return <p>{pratos.length} pratos no cardápio</p>;
}
```

## Pedir o mesmo dado em dois lugares

O cabeçalho quer o nome do restaurante, e o rodapé também. Busque **nos dois**. Durante um mesmo desenho da página, `fetch` iguais (mesmo endereço, mesmas opções) viram **uma** chamada só. Você não precisa buscar no topo e passar de mão em mão.

> [!nao] Isso vale só para fetch
>
> Uma consulta ao banco não tem esse recurso embutido. Para ela existe o [`cache` do React](/conceitos/react-cache).

## Quando buscar no navegador

| Situação | Onde buscar |
| --- | --- |
| Conteúdo da página | Servidor |
| Resultado que muda a cada tecla | [Navegador](/conceitos/swr-e-tanstack-query) |
| Dado que se atualiza sozinho na tela aberta | Navegador |

## Erro comum: chamar a própria API

`fetch("http://localhost:3000/api/pratos")` dentro de um Server Component dá uma volta à toa. No build é pior: o servidor ainda nem está no ar, e a chamada falha. Ponha a consulta numa função e chame **a função** nos dois lugares.

> [!atencao] Um limite de tempo
>
> API de fora às vezes trava. `fetch(url, { signal: AbortSignal.timeout(3000) })` desiste depois de três segundos, em vez de deixar a pessoa olhando para o aviso.
