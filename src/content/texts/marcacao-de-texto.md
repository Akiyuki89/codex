> [!definicao]
>
> São elementos que marcam **um trecho dentro da frase** e dizem por que ele é diferente: foi grifado, removido, incluído, é uma observação ou faz parte de uma fórmula.

## mark e small

```html-vivo
<p>Resultado da busca: receita de <mark>pão</mark> de queijo.</p>
<p>Frete grátis. <small>Válido para compras acima de R$ 100.</small></p>
```

- **`<mark>`:** o marca-texto. Destaca o que é relevante **agora**, como o termo buscado.
- **`<small>`:** a letra miúda. Serve para avisos legais, direitos autorais e observações, não para diminuir a fonte.

## del e ins — o que mudou no documento

```html-vivo
<p>
  A reunião será na
  <del datetime="2026-12-01">terça</del>
  <ins datetime="2026-12-01">quinta</ins>.
</p>
```

O `datetime` é opcional e registra quando a mudança foi feita. Funciona bem em contratos e históricos de revisão.

Para algo que **deixou de valer**, mas não é uma edição do texto, use `<s>`:

```html-vivo
<p>De <s>R$ 50</s> por <strong>R$ 35</strong>.</p>
```

> [!atencao] Riscado é só visual
>
> A maioria dos leitores de tela não anuncia o risco. Escreva palavras como “de” e “por”, e não dependa apenas do traço.

## sup e sub

```html-vivo
<p>x<sup>2</sup> + y<sup>2</sup> = z<sup>2</sup></p>
<p>H<sub>2</sub>O e CO<sub>2</sub></p>
<p>O 25<sup>o</sup> andar tem vista para o mar.<sup><a href="#nota">1</a></sup></p>
```

- **`<sup>`:** sobe o texto. Expoentes, ordinais e chamadas de nota de rodapé.
- **`<sub>`:** desce o texto. Fórmulas químicas e índices, como em x₁.

Para fórmulas de verdade, com frações e raízes, existe o **MathML**, que os navegadores atuais mostram sem biblioteca.

```html-vivo
<math display="block">
  <mi>x</mi><mo>=</mo>
  <mfrac>
    <mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><mi mathvariant="normal">Δ</mi></msqrt></mrow>
    <mrow><mn>2</mn><mi>a</mi></mrow>
  </mfrac>
</math>
```
