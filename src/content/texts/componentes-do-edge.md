> [!definicao]
>
> Um **componente** é um pedaço de página reutilizável, guardado em `resources/views/components`. Ele recebe valores, as **props**, e pode ter espaços abertos, os **slots**.

> [!analogia] O porta-retratos
>
> A moldura é sempre a mesma. A foto, quem põe é você. Você ainda escolhe a cor da moldura e escreve a legenda embaixo. A moldura é o componente. A cor é uma **prop**. O lugar da foto é o **slot**.

```animacao
porta-retratos-adonisjs
```

## Um cartão

```html resources/views/components/cartao.edge
<article {{ $props.except(['titulo']).merge({ class: ['cartao'] }).toAttrs() }}>
  <h2>{{ $props.get('titulo') }}</h2>
  {{{ await $slots.main() }}}

  @if($slots.rodape)
    <footer>{{{ await $slots.rodape() }}}</footer>
  @end
</article>
```

- `$props.get('titulo')` lê um valor.
- `$slots.main()` é o conteúdo que quem usou escreveu dentro.
- `$slots.rodape` é um segundo espaço, com nome. Pode faltar.
- `toAttrs()` transforma o **resto** das props em atributos do HTML. Quem usa pode passar `id` ou outra classe sem você prever.

As três chaves aqui são seguras: o conteúdo veio de outro arquivo `.edge`, que já protegeu os valores.

## O layout

Um layout é um componente do tamanho da página:

```html resources/views/components/layouts/pousada.edge
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>{{ $props.get('titulo') }} | Pousada</title>
  </head>
  <body>
    <nav><a href="/">Início</a></nav>
    <main>
      {{{ await $slots.main() }}}
    </main>
  </body>
</html>
```

## Usar os dois

O nome do arquivo vira o comando. Pasta vira ponto:

```html resources/views/pages/quartos/show.edge
@layouts.pousada({ titulo: quarto.nome })
  @cartao({ titulo: quarto.nome, id: 'quarto', class: 'destaque' })
    <p>Cabem {{ quarto.capacidade }} pessoas.</p>

    @slot('rodape')
      <a href="/quartos">Ver todos</a>
    @end
  @end
@end
```

```ts start/routes.ts
import Quarto from '#models/quarto'

router.get('/quartos/:id', async ({ params, view }) => {
  const quarto = await Quarto.findOrFail(params.id)
  return view.render('pages/quartos/show', { quarto })
})
```

```bash
curl http://localhost:3333/quartos/2
```

```html A página montada
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Ipê | Pousada</title>
  </head>
  <body>
    <nav><a href="/">Início</a></nav>
    <main>
      <article class="cartao destaque" id="quarto">
  <h2>Ipê</h2>
      <p>Cabem 4 pessoas.</p>
    <footer>      <a href="/quartos">Ver todos</a></footer>
</article>
    </main>
  </body>
</html>
```

O `id="quarto"` e a classe `destaque` foram parar na moldura, junto com a classe `cartao`.

| Arquivo em `components/` | Como usar |
| --- | --- |
| `cartao.edge` | `@cartao()` … `@end` |
| `layouts/pousada.edge` | `@layouts.pousada()` … `@end` |
| `aviso_grande.edge` | `@avisoGrande()` … `@end` |
| `menu/index.edge` | `@menu()` … `@end` |
| Sem conteúdo | `@!cartao({ titulo: 'Oi' })`, sem `@end` |

O kit já traz uma coleção: `@form`, `@field.root`, `@input.control`, `@button`, `@alert.root`. Abra os arquivos. Eles são **seus**, e podem mudar.

## Erro comum: a variável que não chega

O componente **não enxerga** as variáveis da página. Se o `cartao` precisa do quarto, passe: `@cartao({ quarto })`. É de propósito: assim dá para usar o componente em qualquer página sem surpresa.

Já o conteúdo do slot enxerga, porque foi escrito na página. Repare no `quarto.capacidade` acima.

> [!sim] Quando criar
>
> O mesmo trecho apareceu na terceira página, ou tem um detalhe fácil de esquecer, como o atributo de acessibilidade.

> [!nao] Quando não criar
>
> Um componente com quinze props para cobrir todos os casos. Dois componentes menores leem melhor.

> [!atencao] include ou componente?
>
> O `@include` cola um arquivo e enxerga tudo da página. Serve para partir uma página grande em pedaços. O componente é uma peça independente. Na dúvida, componente.
