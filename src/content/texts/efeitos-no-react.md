## O que é?

> [!definicao]
>
> O **`useEffect`** liga o componente a algo que está **fora do React**: uma conexão, um temporizador, a janela do navegador, uma biblioteca de mapas.

Ele roda **depois** que a tela foi atualizada. São três partes:

```tsx
import { useEffect } from "react";

export function Sala({ salaId }: { salaId: string }) {
  useEffect(() => {
    const conexao = conectar(salaId); // 1. liga

    return () => conexao.fechar(); // 2. desliga
  }, [salaId]); // 3. quando refazer

  return <h1>Sala {salaId}</h1>;
}
```

```animacao
efeito-liga-e-desliga
```

## Quando usar

> [!sim] Bons motivos
>
> - Conectar a um chat ou WebSocket.
> - Ouvir eventos da janela, como rolagem e teclado.
> - Iniciar um temporizador.
> - Controlar um mapa, um gráfico ou um vídeo.

> [!nao] Não precisa de efeito
>
> - Calcular um valor a partir de props e estado.
> - Responder a um clique ou a um envio.
> - Avisar o pai de que algo mudou.

## Exemplo — buscar dados

É um dos usos mais comuns, e também onde mais se erra. A versão completa trata a espera, a falha e o cancelamento:

```tsx
import { useEffect, useState } from "react";

interface Produto {
  id: number;
  nome: string;
}

export function Produtos({ categoria }: { categoria: string }) {
  const [produtos, setProdutos] = useState<Produto[] | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const controle = new AbortController();

    async function buscar() {
      setErro(false);
      try {
        const busca = new URLSearchParams({ categoria });
        const resposta = await fetch(`/api/produtos?${busca}`, {
          signal: controle.signal,
        });
        if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
        setProdutos(await resposta.json());
      } catch {
        if (!controle.signal.aborted) setErro(true);
      }
    }

    buscar();
    return () => controle.abort();
  }, [categoria]);

  if (erro) return <p role="alert">Não foi possível carregar.</p>;
  if (!produtos) return <p>Carregando...</p>;

  return (
    <ul>
      {produtos.map((produto) => (
        <li key={produto.id}>{produto.nome}</li>
      ))}
    </ul>
  );
}
```

> [!atencao] A função do efeito não pode ser async
>
> Uma função `async` devolve uma Promise, e o React espera uma função de limpeza. Declare a função assíncrona **dentro** do efeito e chame-a.

Em um projeto de verdade, prefira o **TanStack Query**, os `loaders` do React Router ou o próprio framework. Eles já trazem cache, repetição e cancelamento.

## Por que roda duas vezes?

Em desenvolvimento, o Strict Mode liga, desliga e liga de novo cada efeito na montagem. Se isso causa um problema, falta uma limpeza. Em produção, roda uma vez.
