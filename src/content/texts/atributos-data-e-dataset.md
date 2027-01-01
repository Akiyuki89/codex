> [!definicao]
>
> Atributos que começam com **`data-`** são seus: o navegador os ignora, e você guarda ali o que quiser. No JavaScript, eles aparecem em **`dataset`**.

> [!analogia] A etiqueta atrás do pote
>
> Na frente do pote está escrito "uva", para o cliente. Atrás há uma etiqueta pequena com o **código 482**, para o caixa. O cliente não precisa dela. Sem ela, o caixa teria de adivinhar qual pote é.

```animacao
etiqueta-atras-do-pote-js
```

## Escrever e ler

```html dados.html
<button data-id="482" data-preco-final="8.5">Comprar</button>
<script>
  const b = document.querySelector('button')

  console.log(b.dataset.id, b.dataset.precoFinal)
  console.log(typeof b.dataset.id)

  b.dataset.quantidade = 2
  console.log(b.outerHTML)
</script>
```

O resultado:

```text saída
482 8.5
string
<button data-id="482" data-preco-final="8.5" data-quantidade="2">Comprar</button>
```

O traço some, e a letra seguinte vira maiúscula: `data-preco-final` é `dataset.precoFinal`.

## Tudo é texto

```html texto.html
<p data-preco="8" data-ativo="false"></p>
<script>
  const { preco, ativo } = document.querySelector('p').dataset

  console.log(preco + 1, Number(preco) + 1)
  console.log(Boolean(ativo), ativo === 'true')
</script>
```

O resultado:

```text saída
81 9
true false
```

O texto `"false"` não é vazio, e por isso vale como **verdadeiro**. Compare com `'true'`.

## Dois bons usos

**Saber em qual item clicaram**, sem uma função para cada botão:

```js
lista.addEventListener('click', (e) => {
  const botao = e.target.closest('[data-id]')
  if (botao) comprar(Number(botao.dataset.id))
})
```

**Conversar com o CSS.** O estilo reage ao valor:

```css
[data-estado='carregando'] { opacity: 0.5; }
[data-estado='erro'] { border-color: red; }
```

E o JavaScript só diz `cartao.dataset.estado = 'erro'`.

| Guardar | Onde |
| --- | --- |
| Um código curto: id, estado | `data-*` |
| Um objeto inteiro | Um `Map` no JavaScript, com o id como chave |
| Algo que só o JavaScript precisa, por elemento | `WeakMap` |

> [!atencao] Qualquer um lê e muda
>
> O visitante abre as ferramentas do navegador e troca `data-preco="8"` por `"0"`. O servidor precisa conferir o preço pelo **id**, no banco dele, e nunca acreditar no que veio da página.
