> [!analogia] O pisca do carro
>
> Transição é uma porta que abre quando alguém empurra. Animação é o **pisca**: ligou, repete sozinho até alguém desligar.

## As prontas

```html-vivo tailwind
<div class="flex items-center gap-8 p-4">
  <span role="status" aria-label="Carregando" class="size-8 animate-spin
    rounded-full border-4 border-slate-300 border-t-emerald-700
    motion-reduce:animate-none"></span>
  <span class="relative flex size-4">
    <span class="absolute size-full animate-ping rounded-full bg-red-500
      motion-reduce:animate-none"></span>
    <span class="relative size-4 rounded-full bg-red-600"></span>
  </span>
  <span class="grid grow animate-pulse gap-2 motion-reduce:animate-none">
    <span class="h-3 w-3/4 rounded-full bg-slate-300"></span>
    <span class="h-3 w-1/2 rounded-full bg-slate-300"></span>
  </span>
</div>
```

## A sua

```html-vivo tailwind
<p class="animate-surgir rounded-lg bg-emerald-100 p-4">Pedido enviado!</p>
```

```css-vivo
@import "tailwindcss";

@theme {
  --animate-surgir: surgir 700ms ease-out both;

  @keyframes surgir {
    from { opacity: 0; transform: translateY(16px); }
  }
}
```

O nome depois de `--animate-` vira a classe.

> [!atencao] Só o `@keyframes` não basta
>
> Sem a variável `--animate-surgir`, a classe `animate-surgir` não existe. É ela que diz a duração e o ritmo.

> [!nao] Tudo pulsando
>
> Movimento chama o olho. Três coisas piscando ao mesmo tempo, e ninguém lê nada. Para algumas pessoas, causa enjoo.
