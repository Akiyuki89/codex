> [!analogia] O ator atrás da cortina
>
> Para o ator **entrar** em cena, ele precisa estar em algum lugar antes. `starting:` é a posição atrás da cortina. Sem ela, ele já aparece no meio do palco.

## Um popover que surge

```html-vivo tailwind altura=240
<button popovertarget="ajuda" class="rounded-lg bg-emerald-700 px-4 py-2
  text-white">Abrir ajuda</button>

<div popover id="ajuda" class="m-auto -translate-y-4 rounded-xl p-6 opacity-0
  shadow-2xl transition-all transition-discrete duration-300 open:translate-y-0
  open:opacity-100 starting:open:-translate-y-4 starting:open:opacity-0">
  Clique fora ou aperte Esc para fechar.
</div>
```

| Classe | Papel |
| --- | --- |
| `opacity-0` | Fechado, e para onde vai ao sair |
| `open:opacity-100` | Aberto |
| `starting:open:opacity-0` | De onde parte ao abrir |
| `transition-discrete` | Espera a animação antes de sumir |

## A carta que vira

```html-vivo tailwind
<div class="group w-52 perspective-distant" tabindex="0">
  <div class="relative h-32 transition-transform duration-700 transform-3d
    group-hover:rotate-y-180 group-focus:rotate-y-180 motion-reduce:duration-0">
    <div class="absolute inset-0 grid place-items-center rounded-xl bg-emerald-700
      text-white backface-hidden">Pergunta</div>
    <div class="absolute inset-0 grid rotate-y-180 place-items-center rounded-xl
      bg-violet-700 text-white backface-hidden">Resposta</div>
  </div>
</div>
```

Passe o mouse, ou chegue nela com Tab.

> [!atencao] Navegador sem suporte
>
> Onde o `@starting-style` não existe, o popover abre na hora, sem animação. Nada quebra.
