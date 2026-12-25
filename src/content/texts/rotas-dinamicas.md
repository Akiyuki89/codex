## O que são?

> [!definicao]
>
> Uma **rota dinâmica** tem um pedaço variável no endereço. Uma só rota atende a todos os itens: `/posts/1`, `/posts/2` e assim por diante.

O pedaço variável começa com dois-pontos:

```tsx
<Routes>
  <Route path="/posts" element={<ListaDePosts />} />
  <Route path="/posts/:postId" element={<Post />} />
</Routes>
```

## Lendo o parâmetro

```tsx
import { useParams } from "react-router";

export function Post() {
  const { postId } = useParams();

  return <h1>Post {postId}</h1>;
}
```

O nome em `useParams` é o mesmo que você escreveu depois dos dois-pontos.

## Os links da lista

```tsx
import { Link } from "react-router";

export function ListaDePosts({ posts }: { posts: { id: number; titulo: string }[] }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link to={`/posts/${post.id}`}>{post.titulo}</Link>
        </li>
      ))}
    </ul>
  );
}
```

> [!atencao] O parâmetro é sempre texto
>
> Em `/posts/42`, o `postId` é `"42"`, e não o número 42. Quem visita também pode digitar qualquer coisa ali. Converta e valide antes de usar.

```tsx
const { postId } = useParams();
const id = Number(postId);

if (!Number.isInteger(id) || id <= 0) {
  return <p>Post inválido.</p>;
}
```

## Trocar de item não remonta a tela

De `/posts/1` para `/posts/2`, o componente é o mesmo. O React **mantém o estado** e só muda o parâmetro. Duas consequências:

- Um efeito que busca o post precisa do `postId` nas dependências.
- Um rascunho de comentário do post 1 aparece no post 2. Para recomeçar, use `key`:

```tsx
function PaginaDoPost() {
  const { postId } = useParams();
  return <Post key={postId} />;
}
```

## Outros formatos

| Rota | Combina com |
| --- | --- |
| `/:idioma/posts/:postId` | `/pt/posts/42`: vários parâmetros |
| `/posts/:postId?` | `/posts` e `/posts/42`: parâmetro opcional |
| `/arquivos/*` | Tudo o que vier depois, lido em `params["*"]` |

> [!nao] Buscar o item não autoriza ninguém
>
> Trocar o número no endereço é a primeira coisa que um curioso faz. A **API** precisa conferir se aquela pessoa pode ver aquele registro.
