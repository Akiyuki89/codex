> [!definicao]
>
> **Composição** é montar um componente encaixando outros dentro dele. A peça principal é a prop **`children`**: ela traz tudo o que foi escrito **entre a abertura e o fechamento** da tag.

> [!analogia] O porta-retrato
>
> A moldura sabe ter borda, vidro e um gancho para pendurar. Ela não sabe se a foto é de um cachorro ou da formatura. Quem compra coloca a foto que quiser, e a fábrica nunca precisa mudar a moldura.

```animacao
porta-retrato-react
```

## A moldura e a foto

```tsx Cartao.tsx
import type { ReactNode } from "react";

export function Cartao({ children }: { children: ReactNode }) {
  return <section className="cartao">{children}</section>;
}
```

```tsx Pagina.tsx
import { Cartao } from "./Cartao";

export function Pagina() {
  return (
    <>
      <Cartao>
        <h2>Pedido 42</h2>
        <p>Saiu para entrega.</p>
      </Cartao>

      <Cartao>
        <img src="/cafe.jpg" alt="Xícara de café" />
      </Cartao>
    </>
  );
}
```

O `Cartao` é um só. O conteúdo de cada um é livre: texto, imagem, outro componente.

O tipo **`ReactNode`** quer dizer “qualquer coisa que o React sabe mostrar”: um elemento, um texto, um número, uma lista ou nada.

## Mais de um espaço para preencher

Uma janela costuma ter título, corpo e botões. São três espaços, e `children` é um só. A saída é usar outras props, porque **JSX é um valor**, como um texto ou um número:

```tsx Janela.tsx
import type { ReactNode } from "react";

type JanelaProps = {
  titulo: ReactNode;
  rodape?: ReactNode;
  children: ReactNode;
};

export function Janela({ titulo, rodape, children }: JanelaProps) {
  return (
    <section>
      <header>{titulo}</header>
      <div>{children}</div>
      {rodape && <footer>{rodape}</footer>}
    </section>
  );
}

export const exemplo = (
  <Janela titulo={<h2>Apagar foto?</h2>} rodape={<button>Apagar</button>}>
    <p>Ela não poderá ser recuperada.</p>
  </Janela>
);
```

Outras bibliotecas chamam esses espaços de *slots*. No React, são só props.

## Encurtar o caminho de um dado

O `Topo` e o `Menu` abaixo não usam o `nome`. Eles só o carregam até o `Avatar`:

```tsx Carregando peso
function App({ nome }: { nome: string }) {
  return <Topo nome={nome} />;
}
function Topo({ nome }: { nome: string }) {
  return <Menu nome={nome} />;
}
function Menu({ nome }: { nome: string }) {
  return <Avatar nome={nome} />;
}
function Avatar({ nome }: { nome: string }) {
  return <strong>{nome}</strong>;
}
```

Com composição, quem tem o dado monta o `Avatar`, e os do meio só deixam o espaço:

```tsx Mãos livres
import type { ReactNode } from "react";

function App({ nome }: { nome: string }) {
  return (
    <Topo>
      <Menu>
        <Avatar nome={nome} />
      </Menu>
    </Topo>
  );
}
function Topo({ children }: { children: ReactNode }) {
  return <header>{children}</header>;
}
function Menu({ children }: { children: ReactNode }) {
  return <nav>{children}</nav>;
}
function Avatar({ nome }: { nome: string }) {
  return <strong>{nome}</strong>;
}
```

Muitas vezes isso dispensa o [contexto](/conceitos/introducao-ao-contexto).

## Quando usar

> [!sim] Composição
>
> Molduras: cartão, janela, layout de página, lista com cabeçalho. Tudo o que **envolve** algo que muda de um lugar para outro.

> [!nao] Uma prop para cada detalhe
>
> `<Cartao titulo="…" corTitulo="…" comImagem imagemRedonda />`. A cada pedido novo, mais uma prop. Deixe um espaço, e quem usa decide.

> [!atencao] A moldura muda, a foto fica quieta
>
> Quando um estado muda **dentro** da moldura, o `children` não renderiza de novo: ele foi criado por quem está acima, e chega igual. É uma otimização que vem de graça, explicada em [evitar renderizações desnecessárias](/conceitos/evitar-renderizacoes-desnecessarias).
