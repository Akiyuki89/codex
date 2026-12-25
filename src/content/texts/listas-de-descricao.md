> [!definicao]
>
> `<dl>` é uma lista de **pares**: cada termo, em `<dt>`, vem seguido da sua descrição, em `<dd>`.

```html-vivo
<dl>
  <dt>HTML</dt>
  <dd>Linguagem de marcação que estrutura as páginas da web.</dd>

  <dt>CSS</dt>
  <dd>Linguagem de estilo que define a aparência delas.</dd>
</dl>
```

O recuo da descrição é só o estilo padrão do navegador.

## Onde ela brilha

Não serve só para glossários. Qualquer **nome com valor** cabe aqui: a ficha de um produto, os dados de um pedido, os créditos de um filme.

```html-vivo
<dl class="ficha">
  <div><dt>Peso</dt><dd>1,2 kg</dd></div>
  <div><dt>Cores</dt><dd>Preto</dd><dd>Prata</dd></div>
  <div><dt>Garantia</dt><dd>12 meses</dd></div>
</dl>
```

```css-vivo
.ficha div {
  display: flex;
  gap: 12px;
  padding: 8px;
  border-bottom: 1px solid #ccc;
}
.ficha dt { width: 90px; font-weight: bold; }
.ficha dd { margin: 0; }
```

A `<div>` em volta de cada par é permitida dentro de `<dl>` e facilita o estilo.

## Um para vários

- **Várias descrições:** o termo “Cores” acima tem duas, uma em cada `<dd>`.
- **Vários termos:** dois `<dt>` seguidos dividem a descrição que vem depois, como `Biscoito` e `Bolacha`.

> [!nao] Descrição que é uma tabela
>
> Se cada item tem três ou mais campos, como nome, preço e estoque, use uma [tabela](/conceitos/tabelas-em-html).
