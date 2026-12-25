> [!analogia] A folha quadriculada
>
> Primeiro você risca as colunas. Depois, cada desenho diz quantos quadradinhos ocupa. No flex, os itens decidem o espaço. No grid, **a folha** decide.

```html-vivo tailwind
<div class="grid grid-cols-3 gap-3 text-center text-white">
  <div class="col-span-2 rounded-md bg-emerald-700 p-4">col-span-2</div>
  <div class="row-span-2 grid place-items-center rounded-md bg-violet-700 p-4">
    row-span-2
  </div>
  <div class="rounded-md bg-slate-700 p-4">1</div>
  <div class="rounded-md bg-slate-700 p-4">2</div>
</div>
```

## A grade que se ajusta sozinha

```html-vivo tailwind redimensionar
<div class="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-3">
  <div class="rounded-md bg-emerald-100 p-4">Café</div>
  <div class="rounded-md bg-emerald-100 p-4">Chá</div>
  <div class="rounded-md bg-emerald-100 p-4">Suco</div>
  <div class="rounded-md bg-emerald-100 p-4">Água</div>
</div>
```

Nenhum `md:` ali. Cada item tem pelo menos 9rem, e a grade coloca quantos couberem.

## O mapa

| Quero | Classe |
| --- | --- |
| Quatro colunas iguais | `grid-cols-4` |
| Barra lateral e conteúdo | `grid-cols-[16rem_1fr]` |
| Ocupar todas as colunas | `col-span-full` |
| Começar na coluna 2 | `col-start-2` |
| Centralizar o conteúdo | `place-items-center` |
| Alinhar com a grade do pai | `grid-cols-subgrid` |

> [!sim] Flex ou grid?
>
> **Flex** para uma fila: menu, botões, ícone com texto. **Grid** para linhas e colunas ao mesmo tempo: galeria, formulário, página. Veja [Flexbox e Grid](/conceitos/flexbox-e-grid).
