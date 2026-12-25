> [!analogia] A água e o copo
>
> A água toma a forma **do copo**, e não a da cozinha. Um cartão com container query se ajusta à caixa onde foi colocado, seja a tela inteira ou uma coluna estreita.

```animacao
tw-container
```

```html-vivo tailwind redimensionar
<div class="@container">
  <article class="flex flex-col gap-3 rounded-lg border border-slate-300 p-4
    @md:flex-row @md:items-center">
    <div class="h-20 rounded-md bg-violet-700 @md:w-32"></div>
    <div>
      <h3 class="font-bold">Fone sem fio</h3>
      <p>Em pé quando falta espaço, deitado quando sobra.</p>
    </div>
  </article>
</div>
```

## Tela ou container?

| Prefixo | Olha para | `md` vale |
| --- | --- | --- |
| `md:` | A tela | 48rem (768px) |
| `@md:` | O pai com `@container` | 28rem (448px) |

| Outros | Significado |
| --- | --- |
| `@max-md:` | Container menor que 28rem |
| `@[30rem]:` | Um valor livre |
| `@container/lista` e `@md/lista:` | Um container com nome, quando há um dentro do outro |

> [!atencao] O `@container` vai no pai
>
> Um elemento não pode se medir e mudar a si mesmo. Se nada acontece, faltou uma caixa em volta.

> [!sim] A divisão de tarefas
>
> A **página** usa `md:` e `lg:`. O **componente** que aparece em vários lugares usa `@md:`.
