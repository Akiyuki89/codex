> [!analogia] O atendente educado
>
> Um atendente ruim corrige você **antes de terminar a frase**. O bom espera você acabar e só então avisa. `invalid:` é o primeiro. `user-invalid:` é o segundo.

```html-vivo tailwind
<form class="grid max-w-sm gap-4">
  <div>
    <label for="email" class="block font-medium">E-mail</label>
    <input id="email" type="email" required aria-describedby="erro-email"
      class="peer mt-1 w-full rounded-lg border border-slate-500 px-3 py-2
        focus-visible:outline-3 focus-visible:outline-emerald-700
        user-invalid:border-red-700">
    <p id="erro-email" class="mt-1 hidden text-red-700 peer-user-invalid:block">
      Digite um e-mail, como ana@exemplo.com.
    </p>
  </div>
  <div>
    <label for="recado" class="block font-medium">Recado</label>
    <textarea id="recado" class="mt-1 field-sizing-content min-h-20 w-full
      rounded-lg border border-slate-500 px-3 py-2"></textarea>
  </div>
  <label class="flex items-center gap-2">
    <input type="checkbox" class="size-5 accent-emerald-700"> Quero receber novidades
  </label>
</form>
```

Escreva algo errado no e-mail e saia do campo.

## O mapa

| Classe | Para |
| --- | --- |
| `accent-emerald-700` | Cor de checkbox, radio e barra |
| `user-invalid:` | Erro, depois de a pessoa interagir |
| `disabled:` e `read-only:` | Campo bloqueado |
| `placeholder:text-slate-500` | Cor do exemplo |
| `field-sizing-content` | Cresce com o texto, onde o navegador permite |
| `file:rounded-md file:bg-slate-200` | O botão do campo de arquivo |

> [!atencao] Letra menor que 16px no iPhone
>
> O Safari dá zoom na página quando o campo tem letra menor que 16px. Não use `text-sm` em campos no celular: `text-base sm:text-sm`.

> [!sim] Um ponto de partida pronto
>
> O plugin `@tailwindcss/forms` deixa todos os campos com uma aparência neutra e fácil de mudar. Veja [Plugins](/conceitos/plugins-do-tailwind).
