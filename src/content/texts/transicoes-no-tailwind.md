> [!analogia] A gaveta com amortecedor
>
> Sem ele, a gaveta bate. Com ele, desliza. O amortecedor fica **na gaveta**, e vale para abrir e para fechar. Por isso `transition` não leva `hover:` na frente.

```html-vivo tailwind
<button class="rounded-lg bg-emerald-700 px-5 py-3 text-white transition
  duration-300 ease-out hover:-translate-y-1 hover:bg-violet-700 hover:shadow-lg">
  Passe o mouse
</button>
```

## As peças

| Classe | Faz |
| --- | --- |
| `transition` | Suaviza cor, sombra, opacidade, transformações e mais algumas |
| `transition-colors` | Só cores |
| `transition-transform` | Só movimento, giro e escala |
| `duration-300` | 300 milissegundos. O padrão é 150 |
| `ease-out` | Começa rápido e freia |
| `delay-100` | Espera antes de começar |

## Transformações

| Classe | Faz |
| --- | --- |
| `translate-x-2`, `-translate-y-1` | Move |
| `scale-105` | Aumenta 5% |
| `rotate-45` | Gira |
| `origin-top-left` | De onde parte |

> [!nao] `transition-all` por preguiça
>
> Anima até largura e altura, que custam caro e travam em aparelhos fracos. Liste o que muda.

> [!sim] Menos movimento
>
> `motion-safe:hover:-translate-y-1` só move quando a pessoa **não** pediu para reduzir movimento.
