> [!definicao]
>
> **Rádio** permite escolher **uma** opção do grupo. **Checkbox** permite marcar **quantas** quiser. **Campo oculto** envia um valor que a pessoa não vê.

## Rádio — só uma

```html-vivo
<fieldset>
  <legend>Tamanho</legend>
  <label><input type="radio" name="tamanho" value="p"> Pequeno</label>
  <label><input type="radio" name="tamanho" value="m" checked> Médio</label>
  <label><input type="radio" name="tamanho" value="g"> Grande</label>
</fieldset>
```

```css-oculto
label { margin-right: 16px; }
```

O que forma o grupo é o **mesmo `name`**. Com nomes diferentes, dá para marcar todos ao mesmo tempo. Dentro do grupo, a escolha muda com as setas do teclado.

## Checkbox — quantas quiser

```html-vivo
<fieldset>
  <legend>Adicionais</legend>
  <label><input type="checkbox" name="extra" value="vela" checked> Vela</label>
  <label><input type="checkbox" name="extra" value="topo" checked> Topo de bolo</label>
  <label><input type="checkbox" name="extra" value="cartao"> Cartão</label>
</fieldset>
```

```css-oculto
label { margin-right: 16px; }
```

Aqui o servidor recebe o nome repetido:

```text
extra=vela&extra=topo
```

Em **PHP**, o nome precisa terminar em colchetes, `extra[]`, para chegar como lista.

> [!atencao] Desmarcado não é enviado
>
> Um checkbox vazio não manda `false`: ele simplesmente **não aparece** nos dados. Sem `value`, o marcado envia `on`.

## Campo oculto

```html
<input type="hidden" name="produto_id" value="42">
```

Serve para mandar junto algo que o sistema já sabe, como o código do produto.

> [!nao] Preço em campo oculto
>
> Qualquer um muda o valor com as ferramentas do navegador e compra por R$ 1. Envie só o código, e deixe o servidor buscar o preço.
