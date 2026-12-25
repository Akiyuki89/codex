> [!analogia] A moldura do quadro
>
> **Borda** é a madeira. **Canto arredondado** é o corte dela. **Sombra** é a distância até a parede: quanto maior, mais o quadro parece saltar.

```html-vivo tailwind
<div class="flex flex-wrap gap-5 p-3 text-center">
  <div class="rounded-lg border border-slate-400 p-5">border</div>
  <div class="rounded-lg p-5 shadow-lg">shadow-lg</div>
  <div class="rounded-lg p-5 ring-2 ring-emerald-700">ring-2</div>
  <div class="rounded-lg bg-linear-to-r from-emerald-700 to-violet-700 p-5
    text-white">degradê</div>
  <div class="grid size-20 place-items-center rounded-full bg-amber-300">full</div>
</div>
```

## Cantos

`rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, até `rounded-4xl`. `rounded-full` faz um círculo ou uma pílula. Um lado só: `rounded-t-lg`.

## Borda ou ring?

| | `border` | `ring` |
| --- | --- | --- |
| Ocupa espaço | Sim | Não, é desenhado com sombra |
| Aparecer no foco empurra a tela? | Empurra | Não |
| Um lado só | `border-b` | Não dá |

Para linhas entre itens de uma lista, use `divide-y` no pai.

## Fundos

| Classe | Faz |
| --- | --- |
| `bg-linear-to-r from-sky-500 to-indigo-700` | Degradê para a direita |
| `bg-linear-45` | Degradê em 45 graus |
| `bg-radial`, `bg-conic` | Degradê do centro ou em volta |
| `bg-[url(/foto.jpg)] bg-cover bg-center` | Imagem que preenche |

> [!atencao] Copiou da versão 3 e ficou diferente?
>
> Os nomes desceram um degrau. O `shadow-sm` da versão 3 é o `shadow-xs` da 4, então o mesmo código ganha uma sombra maior. A tabela está em [Migrar para a versão 4](/conceitos/migrar-para-o-tailwind-4).

> [!nao] Sombra em tudo
>
> Se todo cartão flutua, nada se destaca. Guarde a sombra para o que está **por cima** de verdade, como menus e janelas.
