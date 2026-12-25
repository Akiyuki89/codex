> [!analogia] O interruptor com etiqueta
>
> A etiqueta "ligado" serve para quem lê com a mão e para quem olha. Se etiqueta e luz são **a mesma coisa**, nunca se contradizem.

```html-vivo tailwind
<div class="flex gap-1" role="tablist" aria-label="Planos">
  <button role="tab" aria-selected="true" class="rounded-t-lg px-4 py-2
    aria-selected:bg-emerald-700 aria-selected:text-white">Mensal</button>
  <button role="tab" aria-selected="false" class="rounded-t-lg px-4 py-2
    aria-selected:bg-emerald-700 aria-selected:text-white">Anual</button>
</div>

<details class="group mt-5 max-w-sm rounded-lg border border-slate-300 p-4
  open:bg-slate-50">
  <summary class="cursor-pointer font-semibold">Posso cancelar?</summary>
  <p class="mt-2">Pode, quando quiser.</p>
</details>
```

As duas abas têm **as mesmas classes**. Só o atributo muda.

## Os formatos

| Prefixo | Vale quando |
| --- | --- |
| `aria-expanded:` | `aria-expanded="true"` |
| `aria-[sort=ascending]:` | O valor é esse |
| `data-ativo:` | O atributo `data-ativo` existe |
| `data-[estado=aberto]:` | O valor é esse |
| `open:` | `<details>`, `<dialog>` ou popover aberto |
| `group-aria-expanded:` | O pai com `group` está expandido |

```tsx
<button aria-expanded={aberto} className="aria-expanded:bg-slate-200">
  Menu
</button>
```

> [!sim] Por que preferir isso a uma classe condicional?
>
> Porque o estado fica em **um lugar**. Impossível a aba parecer selecionada e o leitor de tela dizer que não está.

> [!nao] `aria-*` só para estilizar
>
> `aria-expanded` promete um comportamento. Se nada expande, use um `data-`.
