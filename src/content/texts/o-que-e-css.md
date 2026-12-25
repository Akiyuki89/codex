> [!definicao]
>
> **CSS** (Cascading Style Sheets, ou Folhas de Estilo em Cascata) é a linguagem que define a **aparência** de documentos HTML e XML.

O HTML diz **o que** cada parte é. O CSS diz **como** ela aparece: cores, fontes, espaços, tamanhos e posição na tela.

> [!analogia]
>
> O HTML é a planta da casa: paredes, portas e quartos. O CSS é a pintura, os móveis e a iluminação. Dá para redecorar tudo sem derrubar uma parede.

## A mesma página, sem e com CSS

Sem nenhum estilo seu, o navegador usa os dele: texto preto, links azuis, títulos grandes.

```html-vivo
<article>
  <h2>Café da manhã</h2>
  <p>Pão na chapa e café coado.</p>
  <a href="#">Ver receita</a>
</article>
```

O mesmo HTML, agora com CSS:

```css-vivo
article {
  max-width: 280px;
  padding: 20px;
  border-radius: 12px;
  background: #e6f7f2;
}
h2 { margin: 0; color: #0f766e; }
a { color: #7c3aed; font-weight: bold; }
```

```html-oculto
<article>
  <h2>Café da manhã</h2>
  <p>Pão na chapa e café coado.</p>
  <a href="#">Ver receita</a>
</article>
```

## Como é uma regra

```css
p {
  color: blue;
  font-size: 16px;
}
```

- **`p`:** o seletor. Escolhe todos os parágrafos.
- **`color`:** a propriedade. O que será mudado.
- **`blue`:** o valor. Como ela vai ficar.

Cada par de propriedade e valor é uma **declaração**.

## Por que separar do HTML

- **Manutenção:** mude o design em um arquivo só, sem tocar no conteúdo.
- **Reúso:** a mesma folha de estilos serve para o site inteiro.
- **Adaptação:** a mesma página se ajusta ao celular, ao computador e até à impressão.
