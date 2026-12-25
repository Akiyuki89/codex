Os combinadores só olham para dentro e para a frente. O `:has()` olha **ao contrário**: escolhe o elemento de fora por causa do que há dentro.

> [!definicao]
>
> `A:has(B)` pega os elementos **A** que contêm **B**. Quem recebe o estilo é o A.

## O pai muda por causa do filho

Marque a opção: o cartão inteiro responde, sem JavaScript.

```css-vivo
.plano {
  display: block;
  padding: 12px;
  border: 2px solid #cbd5e1;
  border-radius: 10px;
}
.plano:has(input:checked) { border-color: #0f766e; background: #e6f7f2; }
```

```html-vivo
<label class="plano"><input type="radio" name="p"> Mensal</label>
<label class="plano"><input type="radio" name="p" checked> Anual</label>
```

```css-oculto
.plano + .plano { margin-top: 8px; }
```

## Outros usos

```css
/* cartão com imagem ganha duas colunas */
.cartao:has(img) { display: grid; grid-template-columns: 120px 1fr; }

/* o título que vem logo ANTES de um parágrafo */
h2:has(+ p) { margin-bottom: 4px; }

/* trava a rolagem enquanto há um modal aberto */
html:has(dialog[open]) { overflow: hidden; }

/* cartão SEM imagem */
.cartao:not(:has(img)) { padding: 24px; }
```

> [!atencao] Duas limitações
>
> Não dá para colocar um `:has()` dentro de outro, nem usar pseudo-elementos lá dentro, como `:has(::before)`.

O peso do `:has()` é o do seletor mais forte entre os parênteses, como no `:is()`.
