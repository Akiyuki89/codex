> [!analogia] A fila de pessoas
>
> `flex` faz a fila. `justify-*` diz como ela se espalha **ao longo** do corredor. `items-*` diz se ficam encostadas na parede, no meio ou do outro lado. `gap-*` é a distância entre elas.

```html-vivo tailwind
<header class="flex items-center justify-between rounded-lg bg-slate-900 p-4
  text-white">
  <strong>Loja</strong>
  <nav class="flex gap-4">
    <a href="#a" class="hover:underline">Início</a>
    <a href="#b" class="hover:underline">Preços</a>
  </nav>
</header>

<div class="mt-4 flex gap-3">
  <div class="shrink-0 rounded-md bg-emerald-700 p-3 text-white">fixo</div>
  <div class="grow rounded-md bg-emerald-100 p-3">ocupa o resto</div>
</div>
```

## O mapa

| Quero | Classe |
| --- | --- |
| Em linha, em coluna | `flex`, `flex-col` |
| Espalhar nas pontas | `justify-between` |
| Juntar no centro | `justify-center` |
| Alinhar no meio da altura | `items-center` |
| Alinhar pela linha do texto | `items-baseline` |
| Quebrar em mais linhas | `flex-wrap` |
| Ocupar o espaço que sobra | `grow` ou `flex-1` |
| Não deixar encolher | `shrink-0` |

## Centralizar de verdade

```html
<div class="flex min-h-dvh items-center justify-center">
  <p>No meio da tela</p>
</div>
```

> [!atencao] O texto que não quer encolher
>
> Dentro de um `flex`, um texto longo empurra os vizinhos para fora, mesmo com `truncate`. Coloque `min-w-0` no item que tem o texto.

> [!nao] `flex-row-reverse` para mudar a ordem
>
> Muda só para os olhos. O Tab e o leitor de tela seguem a ordem do HTML, e a pessoa se perde.
