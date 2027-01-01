> [!definicao]
>
> Há três tipos de worker. O **dedicado** serve à página que o criou. O **compartilhado** serve a **várias abas** do mesmo site. O **service worker** fica entre o site e a rede, e vive mesmo sem nenhuma aba aberta.

> [!analogia] Três funcionários do prédio
>
> O **assistente particular** trabalha para você e sai quando você sai. A **recepcionista** atende todos os escritórios do andar. O **porteiro** fica na entrada: tudo o que chega e sai passa por ele, até de madrugada.

```animacao
tres-funcionarios-do-predio-js
```

## Lado a lado

| | Dedicated | Shared | Service |
| --- | --- | --- | --- |
| Criar | `new Worker(url)` | `new SharedWorker(url)` | `navigator.serviceWorker.register(url)` |
| Serve a | Uma página | Todas as abas da origem | Todas as páginas do escopo |
| Vive até | A página fechar | A última aba fechar | O navegador o põe para dormir e acorda |
| Serve para | Contas pesadas | Uma conexão só para todas as abas | Funcionar sem rede, cache, notificações |
| Intercepta o `fetch` | Não | Não | **Sim** |
| Exige HTTPS | Não | Não | Sim, fora de `localhost` |

## Um compartilhado em ação

Duas abas, um contador:

```js contador.js
let visitas = 0
addEventListener('connect', (e) => {
  const porta = e.ports[0]
  visitas++
  porta.postMessage(visitas)
})
```

```html aba.html
<script>
  const w = new SharedWorker('/contador.js')
  w.port.onmessage = (e) => console.log(document.title || 'aba', '→ sou a visita número', e.data)
</script>
```

```text saída
aba → sou a visita número 1
aba → sou a visita número 2
```

A segunda aba recebeu **2**: é o mesmo worker. Por isso ele é bom para manter **uma** conexão WebSocket para dez abas. Confira o suporte: o Chrome para Android demorou a oferecê-lo.

## Os primos: worklets

São pedacinhos que rodam em momentos muito precisos:

| Worklet | Faz |
| --- | --- |
| `AudioWorklet` | Gera e transforma som, sem engasgos |
| `PaintWorklet` | Desenha fundos usados pelo CSS, em alguns navegadores |

## Como escolher

```ramos
Para que preciso?
Uma conta pesada nesta página -> Dedicated
Dividir estado ou conexão entre abas -> Shared, ou BroadcastChannel se só quiser avisar
Abrir sem internet, receber notificações -> Service
Processar som em tempo real -> AudioWorklet
```

> [!atencao] Fazer contas no service worker
>
> Ele parece um bom lugar, e o navegador o **desliga** quando quer, às vezes em segundos. A conta morre no meio. Trabalho longo vai no dedicado. E nada que você ponha em uma variável do service worker está garantido: guarde no IndexedDB.
