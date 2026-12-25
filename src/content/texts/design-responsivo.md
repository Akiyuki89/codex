> [!definicao]
>
> **Design responsivo** é fazer uma única página que se ajusta ao espaço que tiver, em vez de uma versão para cada aparelho.

## Antes de tudo — a tag viewport

Sem esta linha no `<head>`, o celular finge ter uns 980 px de largura e encolhe a página inteira.

```html
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

> [!nao] Impedir o zoom
>
> `user-scalable=no` e `maximum-scale=1` impedem quem enxerga pouco de ampliar a página.

## Uma página que se adapta

```css-vivo
.pagina { display: grid; gap: 10px; }            /* celular: uma coluna */

@media (width >= 500px) {
  .pagina { grid-template-columns: 160px 1fr; }  /* há espaço: duas */
  .topo   { grid-column: 1 / -1; }
}
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo redimensionar
<div class="pagina">
  <header class="item topo">Topo</header>
  <nav class="item">Menu</nav>
  <main class="item">Conteúdo principal</main>
</div>
```

## As ferramentas, da mais simples à mais específica

1. **Medidas flexíveis:** `max-width`, `%`, `fr` e `rem`. Resolvem boa parte sozinhas.
2. **Layouts que se ajustam:** `flex-wrap` e [`auto-fit`](/conceitos/grid-que-se-adapta).
3. **Valores fluidos:** [`clamp()`](/conceitos/tipografia-fluida) para textos e espaços.
4. **[Media queries](/conceitos/media-queries):** para mudar o desenho conforme a janela.
5. **[Container queries](/conceitos/container-queries):** para um componente que vive em lugares de tamanhos diferentes.

## Mobile first

Escreva primeiro o estilo do celular, fora de qualquer media query. Depois, **acrescente** com `width >=`.

- O celular é o caso mais simples: uma coluna, que já é o fluxo normal.
- Você só soma regras, em vez de desfazer as do computador.

> [!sim] Onde colocar o ponto de mudança
>
> Alargue a janela devagar. Quando o layout ficar estranho, ali é o ponto. Não siga modelos de aparelho: eles mudam todo ano.

## O que conferir

- Em 320 px de largura, não há rolagem lateral
- Botões e links têm espaço para o dedo
- Tudo que aparece no `:hover` também funciona no toque
- Com zoom de 200%, nada some
