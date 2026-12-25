> [!analogia] A família na mesa
>
> **group:** "se o meu **pai** levantar, eu levanto." **peer:** "se o meu **irmão mais velho** pedir sobremesa, eu peço." **has:** "se algum **filho** meu dormir, eu apago a luz."

```animacao
tw-group-peer-has
```

## O pai: `group`

```html-vivo tailwind
<a href="#curso" class="group block max-w-sm rounded-xl border border-slate-300
  p-4 hover:border-emerald-700">
  <h3 class="font-bold group-hover:text-emerald-700">Curso de CSS</h3>
  <p>Passe o mouse em qualquer parte.
    <span class="inline-block transition-transform group-hover:translate-x-2" aria-hidden="true">
      →
    </span>
  </p>
</a>
```

## O irmão: `peer`

```html-vivo tailwind
<div>
  <input id="aceito" type="checkbox" class="peer size-5 accent-emerald-700">
  <label for="aceito" class="ml-2">Aceito os termos</label>
  <p class="mt-2 text-slate-600 peer-checked:font-bold
    peer-checked:text-emerald-700">Falta só confirmar.</p>
</div>
```

## O filho: `has`

```html-vivo tailwind
<div class="grid max-w-sm gap-2">
  <label class="flex gap-3 rounded-lg border border-slate-300 p-3
    has-checked:border-emerald-700 has-checked:bg-emerald-50">
    <input type="radio" name="plano" checked class="accent-emerald-700"> Mensal
  </label>
  <label class="flex gap-3 rounded-lg border border-slate-300 p-3
    has-checked:border-emerald-700 has-checked:bg-emerald-50">
    <input type="radio" name="plano" class="accent-emerald-700"> Anual
  </label>
</div>
```

Tudo isso **sem JavaScript**.

> [!atencao] Um group dentro de outro
>
> Dê nomes: `group/cartao` no pai e `group-hover/cartao:underline` no filho. Sem nome, o filho reage a qualquer `group` acima dele.

> [!nao] `peer` depois
>
> O CSS só alcança irmãos que vêm **depois**. Se o `peer` estiver embaixo no HTML, nada acontece. Use `has` no pai.
