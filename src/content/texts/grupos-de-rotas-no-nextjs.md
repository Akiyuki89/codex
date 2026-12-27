> [!definicao]
>
> **Grupo de rotas** é uma pasta com nome entre **parênteses**, como `(loja)`. Ela organiza, mas **não aparece** no endereço. **Pasta privada** começa com **sublinhado**, como `_partes`, e fica **fora** das rotas.

> [!analogia] As divisórias da mochila
>
> Você separa os livros dos lanches com uma divisória. Na hora de pegar a maçã, ninguém pergunta “divisória dois, maçã”: é só a maçã. O grupo é a divisória. Já a pasta privada é o **bolso interno**, com zíper: o que está ali não se mostra.

```animacao
divisorias-da-mochila-nextjs
```

## Dois visuais no mesmo site

A área pública tem menu grande e rodapé. O painel tem barra lateral. Com grupos, cada parte ganha o seu layout:

```arvore
app/
├── layout.tsx  # html e body, vale para todos
├── (publico)/
│   ├── layout.tsx  # menu e rodapé
│   ├── page.tsx  # /
│   └── cardapio/
│       └── page.tsx  # /cardapio
└── (gerencia)/
    ├── layout.tsx  # barra lateral
    └── pedidos/
        └── page.tsx  # /pedidos
```

```tsx app/(gerencia)/layout.tsx
export default function GerenciaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <aside>Pedidos · Estoque · Equipe</aside>
      <main>{children}</main>
    </div>
  );
}
```

```tsx app/(gerencia)/pedidos/page.tsx
export default function Page() {
  return <h1>Pedidos de hoje</h1>;
}
```

O endereço é `/pedidos`, sem `gerencia` no meio. Mover uma página de um grupo para outro não quebra nenhum link.

## Um layout só para algumas páginas

Suponha que `/conta` e `/carrinho` dividem uma moldura, e `/finalizar` não. As três estão no mesmo nível:

```arvore
app/
├── (com-menu)/
│   ├── layout.tsx
│   ├── conta/
│   │   └── page.tsx
│   └── carrinho/
│       └── page.tsx
└── finalizar/
    └── page.tsx  # fica fora da moldura
```

## O bolso interno

Um arquivo solto em `app/` já não vira rota. A pasta privada deixa isso **evidente** e protege de um engano futuro:

```arvore
app/
└── cardapio/
    ├── page.tsx
    ├── _partes/
    │   ├── cartao-de-prato.tsx
    │   └── page.tsx  # nem assim vira rota
    └── _dados/
        └── consultas.ts
```

Tudo dentro de `_partes` é invisível para o roteador, até um `page.tsx`.

## Quando usar

| Você quer | Use |
| --- | --- |
| Separar o código por equipe ou assunto | Grupo |
| Layouts diferentes no mesmo nível | Grupo |
| Guardar peças ao lado da página | Pasta privada |
| Que o nome apareça no endereço | Pasta comum |

> [!nao] Endereço repetido
>
> `(publico)/sobre/page.tsx` e `(gerencia)/sobre/page.tsx` geram os dois `/sobre`. O build para e mostra os dois caminhos:

```text
Error: You cannot have two parallel pages that resolve to the same path.
Please check /(gerencia)/sobre and /(publico).
```

## Dois layouts raiz

Se você apagar o `app/layout.tsx` e colocar um layout com `<html>` e `<body>` **em cada grupo**, terá dois sites dentro de um projeto. Serve para casos em que nem as fontes são as mesmas.

> [!atencao] Atravessar a fronteira recarrega
>
> Ir de um layout raiz para **outro** faz o navegador carregar a página inteira, porque o `<html>` mudou. O estado se perde e a navegação não é suave. Só use dois layouts raiz se as partes forem mesmo separadas.
