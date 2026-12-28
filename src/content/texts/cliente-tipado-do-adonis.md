> [!definicao]
>
> O **Tuyau** é um cliente HTTP que conhece as **suas** rotas. Você chama `cliente.api.quartos.index()` e o editor já sabe o que mandar e o que volta, sem escrever um tipo sequer.

> [!analogia] O mapa que se atualiza
>
> Com o mapa de papel, a rua fecha e você só descobre na frente do bloqueio. Com o mapa do celular, a rua fecha e o caminho muda **antes** de você sair. O registro de rotas é esse mapa. O servidor mudou, o seu código avisa na hora de compilar.

```animacao
mapa-que-se-atualiza-adonisjs
```

## De onde vêm os tipos

**Do servidor até a tela**

```fluxo
Você escreve a rota, o validador e o controller
O Adonis gera o registro em .adonisjs/client
O front-end importa o registro
O editor completa nomes, parâmetros e respostas
```

Nos kits oficiais, tudo isso já vem ligado, no gancho `generateRegistry` do `adonisrc.ts`. O registro se atualiza enquanto o `npm run dev` está aberto, ou com `node ace codegen`.

## O lado do servidor

Nada de especial. O que importa é usar `request.validateUsing` e devolver o valor:

```ts app/validators/busca.ts
import vine from '@vinejs/vine'

export const buscaValidator = vine.create({
  pessoas: vine.number().min(1).max(8).optional(),
})
```

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'
import { buscaValidator } from '#validators/busca'

export default class QuartosController {
  async index({ request }: HttpContext) {
    const { pessoas = 1 } = await request.validateUsing(buscaValidator)
    const quartos = await Quarto.query().where('capacidade', '>=', pessoas).orderBy('nome')
    return quartos.map(({ id, nome }) => ({ id, nome }))
  }

  async show({ params, response }: HttpContext) {
    const quarto = await Quarto.find(params.id)
    if (!quarto) return response.notFound({ motivo: 'quarto_inexistente' })
    return response.ok({ id: quarto.id, nome: quarto.nome })
  }
}
```

```ts start/routes.ts
router.get('/quartos', [controllers.Quartos, 'index'])
router.get('/quartos/:id', [controllers.Quartos, 'show'])
```

## O lado do cliente

O projeto se chama `pousada`, e o `package.json` do kit exporta o registro em `pousada/registry`. O front-end faz assim:

```ts cliente.ts
import { createTuyau } from '@tuyau/core/client'
import { registry } from 'pousada/registry'

const cliente = createTuyau({ baseUrl: 'http://localhost:3333', registry })

const quartos = await cliente.api.quartos.index({ query: { pessoas: 3 } })
for (const quarto of quartos) console.log(quarto.id, quarto.nome)

const [quarto, erro] = await cliente.api.quartos.show({ params: { id: 99 } }).safe()

if (erro?.isStatus(404)) {
  console.log('Não achei:', erro.response.motivo)
} else if (quarto) {
  console.log(quarto.nome)
}
```

```text Saída
2 Ipê
4 Pitanga
Não achei: quarto_inexistente
```

Repare no que o editor sabe:

- `quartos` é uma lista com `id` e `nome`, porque o controller devolve isso.
- `pessoas` é número e opcional, porque o validador diz isso.
- Dentro do `isStatus(404)`, existe `motivo`. Fora dele, não.

Sem o `.safe()`, um erro é lançado, como em qualquer chamada. Para erros de formulário, há `erro.isValidationError()`, com a lista de campos.

## A rede de proteção

Agora alguém troca `nome` por `titulo` no controller e esquece a tela:

```bash
npx tsc --noEmit
```

```text O erro aponta para o cliente
cliente.ts(7,61): error TS2339: Property 'nome' does not exist on type '{ id: number; titulo: string; }'.
```

O erro apareceu no arquivo da **tela**, antes de publicar. Sem isso, a lista ficaria em branco para o usuário.

## Quando dá para usar

| Situação | Serve? |
| --- | --- |
| Inertia, tudo num projeto | Sim, já configurado no kit |
| API e front-end no mesmo repositório | Sim, com o kit de API em monorepo |
| Aplicativo em outra linguagem, API pública | Não: publique uma documentação OpenAPI |

> [!nao] Um registro velho
>
> Se o autocompletar mostra uma rota que não existe mais, rode `node ace codegen`. No monorepo, use a mesma versão do `@tuyau/core` dos dois lados.

> [!sim] Combine com transformers
>
> Com um [transformer](/conceitos/transformers-no-adonis), o tipo aparece com nome: `Data.Quarto`. Os componentes da tela usam esse nome, e não uma cópia.

> [!atencao] Tipo não é tranca
>
> O TypeScript confere o **seu** código. Ele não existe quando o sistema está rodando, e qualquer pessoa pode chamar a API com `curl`. Continue validando tudo no servidor.
