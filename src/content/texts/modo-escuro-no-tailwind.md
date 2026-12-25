> [!analogia] As luzes do carro
>
> O **automático** acende quando escurece: é o `dark:` padrão, que segue o sistema. O **botão** deixa o motorista decidir. Muitos carros têm os dois.

## Seguindo o sistema

```html-vivo tailwind
<div class="rounded-xl bg-white p-5 text-slate-900 ring-1 ring-slate-300
  dark:bg-slate-900 dark:text-slate-100">
  Eu sigo a configuração do seu sistema.
</div>
```

## Com um botão

Uma linha troca a regra do `dark:`:

```html-vivo tailwind
<div class="rounded-xl bg-white p-5 text-slate-900 ring-1 ring-slate-300
  dark:bg-slate-900 dark:text-slate-100">Fora</div>

<div data-tema="escuro" class="mt-3">
  <div class="rounded-xl bg-white p-5 text-slate-900 ring-1 ring-slate-300
    dark:bg-slate-900 dark:text-slate-100">Dentro de data-tema="escuro"</div>
</div>
```

```css-vivo
@import "tailwindcss";

@custom-variant dark (&:where([data-tema=escuro], [data-tema=escuro] *));
```

No projeto, o atributo vai no `<html>`:

```js
document.documentElement.dataset.tema = "escuro";
localStorage.setItem("tema", "escuro");
```

### Sem piscar

Leia a escolha **antes** de a página aparecer, com um script pequeno no `<head>`:

```html
<script>
  const salvo = localStorage.getItem("tema");
  const sistema = matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
  document.documentElement.dataset.tema = salvo ?? sistema;
</script>
```

> [!atencao] Campos e rolagem ficaram brancos?
>
> São desenhados pelo navegador. Avise-o com `scheme-light dark:scheme-dark` no `<html>`.

> [!sim] Cansou de escrever `dark:` em tudo?
>
> Dê nomes às cores e troque o valor em um lugar só. É o assunto de [Tokens](/conceitos/tokens-no-tailwind).
