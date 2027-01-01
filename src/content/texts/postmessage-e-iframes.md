> [!definicao]
>
> Um **iframe** mostra uma página dentro de outra. Se as duas têm **origens** diferentes (protocolo, site ou porta), uma não pode mexer na outra. **`postMessage`** é o canal permitido: uma envia um recado, e a outra **decide** se aceita.

> [!analogia] O interfone
>
> Entre dois apartamentos há uma parede: ninguém entra no outro. Mas há um **interfone**. Ao ligar, você disca o **número certo**, e não "todos". Ao atender, pergunta "**quem é?**" antes de abrir a porta. Quem abre para qualquer voz está sem parede.

```animacao
interfone-do-predio-js
```

## Enviar e receber com conferência

A página principal abre o pagamento em um iframe:

```html loja.html
<iframe id="caixa" src="/pagamento.html"></iframe>
<script>
  const ORIGEM_DO_CAIXA = location.origin   // em produção: 'https://pagamento.exemplo.com'

  addEventListener('message', (e) => {
    if (e.origin !== ORIGEM_DO_CAIXA) return
    if (e.source !== caixa.contentWindow) return
    if (e.data?.tipo === 'pago') console.log('pedido pago:', e.data.pedido)
  })

  caixa.addEventListener('load', () => {
    caixa.contentWindow.postMessage({ tipo: 'cobrar', pedido: 482 }, ORIGEM_DO_CAIXA)
  })
</script>
```

```html pagamento.html
<script>
  addEventListener('message', (e) => {
    if (e.origin !== location.origin) return
    console.log('caixa recebeu:', e.data.tipo, e.data.pedido)
    e.source.postMessage({ tipo: 'pago', pedido: e.data.pedido }, e.origin)
  })
</script>
```

O resultado:

```text saída
caixa recebeu: cobrar 482
pedido pago: 482
```

São três conferências ao receber: **de onde** veio, **qual janela** mandou, e se o conteúdo tem o **formato** esperado.

## Os dois esquecimentos

| Esquecimento | Consequência |
| --- | --- |
| Enviar com `'*'` no lugar da origem | Se outra página estiver naquele iframe, **ela** recebe os dados |
| Não conferir `e.origin` | Qualquer site que abra o seu pode lhe dar ordens |

E trate `e.data` como texto de um desconhecido: nada de `innerHTML` com ele.

## sandbox: tirar poderes

Para mostrar conteúdo em que você não confia:

```html caixa-de-areia.html
<iframe id="f" sandbox src="/estranho.html"></iframe>
<iframe id="g" sandbox="allow-scripts" src="/estranho.html"></iframe>
```

```text saída
[erro] Blocked script execution in 'http://localhost:3000/estranho.html' because the document's
rodei; origem: null
```

Com `sandbox` puro, nem JavaScript roda. Com `allow-scripts`, roda com a origem `null`: não alcança os cookies nem o armazenamento do seu site.

Nunca junte `allow-scripts` com `allow-same-origin` para uma página da **sua** origem: ela poderia remover a própria caixa.

## Não ser posto na moldura dos outros

Se outro site puser o seu em um iframe invisível, pode induzir a pessoa a clicar onde não queria. Envie o cabeçalho `Content-Security-Policy: frame-ancestors 'self'`.

> [!atencao] endsWith e includes enganam
>
> `e.origin.includes('exemplo.com')` aceita `https://exemplo.com.outro.net`. Compare com `===`, ou com uma lista fechada de origens completas.
