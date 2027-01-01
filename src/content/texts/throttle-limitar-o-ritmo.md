> [!definicao]
>
> **Throttle** garante que uma função rode **no máximo uma vez a cada intervalo**, por mais eventos que cheguem.

> [!analogia] O conta-gotas
>
> Não importa com que força você aperte o frasco: sai **uma gota por segundo**. O debounce esperaria você **parar** de apertar. O throttle vai soltando enquanto você aperta.

```animacao
conta-gotas-js
```

## Escrever

```js throttle.js
function throttle(f, ms) {
  let ultima = -Infinity
  let id
  return (...args) => {
    const falta = ultima + ms - performance.now()
    clearTimeout(id)
    if (falta <= 0) {
      ultima = performance.now()
      f(...args)
    } else {
      id = setTimeout(() => {          // garante a última
        ultima = performance.now()
        f(...args)
      }, falta)
    }
  }
}

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const vistas = []
const mostrar = throttle((y) => vistas.push(y), 50)

for (let y = 1; y <= 20; y++) {
  mostrar(y)
  await esperar(10)
}
await esperar(80)
console.log('20 eventos, entre 3 e 7 chamadas?', vistas.length >= 3 && vistas.length <= 7)
console.log('primeira:', vistas[0], '| última:', vistas.at(-1))
```

```text saída
20 eventos, entre 3 e 7 chamadas? true
primeira: 1 | última: 20
```

A última sempre chega. Sem isso, a tela pararia em uma posição **velha**.

## Lado a lado

Uma pessoa rola a página por um segundo, com um evento a cada 10 milésimos:

| | Quantas vezes roda | Quando |
| --- | --- | --- |
| Sem nada | 100 | A cada evento |
| Throttle de 200 ms | Umas 6 | Durante, em ritmo certo |
| Debounce de 200 ms | 1 | Depois que parou |

## Bons usos

- Mandar a posição do mouse em um quadro compartilhado.
- Salvar o progresso de um vídeo a cada cinco segundos.
- Limitar cliques em "atualizar".

> [!atencao] Existe algo melhor para rolagem
>
> Se é para **desenhar**, `requestAnimationFrame` já dá o ritmo da tela. Se é para saber se algo **apareceu**, `IntersectionObserver` nem precisa do evento de rolagem. E muitos efeitos de rolagem hoje são só CSS.
