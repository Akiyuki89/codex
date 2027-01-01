> [!definicao]
>
> O painel **Application** (no Firefox, *Storage*) mostra **o que o site guardou** no navegador: cookies, `localStorage`, IndexedDB, caches e os **service workers** instalados.

> [!analogia] O armário da academia
>
> Você abre o seu e vê tudo o que deixou: a toalha, o cadeado velho, uma garrafa **de três meses atrás**. Às vezes o problema é aquela garrafa. Esvaziar o armário é começar do zero.

```animacao
armario-da-academia-js
```

## O que há lá

| Seção | Use para |
| --- | --- |
| *Local storage*, *Session storage* | Ver, mudar e apagar chaves |
| *IndexedDB* | Abrir os bancos e as fichas |
| *Cookies* | Conferir `HttpOnly`, `Secure`, `SameSite` e a validade |
| *Cache storage* | O que o service worker guardou |
| *Service workers* | Atualizar, parar, simular sem rede |
| *Manifest* | O site pode ser instalado? |
| *Back/forward cache* | Por que voltar não é instantâneo |

Cookies `HttpOnly` aparecem **aqui**, embora o JavaScript não os leia.

## Um relatório pelo código

```html armario.html
<script type="module">
  localStorage.setItem('tema', 'escuro')
  document.cookie = 'idioma=pt'
  const c = await caches.open('loja-v1')
  await c.put('/sabores', new Response('uva'))

  console.log('localStorage:', JSON.stringify(localStorage))
  console.log('cookies:', document.cookie)
  console.log('caches:', await caches.keys())
  const { usage, quota } = await navigator.storage.estimate()
  console.log('usa menos de 1% do permitido?', usage / quota < 0.01)
</script>
```

```text saída
localStorage: {"tema":"escuro"}
cookies: idioma=pt
caches: [loja-v1]
usa menos de 1% do permitido? true
```

## "No meu computador funciona"

Quase sempre é um dado antigo guardado. Em *Storage*, **Clear site data** apaga tudo de uma vez. Uma janela anônima serve para comparar.

## Service workers sem sofrimento

- **Update on reload**: instala a versão nova a cada F5. Ligue enquanto desenvolve.
- **Bypass for network**: ignora o service worker e busca tudo na rede.
- **Unregister**: demite o porteiro.

> [!atencao] Só você limpou o seu armário
>
> Apagar os dados aqui resolve para **você**. As pessoas continuam com os antigos. Se uma versão nova não entende o que a velha guardou, o conserto é no código: dê uma versão à chave (`carrinho-v2`) e trate o que vier estranho.
