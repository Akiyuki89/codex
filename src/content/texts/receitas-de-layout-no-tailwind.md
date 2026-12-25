> [!analogia] O caderno de receitas
>
> Ninguém inventa o arroz toda semana. Estes são os arrozes do layout: aprenda uma vez e ajuste o tempero.

## Conteúdo centralizado

```html
<main class="mx-auto max-w-5xl px-4 sm:px-6">...</main>
```

`max-w` limita, `mx-auto` centraliza e `px` não deixa o texto encostar na borda do celular.

## Rodapé sempre no fim

```html
<body class="flex min-h-dvh flex-col">
  <header>...</header>
  <main class="grow">...</main>
  <footer>...</footer>
</body>
```

## Barra lateral

```html-vivo tailwind redimensionar
<div class="grid gap-3 sm:grid-cols-[10rem_1fr]">
  <aside class="rounded-md bg-slate-900 p-4 text-white">Menu</aside>
  <main class="rounded-md bg-slate-100 p-4">
    Conteúdo. No celular, o menu fica em cima.
  </main>
</div>
```

## Cartões com o botão alinhado

```html-vivo tailwind
<div class="grid grid-cols-2 gap-4">
  <article class="flex flex-col rounded-lg border border-slate-300 p-4">
    <h3 class="font-bold">Básico</h3>
    <p class="mt-1 mb-4">Para começar.</p>
    <button class="mt-auto rounded-md bg-emerald-700 py-2 text-white">Assinar</button>
  </article>
  <article class="flex flex-col rounded-lg border border-slate-300 p-4">
    <h3 class="font-bold">Completo</h3>
    <p class="mt-1 mb-4">Para o time inteiro, com relatórios, suporte e histórico.</p>
    <button class="mt-auto rounded-md bg-emerald-700 py-2 text-white">Assinar</button>
  </article>
</div>
```

O `mt-auto` empurra o botão para o fundo, e os dois ficam na mesma linha.

## Texto sobre imagem

```html-vivo tailwind
<div class="relative overflow-hidden rounded-xl bg-linear-to-br from-sky-600
  to-violet-800">
  <div class="absolute inset-0 bg-linear-to-t from-black/70 to-transparent"></div>
  <p class="relative px-5 pt-24 pb-5 text-xl font-bold text-white">
    O véu escuro garante a leitura
  </p>
</div>
```

> [!sim] Troque o fundo por uma foto
>
> Coloque um `<img class="absolute inset-0 size-full object-cover" alt="">` antes do véu. O `object-cover` preenche sem esticar.
