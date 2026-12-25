```css-vivo
@keyframes pular {
  0%, 100% { translate: 0 0; }
  50%      { translate: 0 -24px; }
}

.bola { animation: pular 900ms ease-in-out infinite; }
```

```html-oculto
<style>.bola{width:48px;height:48px;border-radius:50%;background:#7c3aed;margin:30px 0 0 20px}</style><div class="bola"></div>
```

- **`@keyframes pular`:** descreve as etapas. `from` e `to` são o mesmo que `0%` e `100%`.
- **`animation`:** aplica ao elemento.

## Transição ou animação?

| | Transição | Animação |
| --- | --- | --- |
| Começa | Quando um valor muda | Sozinha |
| Etapas | Só início e fim | Quantas quiser |
| Repete | Não | Sim |
| Exemplo | Botão no `:hover` | Ícone de carregando |

## As partes de animation

| Propriedade | Exemplo |
| --- | --- |
| `animation-duration` | `1s` |
| `animation-timing-function` | `ease-in-out` |
| `animation-delay` | `200ms` |
| `animation-iteration-count` | `3` ou `infinite` |
| `animation-direction` | `alternate`: vai e volta |
| `animation-fill-mode` | `forwards`: para no estado final |
| `animation-play-state` | `paused` |

## Dois exemplos do dia a dia

```css-vivo
@keyframes girar    { to { rotate: 1turn; } }
@keyframes brilhar  { to { background-position: -200% 0; } }

.carregando { animation: girar 1s linear infinite; }

.esqueleto {
  background: linear-gradient(90deg, #ddd 40%, #f5f5f5 50%, #ddd 60%) 0 / 200%;
  animation: brilhar 1.6s linear infinite;
}
```

```html-oculto
<style>.carregando{width:36px;height:36px;border-radius:50%;border:4px solid #ccfbf1;border-top-color:#0f766e;box-sizing:border-box;margin-bottom:14px}.esqueleto{height:16px;border-radius:8px;margin:8px 0}</style>
<div class="carregando"></div><div class="esqueleto"></div><div class="esqueleto" style="width:60%"></div>
```

## Quem prefere menos movimento

Para algumas pessoas, movimento na tela causa tontura. O sistema tem uma opção para isso, e o CSS consegue ler.

```css
.bola { animation: none; }

@media (prefers-reduced-motion: no-preference) {
  .bola { animation: pular 900ms ease-in-out infinite; }
}
```

> [!atencao] Conteúdo que se move sozinho
>
> Se durar mais de 5 segundos ao lado de outro conteúdo, ofereça um jeito de pausar. E nada deve piscar mais de três vezes por segundo.
