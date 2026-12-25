## O exemplo completo

```tsx
import { useEffect, useState } from "react";

type Estado =
  | { situacao: "carregando" }
  | { situacao: "erro"; mensagem: string }
  | { situacao: "pronto"; produtos: Produto[] };

export function Produtos({ categoria }: { categoria: string }) {
  const [estado, setEstado] = useState<Estado>({ situacao: "carregando" });

  useEffect(() => {
    const controle = new AbortController();

    buscarProdutos(categoria, controle.signal)
      .then((produtos) => setEstado({ situacao: "pronto", produtos }))
      .catch((erro: Error) => {
        if (controle.signal.aborted) return;
        setEstado({ situacao: "erro", mensagem: erro.message });
      });

    return () => controle.abort();
  }, [categoria]);

  if (estado.situacao === "carregando") return <p>Carregando…</p>;
  if (estado.situacao === "erro") return <p role="alert">{estado.mensagem}</p>;
  if (estado.produtos.length === 0) return <p>Nenhum produto por aqui.</p>;

  return (
    <ul>
      {estado.produtos.map((produto) => (
        <li key={produto.id}>{produto.nome}</li>
      ))}
    </ul>
  );
}
```

```ts api.ts
import { z } from "zod";

const produtosSchema = z.array(z.object({ id: z.string(), nome: z.string() }));
export type Produto = z.infer<typeof produtosSchema>[number];

export async function buscarProdutos(categoria: string, signal: AbortSignal) {
  const parametros = new URLSearchParams({ categoria });
  const resposta = await fetch(`/api/produtos?${parametros}`, { signal });

  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
  return produtosSchema.parse(await resposta.json());
}
```

> [!atencao] Ao trocar de categoria
>
> A lista antiga continua na tela até a nova chegar. Para voltar ao “Carregando…”, dê uma chave: `<Produtos key={categoria} categoria={categoria} />`.

## Os três cuidados

### Conferir o status

O `fetch` só rejeita quando a rede falha. Um 404 ou um 500 chega como resposta normal. Confira o `resposta.ok`.

### Cancelar

Se a categoria muda rápido, a resposta antiga pode chegar por último e vencer. O `abort()` na limpeza evita isso.

### Validar o formato

O TypeScript não confere o JSON que chega. O Zod confere, e avisa onde está errado.

---

## Diferencie os erros

| O que aconteceu | O que mostrar |
| --- | --- |
| Sem conexão | “Verifique sua internet”, com botão de tentar de novo |
| 401 | Levar para o login |
| 403 | “Você não tem acesso a isto” |
| 404 | “Não encontramos” |
| 500 | “Erro nosso, tente mais tarde” |

## Evite a cascata

Quando o segundo pedido não depende do primeiro, peça os dois juntos:

```ts Um depois do outro
const usuario = await buscarUsuario();
const avisos = await buscarAvisos();
```

```ts Ao mesmo tempo
const [usuario, avisos] = await Promise.all([
  buscarUsuario(),
  buscarAvisos(),
]);
```

Também há cascata quando um componente busca, renderiza o filho, e só então o filho busca.

> [!sim] E em um projeto real?
>
> Saiba fazer à mão, para entender. Mas não repita esse efeito em cada tela: o TanStack Query cuida do cancelamento, do cache e das novas tentativas.
