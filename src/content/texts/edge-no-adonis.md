> [!definicao]
>
> O **Edge** é o motor de páginas do Adonis. Você escreve HTML com **espaços marcados**, e o servidor preenche com os dados antes de enviar. O navegador recebe a página pronta.

> [!analogia] A mala direta
>
> A loja manda a mesma carta a mil clientes: “Olá, ____, seu desconto é de ____”. O texto é um só. O computador preenche os espaços e, para quem não tem desconto, tira o parágrafo. O arquivo `.edge` é a carta. Os dados são a lista de clientes.

```animacao
mala-direta-adonisjs
```

## A primeira página

As páginas moram em `resources/views/pages`:

```html resources/views/pages/quartos/index.edge
<h1>{{ titulo }}</h1>

@if(quartos.length > 2)
  <p>Temos {{ quartos.length }} quartos livres.</p>
@else
  <p>Últimos quartos!</p>
@end

<ul>
  @each(quarto in quartos)
    <li>
      <a href="{{ urlFor('quartos.show', { id: quarto.id }) }}">{{ quarto.nome }}</a>
    </li>
  @else
    <li>Nenhum quarto disponível.</li>
  @end
</ul>

<p>{{ aviso }}</p>
```

```ts start/routes.ts
import Quarto from '#models/quarto'

router
  .get('/quartos', async ({ view }) => {
    const quartos = await Quarto.query().where('ativo', true).orderBy('nome')
    return view.render('pages/quartos/index', {
      titulo: 'Nossos quartos',
      quartos,
      aviso: 'Café incluso <script>alert(1)</script>',
    })
  })
  .as('quartos.index')

router.get('/quartos/:id', ({ params }) => `Quarto ${params.id}`).as('quartos.show')
```

O nome `pages/quartos/index` é o caminho do arquivo, sem a extensão.

```bash
curl http://localhost:3333/quartos
```

```html O que o navegador recebe
<h1>Nossos quartos</h1>
  <p>Temos 3 quartos livres.</p>
<ul>
    <li>
      <a href="/quartos/3">Araucária</a>
    </li>
    <li>
      <a href="/quartos/2">Ipê</a>
    </li>
    <li>
      <a href="/quartos/1">Jatobá</a>
    </li>
</ul>
<p>Café incluso &lt;script&gt;alert(1)&lt;/script&gt;</p>
```

Olhe a última linha. O `<script>` virou texto inofensivo. As chaves duplas **sempre** fazem isso, e é o que impede o ataque chamado [XSS](/conceitos/seguranca-no-vue).

> [!nao] Três chaves
>
> `{{{ valor }}}` mostra o HTML como veio. Use só com HTML que **você** gerou. Com um texto de usuário, é uma porta aberta.

## O vocabulário

| Você escreve | Faz |
| --- | --- |
| `{{ nome.toUpperCase() }}` | Mostra o resultado de qualquer expressão |
| `@if` … `@elseif` … `@else` … `@end` | Escolhe um trecho |
| `@each(item in lista)` … `@end` | Repete; o `@else` vale para lista vazia |
| `@let(total = 3 * 2)` | Cria uma variável |
| `@include('partials/rodape')` | Cola outro arquivo |
| `{{-- anotação --}}` | Comentário que não vai para o navegador |
| `{{ inspect(quarto) }}` | Mostra um objeto inteiro, para depurar |

O Edge é JavaScript por dentro. Não há uma linguagem nova para aprender: o que vale numa expressão JavaScript vale nas chaves. O comando com `@` precisa estar **sozinho na linha**.

Alguns nomes já estão disponíveis em toda página: `urlFor`, `request`, `auth`, `config`, `flashMessages` e `csrfField`.

## CSS e JavaScript

O kit usa o **Vite**, que junta e atualiza os arquivos de estilo e de script. Na página, uma linha basta:

```html resources/views/pages/exemplo.edge
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Pousada</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
  </head>
  <body>
    <h1>Bem-vindo</h1>
  </body>
</html>
```

```ts start/routes.ts
router.on('/exemplo').render('pages/exemplo')
```

```bash
curl http://localhost:3333/exemplo | grep stylesheet
```

```html Depois do build
<link rel="stylesheet" href="/assets/app-D915IVT4.css"/>
```

Em desenvolvimento, a mudança no CSS aparece sem recarregar. No build, os arquivos ganham um código no nome, e o navegador pode guardá-los por muito tempo. Para uma imagem, use `asset('resources/images/quarto.jpg')`.

Arquivos que não passam pelo Vite, como `robots.txt`, ficam em `public/`.

> [!sim] Edge resolve
>
> Sites, blogs, painéis, sistemas de cadastro. Menos código, página rápida, funciona sem JavaScript.

> [!nao] Edge não resolve
>
> Uma tela com muito arrastar, desenhar e atualizar na hora. Aí entra o [Inertia](/conceitos/inertia-no-adonis).

> [!atencao] Conta fora da página
>
> Se a expressão passou de uma linha, faça no controller ou no model. A página fica legível, e a conta ganha um teste.
