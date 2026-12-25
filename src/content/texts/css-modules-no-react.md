## O que são?

> [!definicao]
>
> Um **CSS Module** é um arquivo CSS em que os nomes de classe valem só para quem o importa. No build, cada nome vira um nome único.

## Exemplo básico

```css Botao.module.css
.botao {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.principal {
  composes: botao;
  background: #0b7a5b;
  color: white;
}
```

```tsx Botao.tsx
import estilos from "./Botao.module.css";

export function Botao({ children }: { children: React.ReactNode }) {
  return <button className={estilos.principal}>{children}</button>;
}
```

```html No navegador
<button class="_botao_1x9fk_1 _principal_1x9fk_8">Salvar</button>
```

O `estilos` é um objeto: a chave é o nome que você escreveu, e o valor é o nome gerado.

**Não há o que instalar.** Vite e Next.js reconhecem qualquer arquivo terminado em `.module.css`.

## Vantagens e desvantagens

> [!sim] Vantagens
>
> - Dois componentes podem ter uma classe `.titulo` sem conflito.
> - É CSS de verdade, sem nada rodando no navegador.
> - Apagar o componente leva o estilo junto.

> [!nao] Desvantagens
>
> - Mais um arquivo por componente.
> - Estilo que depende de props exige trocar classes ou usar variáveis.
> - Um nome errado vira `undefined`, e o estilo some sem erro.

## Juntar classes

```tsx
const classes = [estilos.botao, ativo && estilos.ativo].filter(Boolean).join(" ");
```

Se isso se repetir muito, a biblioteca `clsx` faz o mesmo: `clsx(estilos.botao, ativo && estilos.ativo)`.

## Composição

O `composes` reaproveita outra classe, do mesmo arquivo ou de outro:

```css
.perigo {
  composes: botao from "./Botao.module.css";
  background: #b3261e;
}
```

## Variáveis

Deixe os valores que se repetem em um arquivo **global** e use-os nos módulos:

```css tokens.css
:root {
  --cor-principal: #0b7a5b;
  --espaco: 16px;
}
```

```css Cartao.module.css
.cartao {
  padding: var(--espaco);
  border: 1px solid var(--cor-principal);
}
```

> [!atencao] O :root não fica local
>
> Variáveis e seletores de elemento, como `:root` e `h1`, valem para a página toda, mesmo dentro de um módulo. O Next.js até recusa um seletor sem nenhuma classe.

## Local e global

Para alcançar uma classe que vem de fora, como a de uma biblioteca, use `:global`:

```css
.editor :global(.ProseMirror) {
  min-height: 200px;
}
```

## Aninhamento e estados

O CSS já permite aninhar sem nenhuma ferramenta:

```css
.link {
  color: var(--cor-principal);

  &:hover { text-decoration: underline; }
  &:focus-visible { outline: 2px solid currentColor; }
  &::after { content: " →"; }
}
```

**Mixins** e **placeholders** são do Sass, e não dos CSS Modules. Para usá-los, instale o `sass` e troque a extensão para `.module.scss`.

## Organização

```arvore
components/
└── Botao/
    ├── Botao.tsx
    ├── Botao.module.css
    └── Botao.test.tsx
```

Nomeie as classes pelo **papel** (`titulo`, `aviso`), e não pela aparência (`textoVermelho`). O nome continua certo quando a cor muda. Prefira também camelCase: `estilos.itemAtivo` é mais simples do que `estilos["item-ativo"]`.
