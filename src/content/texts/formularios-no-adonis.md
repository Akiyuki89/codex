> [!definicao]
>
> Um **formulário** coleta dados na página e manda ao servidor. O trabalho está em três detalhes: provar que o envio partiu do **seu** site, mostrar os erros no lugar certo e não apagar o que a pessoa escreveu.

> [!analogia] A ficha devolvida com um círculo
>
> Você entrega a ficha no balcão. A atendente vê o CPF errado, **circula** o campo e devolve a **mesma** ficha. Ninguém pede para escrever tudo de novo. O Adonis faz isso sozinho quando a [validação](/conceitos/validacao-no-adonis) falha.

```animacao
ficha-com-circulo-adonisjs
```

## As três rotas e o controller

```ts app/validators/quarto.ts
import vine from '@vinejs/vine'

export const criarQuartoValidator = vine.create({
  nome: vine.string().minLength(2).maxLength(60),
  capacidade: vine.number().range([1, 8]),
  diariaCentavos: vine.number().positive(),
})
```

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'
import { criarQuartoValidator } from '#validators/quarto'

export default class QuartosController {
  async index({ session }: HttpContext) {
    return session.flashMessages.get('success', 'Lista de quartos')
  }

  async create({ view }: HttpContext) {
    return view.render('pages/quartos/create')
  }

  async store({ request, response, session }: HttpContext) {
    const dados = await request.validateUsing(criarQuartoValidator)
    const quarto = await Quarto.create(dados)
    session.flash('success', `${quarto.nome} foi criado`)
    return response.redirect().toRoute('quartos.index')
  }
}
```

```ts start/routes.ts
router.resource('quartos', controllers.Quartos).only(['index', 'create', 'store'])
```

Em produção, ponha essas rotas atrás do [login](/conceitos/login-com-sessao-no-adonis).

## A página

```html resources/views/pages/quartos/create.edge
<form action="{{ urlFor('quartos.store') }}" method="POST">
  {{ csrfField() }}

  <label for="nome">Nome</label>
  <input id="nome" name="nome" value="{{ old('nome') || '' }}" />
  @inputError('nome')
    <p class="erro">{{ $messages.join(', ') }}</p>
  @end

  <label for="capacidade">Pessoas</label>
  <input id="capacidade" name="capacidade" value="{{ old('capacidade') || '' }}" />
  @inputError('capacidade')
    <p class="erro">{{ $messages.join(', ') }}</p>
  @end

  <input type="hidden" name="diariaCentavos" value="20000" />
  <button>Salvar</button>
</form>
```

- `csrfField()` cria um campo escondido com um **código secreto** da sua sessão. Um site falso não conhece esse código, e o envio dele é recusado. O [Shield](/conceitos/shield-no-adonis) explica o ataque.
- `old('nome')` traz de volta o que foi digitado.
- `@inputError` só aparece se aquele campo falhou.

## Enviar errado e enviar certo

```bash
curl -L -c pote.txt -b pote.txt http://localhost:3333/quartos \
  -H 'referer: http://localhost:3333/quartos/create' \
  -d "_csrf=$CODIGO" -d nome=C -d capacidade=3 -d diariaCentavos=20000
```

```html O nome ficou curto demais
<form action="/quartos" method="POST">
  <input type='hidden' name='_csrf' value='…'>
  <label for="nome">Nome</label>
  <input id="nome" name="nome" value="C" />
    <p class="erro">The nome field must have at least 2 characters</p>
  <label for="capacidade">Pessoas</label>
  <input id="capacidade" name="capacidade" value="3" />
  <input type="hidden" name="diariaCentavos" value="20000" />
  <button>Salvar</button>
</form>
```

```bash
curl -L -c pote.txt -b pote.txt http://localhost:3333/quartos \
  -d "_csrf=$CODIGO" -d nome=Cedro -d capacidade=3 -d diariaCentavos=20000
```

```text Agora certo
Cedro foi criado
```

A página voltou com o `C` e o `3` ainda lá, e a mensagem embaixo do campo. Você não escreveu nada disso no controller.

## Redirecione depois de gravar

O `store` não devolve uma página, e sim um **redirecionamento**. Se devolvesse a página, o F5 enviaria o formulário outra vez, e nasceriam dois quartos. Com o redirecionamento, o F5 só recarrega a lista.

## Editar e apagar

O HTML só sabe enviar `GET` e `POST`. Para os outros, avise no endereço: `action="/quartos/5?_method=PUT"`. O kit de páginas já vem com `allowMethodSpoofing: true`. E o componente `@form` cuida de tudo:

```html
@form({ route: 'quartos.update', routeParams: [quarto.id] })
  …
@end
```

Ele descobre o método pela rota e já inclui o `csrfField`. Para os campos, o kit tem `@field.root`, `@field.label`, `@input.control` e `@field.error`, que juntos fazem o que escrevemos à mão.

> [!sim] Mensagem ao lado do campo
>
> Quem usa leitor de tela precisa ouvir o erro junto do campo. O componente do kit liga os dois com `aria-describedby`.

> [!nao] Senha não volta
>
> O Adonis só deixa de fora os campos `password` e `password_confirmation`, com esses nomes exatos. Um campo `senha` iria junto para a sessão. Nesse caso, trate o erro você mesmo e use `session.flashExcept(['senha'])`.

> [!atencao] Botão que envia uma vez
>
> Clique duplo cria dois registros. Desabilite o botão ao enviar, e proteja no banco com um índice único. O botão ajuda a pessoa; o índice garante.
