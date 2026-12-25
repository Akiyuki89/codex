## O que é o use?

> [!definicao]
>
> O **`use`** lê o resultado de uma Promise durante a renderização. Enquanto ela não termina, o componente **suspende**, e o `<Suspense>` acima mostra o fallback.

```tsx
import { Suspense, use } from "react";

function Comentarios({ promessa }: { promessa: Promise<Comentario[]> }) {
  const comentarios = use(promessa); // já é a lista

  return (
    <ul>
      {comentarios.map((c) => <li key={c.id}>{c.texto}</li>)}
    </ul>
  );
}

export function Pagina({ promessa }: { promessa: Promise<Comentario[]> }) {
  return (
    <Suspense fallback={<p>Carregando comentários…</p>}>
      <Comentarios promessa={promessa} />
    </Suspense>
  );
}
```

O componente só cuida do caso em que deu certo. O carregamento fica no `<Suspense>`, e o erro, em um **error boundary**.

```animacao
suspense-segura-o-lugar
```

## De onde vem a Promise?

> [!nao] Criada durante a renderização
>
> `use(fetch("/api/comentarios"))` cria uma Promise **nova** a cada tentativa. O React nunca a vê terminar, e a tela fica carregando para sempre.

A Promise precisa ser **a mesma** entre as renderizações. Três origens boas:

### Do servidor

Um Server Component inicia a busca, não espera, e passa a Promise como prop.

### Do loader da rota

O React Router pode devolver a Promise sem `await`, e a tela a lê com `use`.

### De um cache

Uma função que guarda a Promise por chave e devolve sempre a mesma.

---

```ts cache.ts
const cache = new Map<string, Promise<Comentario[]>>();

export function buscarComentarios(postId: string) {
  let promessa = cache.get(postId);
  if (!promessa) {
    promessa = buscarNaApi(postId);
    cache.set(postId, promessa);
  }
  return promessa;
}
```

Esse cache é didático: ele nunca expira nem tenta de novo. Em um projeto, o **`useSuspenseQuery`**, do TanStack Query, entrega o mesmo resultado sem essas falhas.

## Regras do use

- **Pode** ficar dentro de `if` e de laços, ao contrário dos hooks.
- **Não pode** ficar dentro de `try/catch`. Para tratar o erro, use um error boundary.
- **Só funciona** em componentes e em hooks.

## Onde colocar o Suspense?

Um `<Suspense>` por parte da tela que pode chegar sozinha. Com um só em volta de tudo, o pedaço mais lento segura a página inteira. Com um em cada linha, a tela pisca sem parar.
