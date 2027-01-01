> [!definicao]
>
> Alguns recursos mexem com a **privacidade** ou a atenção da pessoa. Por isso o navegador pergunta a ela antes: **área de transferência**, **localização** e **notificações**.

> [!analogia] Pedir emprestado
>
> Você não abre a bolsa de alguém: **pede**. E pede na hora certa: "posso usar a sua caneta? É para assinar aqui". Quem chega à porta pedindo a chave da casa, sem nem dizer bom dia, ouve **não**, e não ganha segunda chance.

```animacao
pedir-emprestado-js
```

## Copiar

```html copiar.html
<button id="b">Copiar cupom</button>
<script>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('VERAO10')
      b.textContent = 'Copiado!'
    } catch {
      b.textContent = 'Copie à mão: VERAO10'
    }
    console.log(b.textContent)
  })
</script>
```

```text saída
Copiado!
na área de transferência: VERAO10
```

Copiar depois de um clique costuma ser livre. **Ler** o que a pessoa copiou pede permissão, e com razão: pode haver uma senha lá.

## Onde a pessoa está

```html onde.html
<button id="b">Lojas perto de mim</button>
<script>
  b.addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => console.log('achei:', coords.latitude, coords.longitude, `±${coords.accuracy} m`),
      (erro) => console.log('sem posição, código', erro.code, '→ perguntar o CEP'),
      { timeout: 5000 },
    )
  })
</script>
```

Com uma posição de teste permitida, e depois sem permissão:

```text saída
achei: -8.05 -34.88 ±50 m
sem posição, código 1 → perguntar o CEP
```

A segunda saída é a que mais se esquece de programar. Ofereça **digitar o CEP**.

## Notificações

```js
botao.addEventListener('click', async () => {
  const resposta = await Notification.requestPermission()   // 'granted', 'denied' ou 'default'
  if (resposta === 'granted') new Notification('Seu pedido está pronto', { body: 'Pedido 482' })
})
```

Assim ela só aparece com o site **aberto**. Para avisar com ele fechado, são precisos um *service worker* e a Push API. No Android, a notificação também precisa sair do *service worker*.

## Consultar sem perguntar

```js
const { state } = await navigator.permissions.query({ name: 'geolocation' })
// 'granted' | 'prompt' | 'denied'
```

Com `denied`, não mostre o botão como se funcionasse: explique como liberar nas configurações.

> [!atencao] Pedir ao abrir a página é o pior momento
>
> A pessoa ainda não sabe o que você oferece, e nega por reflexo. Muitos navegadores já **escondem** esses pedidos. Espere ela clicar em algo que claramente precise do recurso.
