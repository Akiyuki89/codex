> [!definicao]
>
> O painel **Performance** grava alguns segundos e mostra **o que ocupou a linha principal**: o seu código, o cálculo do layout, a pintura. O **Memory** mostra **o que está ocupando** a memória.

> [!analogia] A câmera da cozinha
>
> Os pratos estão atrasando, e cada um culpa o outro. Você grava **dez minutos** e assiste: o forno está livre, mas há uma pessoa picando cebola sem parar e todos esperando a tábua. Sem a gravação, seria palpite.

```animacao
camera-da-cozinha-js
```

## Gravar

- Abra em **janela anônima**, sem extensões.
- Em *Capture settings*, reduza a CPU: **4x slowdown** se aproxima de um celular comum.
- Clique em gravar, faça **uma** ação, pare.

## Ler

| Parte | O que mostra |
| --- | --- |
| Faixa *Main* | As funções, umas embaixo das outras |
| Largura da barra | Quanto **tempo** levou |
| Profundidade | Quem chamou quem; fundo **não** quer dizer lento |
| Triângulo vermelho | Tarefa longa: mais de 50 ms |
| Roxo | Cálculo de estilo e layout |
| Verde | Pintura |
| *Bottom-up* | Que funções somaram mais tempo |

## Uma tarefa longa, vista pelo código

```html longa.html
<button>Calcular</button>
<script>
  new PerformanceObserver((lista) => {
    for (const t of lista.getEntries()) {
      console.log('tarefa longa: passou de 100 ms?', t.duration > 100)
    }
  }).observe({ type: 'longtask', buffered: true })

  document.querySelector('button').addEventListener('click', () => {
    const fim = performance.now() + 120
    while (performance.now() < fim);
  })
</script>
```

```text saída
tarefa longa: passou de 100 ms? true
```

Durante esses 120 milésimos, nenhum clique foi atendido.

## Memory em uma frase

Tire uma **fotografia** (*heap snapshot*), use a tela, tire outra e **compare**. O que só cresce e nunca diminui é suspeito de vazamento.

> [!atencao] Medir no computador errado
>
> Na sua máquina, com fibra e processador novo, tudo é instantâneo. Meça com a CPU reduzida e confirme com **dados de pessoas reais**. E meça a versão de produção: a de desenvolvimento é mais lenta de propósito.
