> [!definicao]
>
> `<search>` marca a **região de busca ou de filtros** da página. Quem usa leitor de tela pode saltar direto para ela.

```html-vivo
<search>
  <form action="/busca">
    <label for="q">Buscar receitas</label>
    <input type="search" id="q" name="q">
    <button>Buscar</button>
  </form>
</search>
```

Visualmente, não muda nada. Ele é parente de `<nav>` e `<main>`: diz **o que é** aquela região.

> [!atencao] Ele não busca sozinho
>
> O `<search>` não substitui o `<form>`. Quem envia o que foi digitado é o formulário, com `action` e `name`.

## Também serve para filtros

```html
<search aria-label="Filtrar produtos">
  <label><input type="checkbox" name="vegano"> Só veganos</label>
  <label><input type="checkbox" name="promocao"> Em promoção</label>
</search>
```

Se a página tem uma busca no topo e filtros no meio, dê um `aria-label` a cada um.

> [!nao] Marcar os resultados
>
> A lista de resultados não vai dentro do `<search>`. Ela é o conteúdo da página, e o lugar dela é o `<main>`.

## Suporte

Funciona em todos os navegadores desde outubro de 2023. Antes, escrevia-se `<form role="search">`, que continua válido.
