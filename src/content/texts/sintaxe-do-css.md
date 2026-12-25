Uma folha de estilos é uma lista de regras. Cada regra tem duas partes.

```css
/* Comentário: o navegador ignora */
p {
  color: blue;
  font-size: 16px;
  margin-top: 10px;
}
```

- **Seletor:** `p`. Diz quais elementos recebem o estilo.
- **Bloco:** tudo entre `{` e `}`.
- **Declaração:** `color: blue;`. Uma propriedade, dois-pontos, um valor e ponto e vírgula.

Para dar o mesmo estilo a vários seletores, separe-os com vírgula: `h1, h2, h3 { color: teal; }`.

## Atalhos — várias propriedades em uma linha

```css
.caixa {
  margin: 10px;                /* os quatro lados */
  margin: 10px 20px;           /* vertical | horizontal */
  margin: 10px 20px 5px 0;     /* cima, direita, baixo, esquerda */
}
```

A ordem dos quatro valores segue o relógio, começando de cima.

> [!atencao] O atalho apaga o que você não disse
>
> `background: red` também zera a imagem de fundo definida antes, porque todo atalho redefine as propriedades que ele cobre.

## Regras com arroba

Começam com `@` e dão instruções ao navegador, em vez de estilizar um elemento.

- **`@media`:** aplica estilos conforme a tela.
- **`@font-face`:** carrega uma fonte.
- **`@keyframes`:** descreve uma animação.
- **`@layer`:** organiza a prioridade das regras.

## E quando há um erro?

O navegador **não avisa na página**. Ele descarta a declaração que não entendeu e continua.

```css-vivo
p {
  colr: red;           /* nome errado: ignorada */
  background: #fff3c4;  /* esta vale */
  padding: 8;          /* faltou a unidade: ignorada */
}
```

```html-oculto
<p>Só o fundo amarelo funcionou.</p>
```

> [!nao] Comentar com duas barras
>
> `// assim` não é comentário em CSS. A linha vira uma declaração inválida e ainda leva a próxima junto. Use `/* */`.

Para achar esses erros, abra o DevTools: a declaração ignorada aparece riscada, com um aviso. Veja [CSS no DevTools](/conceitos/css-no-devtools).
