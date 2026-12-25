A media query pergunta: “qual é o tamanho da **janela**?”. Mas o mesmo cartão pode estar em uma coluna estreita e em uma área larga, **na mesma janela**.

> [!definicao]
>
> A **container query** pergunta o tamanho do **elemento em volta**. O componente se ajusta a qualquer lugar em que for colocado.

```animacao
media-query-ou-container-query
```

```css-vivo
.lugar { container-type: inline-size; }    /* 1. quem pode ser consultado */

.cartao { display: grid; gap: 10px; }

@container (width >= 300px) {              /* 2. a pergunta */
  .cartao { grid-template-columns: 100px 1fr; align-items: center; }
}
```

```html-oculto
<style>.tela{display:grid;grid-template-columns:1fr 2fr;gap:12px}.cartao{border:1px solid #cbd5e1;border-radius:10px;padding:10px}.cartao img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}</style>
<div class="tela"><div class="lugar"><div class="cartao"><img src="/exemplos/paisagem.svg" alt=""><b>Trilha da serra</b></div></div><div class="lugar"><div class="cartao"><img src="/exemplos/paisagem.svg" alt=""><b>Trilha da serra</b></div></div></div>
```

É o mesmo cartão, com o mesmo CSS, nos dois lugares. No celular, os dois lugares são estreitos, e os dois cartões ficam empilhados.

> [!atencao] O contêiner não consulta a si mesmo
>
> O `@container` procura um **ancestral**. Por isso o exemplo tem um elemento `.lugar` em volta do cartão.

## Unidades do contêiner

`cqi` é 1% da largura do contêiner. Combine com `clamp()`: `font-size: clamp(1rem, 5cqi, 2rem)`.

## Dar nome

Com contêineres aninhados, o nome diz qual consultar.

```css
.barra { container: barra / inline-size; }

@container barra (width < 250px) {
  .rotulo { display: none; }
}
```

## Consultas de estilo

Perguntam o valor de uma **variável** do ancestral. Não precisam de `container-type`.

```css-vivo
@container style(--tom: perigo) {
  .aviso { background: #fecaca; color: #7f1d1d; }
}
```

```html-vivo
<div><p class="aviso">Tudo certo.</p></div>
<div style="--tom: perigo"><p class="aviso">Algo deu errado.</p></div>
```

```css-oculto
:where(.aviso) { background: #bbf7d0; padding: 10px 14px; border-radius: 8px; margin: 0 0 8px; }
```

## Pode usar?

- **De tamanho:** todos os navegadores principais desde fevereiro de 2023.
- **De estilo:** todos desde maio de 2026. Em versões antigas, o bloco é ignorado.
