## O que é?

> [!definicao]
>
> **Propagação** é o caminho que o evento percorre. Depois de tratado no elemento clicado, ele **sobe** pelos elementos de fora. O nome disso é **bubbling**, de borbulhar.

```animacao
evento-sobe-pela-arvore
```

```tsx
export function App() {
  return (
    <div onClick={() => console.log("Clicou na div")}>
      <Filho />
    </div>
  );
}

function Filho() {
  return (
    <button onClick={() => console.log("Clicou no botão")}>
      Clique em mim
    </button>
  );
}
```

Um clique no botão mostra as duas mensagens, nesta ordem:

```text
Clicou no botão
Clicou na div
```

O evento passa pelos **elementos**, e não pelos componentes. A `div` recebe o clique porque está em volta do botão na tela. O `Filho` não precisou repassar nada.

## Interromper com stopPropagation

Caso clássico: um cartão inteiro é clicável, e dentro dele há um botão de excluir.

```tsx
function Cartao({ aoAbrir, aoExcluir }: CartaoProps) {
  return (
    <article onClick={aoAbrir}>
      <h2>Relatório</h2>
      <button
        onClick={(evento) => {
          evento.stopPropagation(); // não abre o cartão
          aoExcluir();
        }}
      >
        Excluir
      </button>
    </article>
  );
}
```

> [!atencao] Use com moderação
>
> Interromper a propagação também cala quem dependia do evento, como um menu que fecha ao clicar fora ou uma ferramenta de métricas. Muitas vezes, basta reorganizar os elementos para um não ficar dentro do outro.

## A descida — fase de captura

Antes de subir, o evento **desce** da raiz até o elemento. Para agir nessa hora, use o sufixo `Capture`:

```tsx
<div onClickCapture={() => console.log("1. div, na descida")}>
  <button onClick={() => console.log("2. botão")}>Clique</button>
</div>
```

É raro precisar disso no dia a dia.

## Dois métodos que se confundem

| Método | O que faz | O que não faz |
| --- | --- | --- |
| `stopPropagation()` | O evento para de subir | Não cancela a ação do navegador |
| `preventDefault()` | Cancela a ação do navegador | Não impede o evento de subir |

> [!atencao] Portais seguem a árvore do React
>
> Um modal criado com `createPortal` fica em outro lugar do HTML, mas os eventos dele sobem para o **componente** que o criou. Um clique no modal pode acionar o `onClick` de um cartão que está atrás.
