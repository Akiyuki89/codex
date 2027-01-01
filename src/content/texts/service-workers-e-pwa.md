> [!definicao]
>
> **Service worker** é um script que roda **separado** da página e recebe todos os pedidos dela à rede. Ele pode deixar passar, responder do que guardou ou inventar uma resposta. Um site com ele e um **manifesto** é um **PWA**: instala e abre como aplicativo.

> [!analogia] O porteiro com a despensa
>
> Todo pedido da casa passa pelo **porteiro**. Se ele tem na despensa, entrega na hora. Se não, manda buscar. Faltou luz no mercado? Ele ainda serve o que guardou. Mas ele precisa ser **contratado** na primeira visita, e só começa a trabalhar na próxima.

```animacao
porteiro-com-despensa-js
```

## Funcionando sem rede

```js sw.js
const VERSAO = 'loja-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(['/loja.html', '/precos.json'])))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n)))),
  )
})

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(
    fetch(e.request).catch(async () => (await caches.match(e.request)) ?? Response.error()),
  )
})
```

```html loja.html
<h1>Loja</h1>
<script type="module">
  await navigator.serviceWorker.register('/sw.js')
  await navigator.serviceWorker.ready
  const r = await fetch('/precos.json')
  console.log('preços:', await r.text())
</script>
```

Abrindo, recarregando, e depois recarregando **sem internet**:

```text saída
preços: {"uva":8}

preços: {"uva":8}

--- internet desligada, recarregando ---
preços: {"uva":8}

título: Loja
```

A página abriu, e os preços vieram da despensa.

## A vida dele

**Da contratação ao trabalho**

```fluxo
register | A página apresenta o porteiro
install | Ele enche a despensa
waiting | Espera as abas antigas fecharem
activate | Assume e joga fora a despensa velha
fetch | Atende cada pedido
```

O passo **waiting** explica a queixa "atualizei e não mudou": o porteiro novo só assume quando **todas** as abas com o antigo fecham. Recarregar não basta. Um bom aviso: "Há uma versão nova. Atualizar?", que então chama `skipWaiting()`.

## Instalável

```json
{
  "name": "Sorveteria da Bia",
  "short_name": "Bia",
  "start_url": "/",
  "display": "standalone",
  "icons": [{ "src": "/icone-512.png", "sizes": "512x512", "type": "image/png" }]
}
```

E no HTML: `<link rel="manifest" href="/manifest.webmanifest">`.

| Quero | Preciso |
| --- | --- |
| Instalar | Manifesto e https |
| Abrir sem rede | Service worker |
| Avisar com o site fechado | Service worker e Push API |

> [!atencao] Um porteiro ruim fica meses
>
> Se o seu service worker guarda a página para sempre, o conserto que você publicar **não chega** a quem já o tem. Comece com "rede primeiro", use versões e, para sair, publique um `sw.js` que apaga os caches e chama `registration.unregister()`. Em projetos reais, a biblioteca Workbox cuida dos detalhes.
