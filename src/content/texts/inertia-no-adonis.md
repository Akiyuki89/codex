> [!definicao]
>
> O **Inertia** é uma ponte entre o servidor e telas feitas em [React](/conceitos/o-que-e-o-react) ou [Vue](/conceitos/o-que-e-vue). Você escreve rotas e controllers como num site comum. No lugar de uma página `.edge`, o controller escolhe um **componente** e manda os dados dele.

> [!analogia] A TV e os canais
>
> Para ver televisão, você compra o aparelho **uma vez**. Depois, trocar de canal traz só a imagem nova, e não outra TV. A primeira visita traz o aparelho: HTML, React ou Vue. Cada clique traz só o canal: o nome da tela e os dados.

```animacao
tv-e-canais-adonisjs
```

## O controller

O exemplo usa o kit de Vue. No de React, só a tela muda. O transformer e o validador:

```ts app/transformers/quarto_transformer.ts
import type Quarto from '#models/quarto'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class QuartoTransformer extends BaseTransformer<Quarto> {
  toObject() {
    return this.pick(this.resource, ['id', 'nome', 'capacidade'])
  }
}
```

```ts app/validators/quarto.ts
import vine from '@vinejs/vine'

export const criarQuartoValidator = vine.create({
  nome: vine.string().minLength(2),
  capacidade: vine.number().range([1, 8]),
})
```

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'
import QuartoTransformer from '#transformers/quarto_transformer'
import { criarQuartoValidator } from '#validators/quarto'

export default class QuartosController {
  async index({ inertia }: HttpContext) {
    const quartos = await Quarto.query().where('ativo', true).orderBy('nome')
    return inertia.render('quartos/index', { quartos: QuartoTransformer.transform(quartos) })
  }

  async store({ request, response, session }: HttpContext) {
    const dados = await request.validateUsing(criarQuartoValidator)
    await Quarto.create({ ...dados, diariaCentavos: 20000 })
    session.flash('success', 'Quarto criado')
    return response.redirect().toRoute('quartos.index')
  }
}
```

```ts start/routes.ts
router.get('/quartos', [controllers.Quartos, 'index'])
router.post('/quartos', [controllers.Quartos, 'store'])
```

## A tela

O nome `quartos/index` aponta para `inertia/pages/quartos/index.vue`:

```vue inertia/pages/quartos/index.vue
<script setup lang="ts">
import type { Data } from '@generated/data'
import { Form } from '@adonisjs/inertia/vue'

defineProps<{ quartos: Data.Quarto[] }>()
</script>

<template>
  <h1>Quartos</h1>

  <ul>
    <li v-for="quarto in quartos" :key="quarto.id">
      {{ quarto.nome }}, para {{ quarto.capacidade }}
    </li>
  </ul>

  <Form v-slot="{ errors, processing }" route="quartos.store">
    <input name="nome" aria-label="Nome" />
    <span v-if="errors.nome">{{ errors.nome }}</span>
    <input name="capacidade" type="number" aria-label="Pessoas" />
    <button :disabled="processing">Criar</button>
  </Form>
</template>
```

- Os quartos chegam como **props**. Não há `fetch`, nem estado de “carregando”.
- `Data.Quarto` é o tipo gerado a partir do [transformer](/conceitos/transformers-no-adonis). O `Form` recebe o **nome** da rota, descobre o método e cuida do código de segurança.
- Os erros da validação aparecem em `errors`, já com os nomes dos campos do validador.

## Por baixo do capô

A primeira visita traz o HTML completo. Um clique depois, o Inertia manda o cabeçalho `X-Inertia`, e a resposta é outra:

```bash
curl http://localhost:3333/quartos \
  -H 'x-inertia: true' -H "x-inertia-version: $VERSAO"
```

```json Só o canal, sem a TV (campos principais)
{
  "component": "quartos/index",
  "url": "/quartos",
  "version": "e63d321ba0417e2de4d12e6d67d83702",
  "props": {
    "errors": {},
    "preferences": { "theme": "light" },
    "quartos": [
      { "id": 3, "nome": "Araucária", "capacidade": 2 },
      { "id": 2, "nome": "Ipê", "capacidade": 4 },
      { "id": 1, "nome": "Jatobá", "capacidade": 2 }
    ]
  }
}
```

Vem o nome do componente e as props. O navegador troca a tela sem recarregar a página. As props `errors` e `preferences` ninguém pediu no controller: são dados **compartilhados**, definidos em `app/middleware/inertia_middleware.ts`.

Um dado lento não precisa segurar a tela. Com `resumo: inertia.defer(async () => calcular())`, a página abre na hora e busca o resumo em seguida. O `inertia.optional` só busca se a tela pedir.

| | Edge | Inertia | API separada |
| --- | --- | --- | --- |
| Tela feita com | HTML no servidor | React ou Vue | Qualquer coisa |
| API para manter | Não | Não | Sim |
| Aplicativo de celular usa? | Não | Não | Sim |

> [!sim] Bom para
>
> Sistemas ricos em que a mesma equipe cuida do servidor e da tela.

> [!nao] Tudo que está nas props é público
>
> As props vão para o navegador, mesmo as que a tela não mostra. Passe pelo transformer, nunca o model inteiro.

> [!atencao] Ferramenta de busca
>
> No kit, a página nasce no navegador, e alguns robôs veem pouco. Se o site precisa aparecer no Google, ligue o `ssr` em `config/inertia.ts` para as páginas públicas, ou faça só essas em Edge. Os dois convivem no mesmo projeto.
