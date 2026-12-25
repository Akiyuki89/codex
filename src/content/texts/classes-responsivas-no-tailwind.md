> [!analogia] A roupa em camadas
>
> Você sai de camiseta (**celular**). Esfriou, põe um casaco (`md:`). Esfriou mais, um cachecol (`lg:`). A camiseta continua por baixo: cada camada só **acrescenta**.

```animacao
tw-mobile-first
```

```html-vivo tailwind redimensionar
<div class="grid grid-cols-1 gap-3 text-center text-white sm:grid-cols-2
  md:grid-cols-4">
  <div class="rounded-md bg-emerald-700 p-4">1</div>
  <div class="rounded-md bg-emerald-700 p-4">2</div>
  <div class="rounded-md bg-emerald-700 p-4">3</div>
  <div class="rounded-md bg-emerald-700 p-4">4</div>
</div>
```

Lê-se: **uma** coluna. De `sm` para cima, **duas**. De `md` para cima, **quatro**.

## O erro clássico

```html
<!-- Errado: "sm" não é "celular" -->
<p class="sm:text-center">

<!-- Certo: centralizado no celular, à esquerda a partir de sm -->
<p class="text-center sm:text-left">
```

## Mostrar e esconder

```html
<nav class="hidden md:flex">menu completo</nav>
<button class="md:hidden">Abrir menu</button>
```

> [!atencao] Escondido ainda foi baixado
>
> O `hidden` tira da tela e do leitor de tela, mas o HTML e as imagens podem vir do mesmo jeito. Não mande duas páginas inteiras para mostrar uma.

> [!sim] Antes de colocar um prefixo
>
> `flex-wrap`, `max-w-*` e `auto-fit` já resolvem muita coisa sem nenhum `md:`.
