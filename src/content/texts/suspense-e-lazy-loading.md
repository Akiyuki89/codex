## Os dois se completam

### Suspense

Mostra algo no lugar enquanto uma parte da tela ainda não está pronta.

### Lazy loading

Carrega o código de um componente só quando ele é necessário.

---

Sem isso, quem abre a página inicial baixa também o editor, os gráficos e o painel que talvez nunca abra.

## Carregar um componente sob demanda

```tsx
import { lazy, Suspense, useState } from "react";

const Editor = lazy(() => import("./Editor")); // fora do componente

export function Artigo() {
  const [editando, setEditando] = useState(false);

  return (
    <>
      <button onClick={() => setEditando(true)}>Editar</button>

      {editando && (
        <Suspense fallback={<p>Abrindo o editor…</p>}>
          <Editor />
        </Suspense>
      )}
    </>
  );
}
```

O `import()` avisa o Vite para separar esse arquivo. Ele só é baixado no primeiro clique. O componente precisa ser o **`export default`** do arquivo.

> [!nao] lazy dentro de um componente
>
> Criado ali, ele é outro a cada renderização, e o estado de dentro se perde. Deixe no topo do arquivo.

## O que faz o Suspense esperar

- um componente criado com `lazy`;
- uma Promise lida com `use`;
- uma biblioteca compatível, como o `useSuspenseQuery`;
- uma folha de estilo com `precedence`.

> [!atencao] Ele não enxerga o useEffect
>
> Um `fetch` dentro de um efeito **não** ativa o Suspense. Nesse caso, o carregamento continua por sua conta.

## Onde pôr as fronteiras

```tsx
<Suspense fallback={<EsqueletoDaPagina />}>
  <Cabecalho />

  <Suspense fallback={<EsqueletoDosComentarios />}>
    <Comentarios />
  </Suspense>
</Suspense>
```

O cabeçalho aparece sem esperar os comentários. Use um fallback com **o mesmo tamanho** do conteúdo, para a página não pular.

## Não voltar ao carregando

Ao trocar para algo que suspende, o fallback substituiria o que já estava na tela. Dentro de uma transição, o React mantém o antigo até o novo ficar pronto:

```tsx
startTransition(() => setAba("comentarios"));
```

## Por onde começar

> [!sim] Rotas primeiro
>
> Separar por página traz o maior ganho com o menor trabalho. Depois, janelas e editores pesados.

> [!nao] Tudo separado
>
> Cada arquivo é um pedido a mais. Separar um botão custa mais do que economiza. E nunca adie o que aparece no topo da página.

Se o arquivo não carregar, por exemplo sem internet, o erro vai para o **error boundary**. Coloque um em volta e ofereça tentar de novo.
