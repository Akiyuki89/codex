> [!analogia] A cartela da loja de tintas
>
> Você escolhe a cor (**azul**) e desce pela tirinha até o tom (**700**). Do mais claro para o mais escuro, sempre na mesma ordem, em todas as cores.

```html-vivo tailwind
<div class="grid grid-cols-6 text-center text-sm font-semibold">
  <span class="bg-sky-50 py-4 text-sky-950">50</span>
  <span class="bg-sky-200 py-4 text-sky-950">200</span>
  <span class="bg-sky-400 py-4 text-sky-950">400</span>
  <span class="bg-sky-600 py-4 text-white">600</span>
  <span class="bg-sky-800 py-4 text-white">800</span>
  <span class="bg-sky-950 py-4 text-white">950</span>
</div>
<p class="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">
  Fundo 50, borda 300 e texto 800: uma receita que funciona com qualquer cor.
</p>
```

## Quais existem

- **Neutras:** `slate`, `gray`, `zinc`, `neutral`, `stone`, e as novas `mauve`, `olive`, `mist` e `taupe`.
- **Vivas:** `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`.
- **Fixas:** `white`, `black`, `transparent`, `current`.

## Transparência

```html
<div class="bg-black/50">       <!-- preto a 50% -->
<p class="text-white/80">       <!-- branco a 80% -->
```

> [!atencao] Contraste
>
> `text-gray-400` em fundo branco é bonito e **difícil de ler**. Para texto comum, o contraste precisa ser de pelo menos 4,5 para 1. Em fundo branco, comece no 600 e confira no DevTools.

> [!sim] Uma escolha para o projeto
>
> Uma neutra, uma cor de marca e as de estado: erro, sucesso e aviso. Dê nomes a elas no [tema](/conceitos/tokens-no-tailwind), e ninguém precisa lembrar se era `sky-600` ou `blue-600`.
