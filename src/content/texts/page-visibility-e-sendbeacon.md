> [!definicao]
>
> A pessoa troca de aba, bloqueia o celular, minimiza a janela. O evento **`visibilitychange`** conta isso. **`sendBeacon`** envia um recado pequeno ao servidor sem segurar a página.

> [!analogia] Apagar a luz ao sair
>
> Ninguém na sala? **Apague a luz**. Voltou? Acenda. E, na hora de fechar a loja, você joga o bilhete do dia na **caixa do correio** e vai embora. Não fica esperando o carteiro responder.

```animacao
apagar-a-luz-js
```

## Perceber que não há ninguém

```html visivel.html
<script>
  let timer
  const buscar = () => {}

  function ajustar() {
    console.log(document.visibilityState)
    clearInterval(timer)
    if (!document.hidden) timer = setInterval(buscar, 5000)
  }
  document.addEventListener('visibilitychange', ajustar)
  ajustar()
</script>
```

Simulando uma troca de aba e a volta:

```text saída
visible
hidden
visible
```

Uma página que busca novidades a cada cinco segundos, esquecida em uma aba, faz **17 mil** pedidos em um dia. Com três linhas, faz zero.

Ao voltar, busque **uma vez** na hora: a pessoa quer ver o que mudou.

## O último recado

```html recado.html
<script>
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      const aceito = navigator.sendBeacon('/medidas', JSON.stringify({ segundos: 42 }))
      console.log('entregue ao navegador?', aceito)
    }
  })
</script>
```

```text saída
entregue ao navegador? true
servidor recebeu: POST {"segundos":42}
```

Um `fetch` comum seria cancelado se a página fechasse. O `sendBeacon` entrega ao **navegador**, que envia quando puder. Você não recebe resposta.

Precisa de cabeçalhos? `fetch(url, { method: 'POST', body, keepalive: true })` tem o mesmo efeito. Os dois têm limite de cerca de 64 KB.

| Momento | Confiável? |
| --- | --- |
| `visibilitychange` para `hidden` | Sim, é o melhor |
| `pagehide` | Quase sempre |
| `beforeunload`, `unload` | Não, sobretudo no celular |

> [!atencao] Escondida não é fechada
>
> A pessoa pode voltar em dois segundos. Não encerre a sessão nem apague o rascunho: **salve**. E saiba que, em abas escondidas, o navegador atrasa os temporizadores de propósito.
