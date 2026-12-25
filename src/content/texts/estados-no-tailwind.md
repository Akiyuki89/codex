> [!analogia] O "se" antes da frase
>
> "**Se** chover, leve guarda-chuva." O prefixo é o "se": `hover:underline` é "se o mouse estiver em cima, sublinhe".

```html-vivo tailwind
<button class="rounded-lg bg-emerald-700 px-5 py-2 text-white hover:bg-emerald-800
  focus-visible:outline-3 focus-visible:outline-offset-2
  focus-visible:outline-violet-600 active:scale-95">
  Mouse, clique e Tab
</button>
<button disabled class="ml-2 rounded-lg bg-emerald-700 px-5 py-2 text-white
  disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600">
  Desativado
</button>
```

## Os mais usados

| Prefixo | Quando |
| --- | --- |
| `hover:` | Mouse em cima, em aparelhos que têm mouse |
| `focus-visible:` | Foco pelo teclado |
| `focus-within:` | Algo dentro está com foco |
| `active:` | Enquanto pressiona |
| `disabled:` | Desativado |
| `first:` `last:` `odd:` `even:` | Pela posição na lista |
| `nth-3:` | O terceiro |
| `not-first:` | Todos, menos o primeiro |
| `before:` `after:` | Pseudo-elementos |
| `placeholder:` | O texto de exemplo do campo |
| `motion-reduce:` | Quem pediu menos movimento |
| `print:` | Na impressão |

## Listas sem repetir

```html-vivo tailwind
<ul class="max-w-sm *:px-4 *:py-2 *:odd:bg-slate-100">
  <li>Arroz</li>
  <li>Feijão</li>
  <li>Farofa</li>
</ul>
```

O `*:` aplica em **todos os filhos diretos**. O `**:` alcança os netos também.

> [!nao] `outline-none` no foco
>
> Quem usa teclado perde o lugar na página. Se for trocar o desenho, use `outline-hidden`, que mantém o contorno no modo de alto contraste, e ponha outro sinal visível.

> [!atencao] Hover no celular
>
> Desde a versão 4, `hover:` só vale em aparelhos com mouse. Um botão de excluir que só aparece no hover **não existe** para quem usa o dedo.
