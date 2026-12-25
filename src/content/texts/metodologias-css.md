Em um projeto pequeno, qualquer nome serve. Com dez pessoas, surgem classes repetidas, regras que ninguém ousa apagar e conflitos de peso. Uma metodologia é um **acordo**.

## BEM — nomes que explicam

- **Bloco:** o componente. `menu`
- **Elemento:** uma parte dele, com dois sublinhados. `menu__link`
- **Modificador:** uma variação, com dois hífens. `menu__link--ativo`

```css-vivo
.menu              { display: flex; gap: 8px; }
.menu__link        { padding: 8px 12px; border-radius: 8px; color: #0f766e; }
.menu__link--ativo { background: #0f766e; color: white; }
```

```html-vivo
<nav class="menu">
  <a class="menu__link menu__link--ativo" href="#">Início</a>
  <a class="menu__link" href="#">Cursos</a>
</nav>
```

Cada seletor é **uma classe só**. O peso é sempre igual, e uma busca pelo nome acha tudo.

> [!nao] Copiar a árvore no nome
>
> `menu__lista__item__link` não é BEM. O elemento pertence ao bloco: `menu__link`, mesmo que esteja três níveis abaixo.

## ITCSS — do geral ao específico

Organiza os **arquivos** em uma ordem em que o peso só aumenta:

```fluxo
Configurações: variáveis
Ferramentas: funções e mixins
Genérico: reset
Elementos: h1, a, p
Objetos: layouts reutilizáveis
Componentes: botão, cartão
Utilitários: as exceções
```

Hoje, o [`@layer`](/conceitos/camadas-da-cascata) garante essa ordem pelo próprio CSS.

## Atomic CSS — uma classe, uma função

```css-vivo
.p-2       { padding: 0.5rem; }
.bg-verde  { background: #0f766e; }
.texto-claro { color: white; }
.negrito   { font-weight: 700; }
```

```html-vivo
<span class="p-2 bg-verde texto-claro negrito">Comprar</span>
```

O CSS para de crescer, porque as classes se repetem. Em troca, o HTML fica mais cheio. É a ideia por trás do Tailwind: veja [Classes utilitárias](/conceitos/classes-utilitarias).

## Qual escolher?

| Situação | Boa escolha |
| --- | --- |
| Site com HTML e CSS separados | BEM, com `@layer` para a ordem |
| React, Vue ou parecido | CSS Modules ou Tailwind |
| Código grande e antigo | ITCSS, para organizar aos poucos |

> [!sim] A regra vale mais que a escolha
>
> Um projeto que segue uma metodologia simples do começo ao fim é melhor que um com três pela metade.
