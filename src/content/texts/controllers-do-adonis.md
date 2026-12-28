> [!definicao]
>
> Um **controller** é uma classe com as funções que respondem às rotas de **um assunto**. Cada método é uma ação: listar, mostrar, criar, mudar, apagar.

> [!analogia] As bancadas da oficina
>
> Numa oficina organizada, há a bancada de freios, a de motor e a de pintura. O carro chega e o quadro na parede diz: “freio, bancada 2”. Quem trabalha ali tem as ferramentas daquele serviço à mão. Jogar tudo numa mesa só funciona com um carro por semana. O quadro são as [rotas](/conceitos/rotas-no-adonis), e as bancadas são os controllers.

```animacao
bancadas-da-oficina-adonisjs
```

## Criar

```bash
node ace make:controller quarto
```

```text Saída
DONE:    create app/controllers/quartos_controller.ts
```

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'

export default class QuartosController {
  async index() {
    return Quarto.query().select('id', 'nome').orderBy('id')
  }

  async show({ params }: HttpContext) {
    return Quarto.findOrFail(params.id)
  }

  async store({ request, response }: HttpContext) {
    const quarto = await Quarto.create(request.only(['nome', 'capacidade', 'diariaCentavos']))
    return response.created({ id: quarto.id })
  }

  async destroy({ params, response }: HttpContext) {
    const quarto = await Quarto.findOrFail(params.id)
    await quarto.delete()
    return response.noContent()
  }
}
```

Todo método recebe o [contexto HTTP](/conceitos/contexto-http-no-adonis), e você desmonta só o que precisa.

## Ligar à rota

```ts start/routes.ts
import { controllers } from '#generated/controllers'

router.get('/quartos', [controllers.Quartos, 'index'])
```

O `controllers` é o índice gerado pelo Adonis. A classe `QuartosController` aparece nele como `Quartos`, e o arquivo só é carregado quando alguém pede aquele endereço.

## Uma linha, várias rotas

As ações de um cadastro se repetem em todo projeto. Por isso há nomes combinados e um atalho:

```ts start/routes.ts
router
  .resource('quartos', controllers.Quartos)
  .only(['index', 'show', 'store', 'destroy'])
  .where('id', router.matchers.number())
```

```bash
node ace list:routes
```

```text Saída
METHOD ROUTE .................................................................... HANDLER MIDDLEWARE
GET    /quartos (quartos.index) .............................. #controllers/quartos_cont…
POST   /quartos (quartos.store) .............................. #controllers/quartos_cont…
GET    /quartos/:id (quartos.show) ........................... #controllers/quartos_cont…
DELETE /quartos/:id (quartos.destroy) ........................ #controllers/quartos_cont…
```

Sem o `only`, o `resource` cria as sete:

| Ação | Rota | Para |
| --- | --- | --- |
| `index` | `GET /quartos` | Listar |
| `create` | `GET /quartos/create` | Mostrar o formulário de criação |
| `store` | `POST /quartos` | Gravar um novo |
| `show` | `GET /quartos/:id` | Mostrar um |
| `edit` | `GET /quartos/:id/edit` | Mostrar o formulário de edição |
| `update` | `PUT` ou `PATCH /quartos/:id` | Gravar a mudança |
| `destroy` | `DELETE /quartos/:id` | Apagar |

Numa API, `create` e `edit` não fazem sentido. O `.apiOnly()` tira as duas. Para criar a classe já com os métodos, use `node ace make:controller quarto --api`.

```bash
curl http://localhost:3333/quartos/1
```

```json
{
  "id": 1,
  "nome": "Jatobá",
  "capacidade": 2,
  "diariaCentavos": 24000,
  "ativo": true,
  "descricao": null,
  "createdAt": "2026-12-27T21:35:37.000+00:00",
  "updatedAt": "2026-12-27T21:35:37.000+00:00"
}
```

## Um recurso dentro do outro

`router.resource('quartos.avaliacoes', controllers.Avaliacoes)` cria endereços como `/quartos/:quarto_id/avaliacoes`. O nome da lacuna usa o singular do pai mais `_id`.

## Uma classe para uma ação só

Exportar um relatório não é cadastro de nada. Crie um controller com o método `handle` e ligue sem dizer o nome: `router.post('/relatorio', [controllers.ExportarRelatorio])`.

> [!sim] Controller magro
>
> Ler o pedido, chamar quem sabe fazer, devolver a resposta. Se um método passa de umas 20 linhas, mova a regra para um [serviço](/conceitos/injecao-de-dependencia-no-adonis).

> [!nao] Não guarde estado global
>
> Uma variável fora da classe é dividida entre **todos** os pedidos. Dentro da classe é seguro, porque o Adonis cria um objeto novo a cada pedido.

> [!atencao] Nomes que o inglês estraga
>
> O plural automático segue o inglês. `quarto` vira `quartos`, mas `avaliacao` viraria `avaliacaos_controller.ts`. Escreva já no plural, `avaliacoes`, ou use `--singular` para ele não mexer no nome.
