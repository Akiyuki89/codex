> [!definicao]
>
> Uma **pseudo-classe** escolhe o elemento por uma **condição**: um estado, como estar com o mouse em cima, ou uma posição, como ser o primeiro da lista.

Ela é escrita com **um** dois-pontos.

## De interação

- **`:hover`:** o mouse está em cima.
- **`:active`:** está sendo pressionado.
- **`:focus`:** está com o foco, por clique ou teclado.
- **`:focus-visible`:** está com o foco e o navegador acha que ele deve aparecer.

Passe o mouse, clique e use a tecla Tab:

```css-vivo
button:hover         { background: #115e59; }
button:active        { scale: 0.96; }
button:focus-visible { outline: 3px solid #7c3aed; outline-offset: 3px; }
```

```css-oculto
:where(.cartao) { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; background: #fff; }
:where(.cartao) :where(h3, p) { margin: 0 0 6px; }
:where(button) { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; cursor: pointer; }
```

```html-oculto
<div style="padding:8px"><button>Salvar</button> <button>Enviar</button></div>
```

> [!nao] Apagar o contorno do foco
>
> `outline: none` sem nada no lugar deixa quem usa teclado sem saber onde está. Troque o contorno, mas não o remova.

## De posição

```css-vivo
li:first-child    { font-weight: bold; }
li:nth-child(odd) { background: #e6f7f2; }
li:nth-child(3n)  { color: #7c3aed; }     /* 3º, 6º, 9º… */
li:last-child     { text-decoration: underline; }
```

```html-oculto
<ol><li>Um</li><li>Dois</li><li>Três</li><li>Quatro</li><li>Cinco</li><li>Seis</li></ol>
```

O `n` conta 0, 1, 2, 3… Então `3n` dá 3, 6, 9, e `2n + 1` dá 1, 3, 5, o mesmo que `odd`.

> [!atencao] O nth-child conta todos os irmãos
>
> `p:nth-child(2)` é “o segundo filho, **se** ele for um `p`”. Para contar só os parágrafos, use `p:nth-of-type(2)`.

## De formulário

- **`:checked`:** caixa ou opção marcada.
- **`:disabled`:** campo desativado.
- **`:user-invalid`:** valor inválido, só depois que a pessoa mexeu.

```css-vivo
input:checked + label { color: #0f766e; font-weight: bold; }
```

```html-vivo
<input type="checkbox" id="termos">
<label for="termos">Li e aceito os termos</label>
```
