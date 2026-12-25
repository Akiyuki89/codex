> [!analogia] A fita adesiva
>
> Resolve quando não há outro jeito: a peça é de fora, e você não pode abri-la. Se a casa inteira está presa com fita, alguma coisa saiu errada.

```html-vivo tailwind
<div class="widget-de-fora">
  <h4>Avaliações</h4>
  <p>Este HTML veio de outro sistema: não dá para pôr classes nele.</p>
</div>
```

```css-vivo
@import "tailwindcss";

.widget-de-fora {
  @apply rounded-xl border border-slate-300 p-5;

  h4 { @apply text-lg font-bold text-emerald-700; }
}
```

## Em CSS Modules e no Vue

Esses arquivos são processados à parte e não conhecem o seu tema. Aponte para ele:

```css Cartao.module.css
@reference "../app/globals.css";

.cartao {
  @apply rounded-xl p-5;
}
```

O `@reference` só consulta. Não repete o CSS inteiro.

## Muitas vezes, nem precisa

O tema já é feito de variáveis CSS:

```css
.widget-de-fora {
  border-radius: var(--radius-xl);
  padding: --spacing(5);
  color: var(--color-emerald-700);
}
```

> [!nao] `.btn`, `.card` e `.input` com `@apply` para tudo
>
> Você volta a inventar nomes, a trocar de arquivo e a ter um CSS que só cresce. Era justamente o que o Tailwind resolvia.
