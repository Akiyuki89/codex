> [!definicao]
>
> **Fast Refresh** é a **atualização rápida** do modo de desenvolvimento. Você salva o arquivo, e o navegador troca **só aquele componente**, mantendo o [estado](/conceitos/estado-no-react) da tela.

> [!analogia] Trocar a roupa do ator em cena
>
> A peça está no meio. O figurinista entra, troca o chapéu do ator e sai. O ator **continua de onde estava**, com a mesma fala na ponta da língua. Ninguém fecha a cortina e recomeça do primeiro ato.

```animacao
troca-de-figurino-nextjs
```

## Veja acontecer

```tsx app/contador.tsx
"use client";

import { useState } from "react";

export function Contador() {
  const [pedidos, setPedidos] = useState(0);

  return (
    <button onClick={() => setPedidos(pedidos + 1)}>
      Pedidos: {pedidos}
    </button>
  );
}
```

```tsx app/page.tsx
import { Contador } from "./contador";

export default function Page() {
  return <Contador />;
}
```

Com `npm run dev` ligado:

1. Clique até chegar a 5.
2. No arquivo, troque `Pedidos:` por `Mesas:`.
3. Salve.

A tela mostra `Mesas: 5`. O texto mudou, e o **5 ficou**. É isso que poupa tempo quando você ajusta, por exemplo, um modal que exige quatro cliques para abrir.

## Quando ele guarda e quando recomeça

| Você mudou | O que acontece |
| --- | --- |
| Um arquivo que só exporta componentes | Troca o componente e **mantém** o estado |
| Um arquivo que exporta também outras coisas | Refaz quem o importa, e o estado pode se perder |
| Um arquivo usado fora do React | **Recarrega** a página inteira |
| A ordem dos hooks ou o valor inicial | O estado daquele componente recomeça |

A receita: **um arquivo, só componentes**. Constantes e funções comuns vão para outro arquivo.

## Erros não derrubam a sessão

- **Erro de digitação no código:** aparece um aviso por cima da tela. Corrija, salve, e o aviso some sozinho. O estado continua.
- **Erro enquanto o componente desenha:** ao corrigir, o componente é montado de novo, do zero.

## Efeitos rodam outra vez

A cada salvamento, todo `useEffect` do arquivo roda de novo, **mesmo** com a lista de dependências vazia. É de propósito: senão, a sua mudança dentro do efeito não apareceria.

Por isso, escreva sempre a [limpeza do efeito](/conceitos/cleanup-do-use-effect). Sem ela, você acumula um relógio a cada salvamento.

## Quando você quer recomeçar

Ajustando uma animação que só acontece na entrada? Coloque este comentário no arquivo, e o componente nasce de novo a cada salvamento:

```tsx app/faixa.tsx
"use client";

// @refresh reset
export function Faixa() {
  return <p className="entrada">Chegou o prato do dia</p>;
}
```

Remova quando terminar.

> [!nao] Componente sem nome
>
> `export default () => <p>Oi</p>` funciona, mas o Fast Refresh não consegue reconhecê-lo entre um salvamento e outro, e o estado se perde. Dê um nome à função.

> [!atencao] Maiúsculas importam
>
> `import "./Contador"` e o arquivo `contador.tsx` podem funcionar no seu Mac ou Windows e falhar no servidor Linux. Além de quebrar o build, a diferença confunde o Fast Refresh. Use o nome **exato** do arquivo.
