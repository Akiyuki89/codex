> [!definicao]
>
> Uma ***container query*** pergunta “quanto espaço **eu** recebi?”. A *media query* pergunta “qual é o tamanho da **tela**?”. A mesma peça pode estar larga no meio da página e estreita na barra lateral, na mesma tela.

> [!analogia] O gato e a caixa
>
> O gato não quer saber o tamanho da casa. Ele olha **a caixa**. Em caixa pequena, vira uma bola. Em caixa grande, se estica. Ponha a caixa em qualquer cômodo, e ele se ajeita do mesmo jeito. O nosso vaso é um gato.

```animacao
gato-e-a-caixa-css
```

## Quem arruma

Três peças cuidam só de posição:

```css estilos/leiaute/pilha.css
/* Um embaixo do outro, com o mesmo respiro. */
.pilha {
  display: flex;
  flex-direction: column;
  gap: var(--pilha-vao, var(--espaco));
}

/* Um ao lado do outro, e quebra a linha quando não cabe. */
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: calc(var(--espaco) / 2);

  & > .fila-empurra { margin-inline-start: auto; }
}
```

```css estilos/leiaute/grade.css
/* Quantas colunas couberem, cada uma com pelo menos --grade-minimo. */
.grade {
  display: grid;
  padding: 0;
  list-style: none;
  gap: var(--espaco);
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--grade-minimo, 16rem)), 1fr));

  /* Cada item mede o espaço que recebeu. Quem responde é o que está dentro dele. */
  & > * { container: item / inline-size; }
}

/* Para listas longas: o que está longe da vista não é desenhado.
   Fica no conteúdo, e não no item: medimos os dois, e assim trocar o tema custa bem menos. */
.grade-longa > * > * {
  content-visibility: auto;
  contain-intrinsic-block-size: auto 13rem;
}
```

```css estilos/leiaute/pagina.css
.pagina {
  max-inline-size: 76rem;
  margin-inline: auto;
  padding: clamp(1rem, 4vw, 2.5rem);
}
```

- **`gap` em vez de margem.** O espaço pertence a quem arruma, e não à peça. Um cartão com margem própria leva um espaço que ninguém pediu para onde for.
- **`repeat(auto-fill, minmax(…))`** resolve celular, tablet e computador numa linha: quantas colunas de pelo menos 16rem couberem.
- **`min(100%, 16rem)`** evita que uma coluna de 16rem vaze numa tela de 15.
- **`--grade-minimo`** é o botão de regulagem que a página pode girar, sem tocar neste arquivo.
- **`inline-size` e `margin-inline`** falam em começo e fim da linha, e não em esquerda e direita. Em árabe, o desenho se inverte sozinho.

## Quem responde

```css estilos/componentes/vaso.css
.vaso {
  display: grid;
  gap: 0.75rem;
  block-size: 100%;
  padding: var(--espaco);
  border: var(--traco) solid var(--borda);
  border-radius: var(--raio);
  background: var(--superficie);

  &[data-estado='seco'] {
    --etiqueta-cor: var(--alerta);
    --medidor-cor: var(--alerta);
    --botao-cor: var(--alerta);
  }
}

.vaso-nome { font-size: 1.125rem; }
.vaso-lugar { color: var(--texto-suave); }

/* A pergunta é "quanto espaço eu tenho?", e não "qual é a tela?". */
@container item (inline-size > 26rem) {
  .vaso {
    grid-template-columns: 1fr auto;
    align-items: center;

    & > .medidor { grid-column: 1 / -1; order: 1; }
  }
}
```

Com mais de 26rem, o texto e o botão ficam lado a lado, e o medidor desce para a linha de baixo. Com menos, tudo empilha.

O bloco `[data-estado='seco']` também merece atenção. Ele não pinta nada: **troca decisões** para o que está dentro. A etiqueta, o medidor e o botão ficam vermelhos sem que o vaso conheça como eles são feitos.

## O erro que cometemos

Na primeira versão, `container` estava no próprio `.vaso`, e a regra `@container` também tentava mudar o `.vaso`. **Nada acontecia**, e nada avisava.

O motivo faz sentido: se o elemento mudasse de tamanho por causa da resposta, a pergunta mudaria, e a resposta também, para sempre. Então o CSS proíbe. Quem é medido e quem muda têm de ser elementos diferentes. No projeto, o `<li>` é a caixa, e o `.vaso` é o gato.

Um teste achou o problema, porque ele muda **só a grade**, na mesma tela, e confere a forma do vaso:

```js testes/desenho.test.js
test('o mesmo vaso muda de forma pelo espaço que recebe, na mesma tela', () =>
  comPagina({}, async (pagina) => {
    const colunas = (largura) => pagina.evaluate((l) => {
      document.querySelector('.grade').style.setProperty('--grade-minimo', l)
      return getComputedStyle(document.querySelector('.vaso')).gridTemplateColumns.split(' ').length
    }, largura)
    assert.equal(await colunas('16rem'), 1)
    assert.equal(await colunas('28rem'), 2)
  }))
```

> [!nao] Um `@media` para cada peça
>
> O cartão que fica bonito em 900 pixels de **tela** quebra no dia em que alguém o puser numa coluna estreita. Deixe a *media query* para o que é mesmo da tela ou da pessoa: impressão, contraste, movimento.

> [!atencao] Cada caixa medida tem um custo
>
> Transformar três mil itens em contêineres aumentou o tempo de abertura em cerca de 300 ms na nossa medição, com o processador lento. Numa página comum, com dezenas de peças, isso some. Marque como contêiner o que precisa responder, e não tudo.
