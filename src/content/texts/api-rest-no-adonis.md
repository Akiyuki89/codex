> [!definicao]
>
> Uma **API REST** é um conjunto de endereços que outros programas usam para ler e mudar os seus dados. Cada **recurso**, como quartos, tem um endereço. O método HTTP diz a ação.

> [!analogia] As placas de trânsito
>
> Você dirige numa cidade em que nunca esteve. Mesmo assim, sabe o que é a placa vermelha de oito lados. Ninguém precisou explicar. O REST é esse acordo: quem já usou uma API adivinha a sua. `GET /quartos` lista, `POST /quartos` cria.

```animacao
placas-de-transito-adonisjs
```

## O validador

```ts app/validators/quarto.ts
import vine from '@vinejs/vine'

const quarto = vine.object({
  nome: vine.string().minLength(2).maxLength(60),
  capacidade: vine.number().withoutDecimals().range([1, 8]),
  diariaCentavos: vine.number().withoutDecimals().positive(),
})

export const criarQuartoValidator = vine.create(quarto)
export const editarQuartoValidator = vine.create(quarto.partial())
```

O `partial()` torna tudo opcional. É o que o `PATCH` precisa: mande só o que muda.

## O controller

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'
import QuartoTransformer from '#transformers/quarto_transformer'
import { criarQuartoValidator, editarQuartoValidator } from '#validators/quarto'

export default class QuartosController {
  async index({ serialize }: HttpContext) {
    const quartos = await Quarto.query().where('ativo', true).orderBy('nome')
    return serialize(QuartoTransformer.transform(quartos))
  }

  async store({ request, response, serialize }: HttpContext) {
    const dados = await request.validateUsing(criarQuartoValidator)
    const quarto = await Quarto.create(dados)
    response.status(201)
    return serialize(QuartoTransformer.transform(quarto))
  }

  async show({ params, serialize }: HttpContext) {
    const quarto = await Quarto.findOrFail(params.id)
    return serialize(QuartoTransformer.transform(quarto))
  }

  async update({ params, request, serialize }: HttpContext) {
    const quarto = await Quarto.findOrFail(params.id)
    const dados = await request.validateUsing(editarQuartoValidator)
    await quarto.merge(dados).save()
    return serialize(QuartoTransformer.transform(quarto))
  }

  async destroy({ params, response }: HttpContext) {
    const quarto = await Quarto.findOrFail(params.id)
    await quarto.delete()
    return response.noContent()
  }
}
```

Não há `if` para erro. O [validador](/conceitos/validacao-no-adonis) responde 422, o `findOrFail` responde 404, e o [transformer](/conceitos/transformers-no-adonis) decide o que sai.

## As rotas

```ts start/routes.ts
import { middleware } from '#start/kernel'

router
  .resource('quartos', controllers.Quartos)
  .apiOnly()
  .where('id', router.matchers.number())
  .use(['store', 'update', 'destroy'], [middleware.auth(), middleware.cargo({ cargo: 'gerente' })])
```

Uma instrução cria as cinco rotas. O `apiOnly` tira as duas de formulário, `create` e `edit`. O `use` protege só as que escrevem: o `auth` vem no kit, e o `cargo` é o do artigo de [middleware](/conceitos/middleware-do-adonis).

## Testar o ciclo

```bash
TOKEN=$(curl http://localhost:3333/api/v1/auth/login \
  -d email=ana@pousada.test -d password=so-para-treino |
  node -p 'JSON.parse(require("fs").readFileSync(0)).data.token')

curl -w '%{http_code}\n' http://localhost:3333/quartos \
  -H "authorization: Bearer $TOKEN" \
  -d nome=Cedro -d capacidade=3 -d diariaCentavos=27000

curl -w '%{http_code}\n' -X PATCH http://localhost:3333/quartos/5 \
  -H "authorization: Bearer $TOKEN" -d capacidade=20

curl -w '%{http_code}\n' -X DELETE http://localhost:3333/quartos/5 \
  -H "authorization: Bearer $TOKEN"

curl -w '%{http_code}\n' -X DELETE http://localhost:3333/quartos/1
```

```text Saída
{"data":{"id":5,"nome":"Cedro","capacidade":3,"diariaCentavos":27000}}  201
{"errors":[{"message":"The capacidade field must be between 1 and 8","rule":"range","field":"capacidade","meta":{"min":1,"max":8}}]}  422
204
{"errors":[{"message":"Unauthorized access"}]}  401
```

Criou, recusou a capacidade absurda, apagou e barrou quem não se identificou. O login com token está em [tokens de acesso](/conceitos/tokens-de-acesso-no-adonis).

> [!sim] Mantenha o molde
>
> Todo método do controller na mesma ordem: validar, agir, responder. Quem abre um arquivo novo já sabe onde olhar.

> [!nao] Verbo no endereço
>
> `POST /quartos/5/desativar` até passa, quando a ação não é um CRUD. Mas `GET /apagarQuarto?id=5` é um perigo: robôs seguem links, e apagam.

> [!atencao] Versão desde o começo
>
> O kit põe tudo em `/api/v1`. Quando um aplicativo instalado em mil celulares depende de um formato, você não pode mudá-lo. Cria o `/api/v2` ao lado e aposenta o antigo com calma.
