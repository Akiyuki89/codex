> [!definicao]
>
> Você pode inventar um evento e **dispará-lo** a partir de qualquer elemento. Quem estiver ouvindo recebe, com os dados que você pôs em **`detail`**.

> [!analogia] O aviso no alto-falante
>
> O navegador já anuncia "**clique**", "**tecla**". Agora você tem o microfone: "**carrinho mudou, três itens**". O setor de preços ouve, o de entrega também. Você não precisou saber quem estava ouvindo.

```animacao
alto-falante-da-loja-js
```

## Disparar e ouvir

```html carrinho.html
<main>
  <button id="comprar">Comprar</button>
</main>
<span id="total">0</span>
<script>
  let itens = 0

  comprar.addEventListener('click', () => {
    itens++
    comprar.dispatchEvent(
      new CustomEvent('carrinho:mudou', { detail: { itens }, bubbles: true }),
    )
  })

  document.addEventListener('carrinho:mudou', (e) => {
    total.textContent = e.detail.itens
    console.log('ouvi de', e.target.id, e.detail.itens)
  })

  comprar.click()
  comprar.click()
</script>
```

O resultado:

```text saída
ouvi de comprar 1
ouvi de comprar 2
```

O botão não conhece o contador. Sem `bubbles: true`, o aviso **não sairia** do botão, e o `document` não ouviria.

## Pedir licença

Com `cancelable`, quem ouve pode impedir:

```html licenca.html
<div id="aba">rascunho</div>
<script>
  function fechar() {
    const pode = aba.dispatchEvent(new CustomEvent('antes-de-fechar', { cancelable: true }))
    console.log(pode ? 'fechou' : 'alguém pediu para esperar')
  }

  fechar()
  aba.addEventListener('antes-de-fechar', (e) => e.preventDefault())
  fechar()
</script>
```

O resultado:

```text saída
fechou
alguém pediu para esperar
```

`dispatchEvent` devolve `false` quando alguém chamou `preventDefault`.

## Ele roda na hora

```html ordem.html
<script>
  document.addEventListener('oi', () => console.log('2. ouvinte'))
  console.log('1. antes')
  document.dispatchEvent(new CustomEvent('oi'))
  console.log('3. depois')
</script>
```

O resultado:

```text saída
1. antes
2. ouvinte
3. depois
```

Ao contrário de um clique de verdade, o `dispatchEvent` chama os ouvintes **imediatamente** e só então continua.

| Opção | Efeito |
| --- | --- |
| `detail` | Os dados |
| `bubbles: true` | Sobe pela árvore |
| `cancelable: true` | Aceita `preventDefault` |
| `composed: true` | Atravessa a parede do Shadow DOM |

> [!atencao] Não use para tudo
>
> Se A só precisa chamar B, chame a função. Evento é para quando há **vários** interessados, ou quando quem avisa não deve conhecer quem ouve. Em excesso, ninguém descobre mais o que causa o quê.
