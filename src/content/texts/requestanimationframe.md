> [!definicao]
>
> **`requestAnimationFrame(f)`** pede ao navegador: "chame `f` **logo antes de desenhar** o próximo quadro". A tela costuma ser atualizada 60 vezes por segundo, ou 120, e a sua função acompanha esse ritmo.

> [!analogia] O trem da estação
>
> O trem passa em horários certos. Se você chega **em qualquer hora** (`setInterval`), ora espera, ora perde, ora dois chegam para o mesmo vagão. Com o `requestAnimationFrame`, o fiscal avisa: "**está encostando, pode embarcar**".

```animacao
trem-da-estacao-js
```

## Mover pelo tempo

```html mover.html
<div id="bola" style="width:20px;height:20px;background:teal"></div>
<script>
  const bola = document.querySelector('#bola')
  const DURACAO = 200        // milésimos
  const DISTANCIA = 300      // pixels
  let inicio, quadros = 0

  function desenhar(agora) {
    inicio ??= agora
    const parte = Math.min((agora - inicio) / DURACAO, 1)   // de 0 a 1
    bola.style.transform = `translateX(${parte * DISTANCIA}px)`
    quadros++

    if (parte < 1) requestAnimationFrame(desenhar)
    else console.log('chegou:', bola.style.transform, '| mais de 5 quadros?', quadros > 5)
  }
  requestAnimationFrame(desenhar)
</script>
```

```text saída
chegou: translateX(300px) | mais de 5 quadros? true
```

A posição vem do **tempo**. Se você somasse "5 pixels por quadro", a bola andaria duas vezes mais rápido em uma tela de 120 Hz.

## Uma vez por quadro

O mouse pode mandar vários eventos por quadro. Guarde o último e desenhe uma vez:

```js
let agendado = false
let x = 0

addEventListener('pointermove', (e) => {
  x = e.clientX
  if (agendado) return
  agendado = true
  requestAnimationFrame(() => {
    agendado = false
    cursor.style.transform = `translateX(${x}px)`
  })
})
```

## Parar

```js
const id = requestAnimationFrame(desenhar)
cancelAnimationFrame(id)
```

| | `setInterval(f, 16)` | `requestAnimationFrame` |
| --- | --- | --- |
| Ritmo da tela | Por coincidência | Sempre |
| Aba escondida | Continua, devagar | Para |
| Dois na mesma pintura | Pode acontecer | Não |

> [!atencao] Você tem poucos milésimos
>
> A 60 quadros por segundo, cada um dura 16,7 ms, e o navegador precisa de uma parte. Se a sua função leva 30, metade dos quadros se perde, e o movimento engasga. Nada de contas pesadas ali dentro. E, para um efeito simples de entrar e sair, CSS é mais barato.
