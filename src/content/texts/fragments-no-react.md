> [!definicao]
>
> Um **fragment** agrupa vários elementos **sem criar uma tag** no HTML. No código, ele existe. Na página, não.

> [!analogia] O elástico do feirante
>
> Para levar cinco cenouras de uma vez, o feirante passa um elástico em volta. Em casa, você tira o elástico e guarda só as cenouras. O fragment é esse elástico: serve para o transporte e some na entrega.

```animacao
elastico-react
```

## O problema que ele resolve

Uma função devolve **um** valor. Dois elementos lado a lado são dois:

```tsx Não compila
function Nome() {
  return (
    <dt>Café</dt>
    <dd>Bebida quente</dd>
  );
}
```

A primeira ideia é embrulhar em uma `<div>`. Funciona, só que deixa uma `<div>` de verdade na página. Dentro de uma tabela, de uma lista ou de um layout com `grid`, ela atrapalha.

Com o fragment, nada sobra:

```tsx Item.tsx
export function Item() {
  return (
    <>
      <dt>Café</dt>
      <dd>Bebida quente</dd>
    </>
  );
}

export function Cardapio() {
  return (
    <dl>
      <Item />
    </dl>
  );
}
```

O HTML que chega à página:

```html
<dl><dt>Café</dt><dd>Bebida quente</dd></dl>
```

## As duas formas

| Forma | Quando |
| --- | --- |
| `<>…</>` | Quase sempre |
| `<Fragment>…</Fragment>` | Quando precisa de `key` ou de `ref` |

A forma curta **não aceita nada** dentro da tag. Em uma lista com dois elementos por item, você precisa da longa:

```tsx Glossario.tsx
import { Fragment } from "react";

type Termo = { id: string; nome: string; texto: string };

export function Glossario({ termos }: { termos: Termo[] }) {
  return (
    <dl>
      {termos.map((termo) => (
        <Fragment key={termo.id}>
          <dt>{termo.nome}</dt>
          <dd>{termo.texto}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
```

Sem a `key`, o React avisa no console. Entenda o motivo em [listas e chaves](/conceitos/listas-e-chaves).

## Também serve dentro de uma condição

Uma condição também escolhe **um** valor:

```tsx Aviso.tsx
export function Aviso({ erro }: { erro: string | null }) {
  return (
    <div>
      {erro && (
        <>
          <strong>Algo deu errado.</strong>
          <p>{erro}</p>
        </>
      )}
    </div>
  );
}
```

## Quando usar

> [!sim] Fragment
>
> Você só precisa agrupar. Não há estilo, nem evento, nem sentido próprio naquele grupo.

> [!nao] Fragment no lugar de uma tag com sentido
>
> Se o grupo é um menu, use `<nav>`. Se é uma seção, `<section>`. O leitor de tela aproveita essas tags, e o fragment não diz nada a ele.

> [!atencao] O elástico não tem onde pendurar
>
> O fragment não existe no HTML, então não recebe `className` nem `onClick`. Se você precisa de um dos dois, precisa de uma tag. A `ref` é a exceção: desde o React 19.3, a [forma longa a aceita](/conceitos/fragment-refs).
