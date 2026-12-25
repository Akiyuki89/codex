> [!definicao]
>
> `<p>` cria um **parágrafo**. `<br>` **quebra a linha** sem criar outro. `<div>` e `<span>` **agrupam** conteúdo sem dar significado a ele.

## O Enter do código não conta

O navegador junta espaços e quebras de linha em **um espaço só**. Para separar textos, você precisa de elementos.

```html-vivo
<p>Esta frase está
em duas linhas       no código.</p>
<p>E este é outro parágrafo.</p>
```

O navegador coloca uma margem antes e depois de cada parágrafo. O tamanho dela se ajusta com CSS.

## Quebra de linha

Use `<br>` quando a quebra **faz parte do conteúdo**, como em um endereço ou um poema.

```html-vivo
<p>
  Rua das Flores, 120<br>
  Santos, SP
</p>
```

> [!nao] br para dar espaço
>
> Uma pilha de `<br><br><br>` não respeita o layout, e alguns leitores de tela anunciam cada um. Espaço é com `margin`.

## div e span

### div

Agrupa **blocos**: um título, um texto e um botão que formam um cartão.

### span

Envolve um **trecho dentro do texto**, sem quebrar a linha.

---

```html-vivo
<div class="cartao">
  <h3>Pão de queijo</h3>
  <p>Seis unidades por <span class="preco">R$ 18</span>.</p>
</div>
```

```css-vivo
.cartao { padding: 4px 20px; border: 2px solid teal; border-radius: 12px; }
.preco { color: teal; font-weight: bold; }
```

Os dois existem para o CSS e o JavaScript terem onde se segurar. Antes de usar uma `<div>`, veja se há um elemento com significado, como `<section>`, `<nav>` ou `<button>`.

> [!atencao] Parágrafo só aceita texto
>
> Uma `<div>`, uma lista ou um título não podem ficar dentro de `<p>`. O navegador fecha o parágrafo antes deles, e a estrutura sai diferente do que você escreveu.

Para separar dois assuntos na mesma página, existe o `<hr>`. Ele marca uma **mudança de tema** e aparece como uma linha horizontal.
