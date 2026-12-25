> [!analogia] Temperos na prateleira
>
> Sal, alho, pimenta: cada pote faz uma coisa. O prato é a **combinação**. Você não precisa de um pote chamado "tempero do frango de domingo".

## Montando, classe por classe

```html-vivo tailwind
<div class="flex max-w-md items-center gap-4 rounded-xl bg-white p-5 shadow-lg
  ring-1 ring-black/10">
  <div class="grid size-12 place-items-center rounded-full bg-emerald-700 text-xl
    text-white">A</div>
  <div>
    <h2 class="text-lg font-semibold text-slate-900">Ana respondeu</h2>
    <p class="text-slate-600">Seu pedido saiu para entrega.</p>
  </div>
</div>
```

| Classe | O que faz |
| --- | --- |
| `flex items-center gap-4` | Coloca lado a lado, centraliza e separa |
| `rounded-xl` | Arredonda os cantos |
| `p-5` | Espaço por dentro |
| `shadow-lg` | Sombra |
| `size-12` | Largura e altura iguais |
| `text-lg font-semibold` | Tamanho e peso da letra |

## Não é o mesmo que `style`?

| | `style="..."` | Classes utilitárias |
| --- | --- | --- |
| Mouse em cima, foco | Não dá | `hover:`, `focus-visible:` |
| Telas diferentes | Não dá | `md:`, `lg:` |
| Valores | Qualquer um | De uma escala combinada |
| Reaproveitar o CSS | Não | Sim, a mesma classe serve a todos |

> [!atencao] Duas classes brigando
>
> Em `class="p-4 p-2"`, vence a que vem depois **no CSS gerado**, e não no HTML. Não conte com isso: deixe só uma. Em componentes, veja [tailwind-merge](/conceitos/tailwind-merge).

> [!nao] Criar `.cartao` com tudo dentro logo de cara
>
> Você volta a inventar nomes e a trocar de arquivo. Repetição se resolve com [componentes](/conceitos/componentes-com-tailwind).
