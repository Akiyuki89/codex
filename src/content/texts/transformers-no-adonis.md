> [!definicao]
>
> Um **transformer** é uma classe que transforma um objeto do sistema no **JSON** que vai para fora. Ele diz quais campos saem, com que nome e em que formato.

> [!analogia] O trailer do filme
>
> O trailer não é o filme inteiro. Alguém **escolheu** as cenas que podem aparecer antes da estreia, e deixou o final de fora. Para o cinema há um corte; para o celular, outro mais curto. O filme é o mesmo. O transformer é quem monta o trailer.

```animacao
trailer-do-filme-adonisjs
```

## O problema de devolver o model

`return quarto` funciona. E também devolve **todas** as colunas, inclusive a `margem_de_lucro` que alguém vai criar no mês que vem. O transformer inverte a regra: só sai o que você listou.

## Criar um

```bash
node ace make:transformer quarto
```

```text Saída
DONE:    create app/transformers/quarto_transformer.ts
```

```ts app/transformers/quarto_transformer.ts
import type Quarto from '#models/quarto'
import { BaseTransformer } from '@adonisjs/core/transformers'
import AvaliacaoTransformer from '#transformers/avaliacao_transformer'

export default class QuartoTransformer extends BaseTransformer<Quarto> {
  toObject() {
    return {
      ...this.pick(this.resource, ['id', 'nome', 'capacidade']),
      diaria: this.resource.diariaCentavos / 100,
    }
  }

  comDetalhes() {
    return {
      ...this.toObject(),
      descricao: this.resource.descricao,
      avaliacoes: AvaliacaoTransformer.transform(this.whenLoaded(this.resource.avaliacoes)),
    }
  }
}
```

```ts app/transformers/avaliacao_transformer.ts
import type Avaliacao from '#models/avaliacao'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AvaliacaoTransformer extends BaseTransformer<Avaliacao> {
  toObject() {
    return this.pick(this.resource, ['nota', 'comentario'])
  }
}
```

- `toObject` é o formato padrão, bom para listas.
- `comDetalhes` é uma **variante**: um método seu, com mais campos.
- `this.pick` copia só os nomes da lista. Errou um nome? O TypeScript reclama.
- `this.whenLoaded` põe a relação **se** ela foi carregada. Se não foi, o campo some.

## Usar no controller

O contexto do kit de API tem a função `serialize`:

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'
import QuartoTransformer from '#transformers/quarto_transformer'

export default class QuartosController {
  async index({ serialize }: HttpContext) {
    const quartos = await Quarto.query().where('ativo', true).orderBy('nome').paginate(1, 2)
    return serialize(QuartoTransformer.paginate(quartos.all(), quartos.getMeta()))
  }

  async show({ params, serialize }: HttpContext) {
    const quarto = await Quarto.findOrFail(params.id)
    await quarto.load('avaliacoes')
    return serialize(QuartoTransformer.transform(quarto).useVariant('comDetalhes'))
  }
}
```

```ts start/routes.ts
router.resource('quartos', controllers.Quartos).only(['index', 'show'])
```

```bash
curl http://localhost:3333/quartos/1
```

```json
{
  "data": {
    "id": 1,
    "nome": "Jatobá",
    "capacidade": 2,
    "diaria": 240,
    "descricao": null,
    "avaliacoes": [
      { "nota": 5, "comentario": "Silencioso e limpo." },
      { "nota": 4, "comentario": null }
    ]
  }
}
```

O resultado vem dentro de `data`. É um costume útil: sobra espaço para informações ao lado. Na lista, `GET /quartos` traz também `metadata`, com o total e o número de páginas.

Quem define a caixa `data` é o arquivo `providers/api_provider.ts`, do seu projeto. Para responder sem ela, use `serialize.withoutWrapping(...)`.

> [!nao] O transformer não busca nada
>
> Ele só arruma o que já está na memória. Se a relação não foi carregada com [preload](/conceitos/preload-no-lucid) ou `load`, não há o que mostrar. E isso é bom: nenhuma consulta escondida aparece no meio da lista.

## Profundidade

Uma relação dentro de outra só sai até **um** nível. É uma proteção contra círculos, como quarto → reservas → quarto. Para ir além, peça: `QuartoTransformer.transform(quarto).depth(2)`.

> [!sim] Sempre em API
>
> Mesmo que o transformer só repita três campos. No dia em que a tabela mudar, a sua resposta não muda junto.

> [!nao] Pode dispensar
>
> Em páginas montadas no servidor com Edge, o objeto não sai do servidor. Ali, o model basta.

> [!atencao] Permissões na resposta
>
> A tela precisa saber se mostra o botão “Editar”. Em vez de copiar a regra no front-end, mande a resposta pronta, com um campo como `pode: { editar: true }`. A regra continua num lugar só, nas [policies](/conceitos/policies-do-adonis).
