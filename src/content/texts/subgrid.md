Cada `display: grid` cria a própria grade, que não sabe nada da vizinha. Se o título de um cartão tiver duas linhas, o resto dele desce, e os cartões ficam desalinhados.

> [!definicao]
>
> `subgrid` faz um item **usar as faixas do pai** em vez de criar novas. Assim, cartões vizinhos dividem as mesmas linhas.

```css-vivo
.grade  { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }

.cartao {
  display: grid;
  grid-row: span 3;               /* ocupa três linhas do pai */
  grid-template-rows: subgrid;    /* e usa essas três */
}
```

```css-oculto
.cartao { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; margin-bottom: 12px; }
.cartao > * { margin: 0; padding: 6px; } h3 { background: #ccfbf1; } p { background: #ede9fe; } b { background: #ffedd5; }
```

```html-vivo
<div class="grade">
  <div class="cartao"><h3>Básico</h3><p>Um usuário.</p><b>R$ 20</b></div>
  <div class="cartao">
    <h3>Profissional para equipes</h3><p>Até dez usuários e suporte.</p><b>R$ 90</b>
  </div>
</div>
```

Título, texto e preço têm a mesma altura nos dois cartões, embora os conteúdos sejam diferentes.

## Em formulários

Também funciona nas colunas. Todos os rótulos ficam com a largura do **maior**:

```css-vivo
form  { display: grid; grid-template-columns: auto 1fr; gap: 10px; }
label { display: grid; grid-column: span 2; grid-template-columns: subgrid; }
```

```html-vivo
<form>
  <label>Nome <input></label>
  <label>Data de nascimento <input></label>
</form>
```

Funciona em todos os navegadores principais desde setembro de 2023.
