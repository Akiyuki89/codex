> [!definicao]
>
> **Dependência** é algo de que uma classe precisa: outra classe, um serviço. **Injeção de dependência** é recebê-la pronta, em vez de criá-la. No Adonis, quem monta e entrega é o **contêiner**, uma espécie de almoxarife do sistema.

> [!analogia] A assistente do dentista
>
> “Espelho.” E o espelho aparece na mão dele. O dentista não abre gavetas nem lava nada: ele **diz do que precisa**, e trabalha. No treino, a assistente pode entregar um instrumento de plástico, e ele faz os mesmos gestos.

```animacao
assistente-do-dentista-adonisjs
```

## Sem e com

Sem injeção, cada controller escreveria `new Reservas(new Precos())`. No dia em que `Precos` precisasse de mais alguma coisa, você mudaria todos eles.

Com injeção, cada classe diz só o que ela usa:

```ts app/services/precos.ts
export default class Precos {
  total(noites: number, diariaCentavos: number) {
    return noites * diariaCentavos
  }
}
```

```ts app/services/reservas.ts
import { inject } from '@adonisjs/core'
import Precos from '#services/precos'
import Quarto from '#models/quarto'

@inject()
export default class Reservas {
  constructor(private precos: Precos) {}

  async orcar(quartoId: number, noites: number) {
    const quarto = await Quarto.findOrFail(quartoId)
    return { quarto: quarto.nome, total: this.precos.total(noites, quarto.diariaCentavos) }
  }
}
```

```ts app/controllers/orcamentos_controller.ts
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import Reservas from '#services/reservas'

@inject()
export default class OrcamentosController {
  constructor(private reservas: Reservas) {}

  async show({ params }: HttpContext) {
    return this.reservas.orcar(params.id, 3)
  }
}
```

```ts start/routes.ts
router.get('/orcamento/:id', [controllers.Orcamentos, 'show'])
```

```bash
curl http://localhost:3333/orcamento/2
```

```json Resposta
{ "quarto": "Ipê", "total": 114000 }
```

Ninguém escreveu `new`. O contêiner viu que o controller pede `Reservas`, que por sua vez pede `Precos`. Criou os dois, na ordem certa.

## Só em um método

Se só uma ação precisa, ponha o `@inject()` **no método**. O contexto vem primeiro, e o resto depois: `async show({ params }: HttpContext, reservas: Reservas)`.

## Onde funciona

| Classe | Construtor | Método |
| --- | --- | --- |
| Controllers | Sim | Sim |
| Middleware e policies | Sim | Não |
| Listeners | Sim | Só o `handle` |
| Comandos Ace | Não | Sim, o `run` e os irmãos dele |

Nas suas próprias classes, peça ao contêiner:

```ts rascunho.ts
import app from '@adonisjs/core/services/app'
import Reservas from '#services/reservas'

const reservas = await app.container.make(Reservas)
console.log(await reservas.orcar(1, 2))
```

```text Saída
{ quarto: 'Jatobá', total: 48000 }
```

Um `new Reservas()` à mão pularia o contêiner, e o `precos` chegaria vazio.

> [!nao] O `import type` quebra tudo
>
> O contêiner lê o tipo do construtor **em tempo de execução**. Com `import type`, o TypeScript apaga a importação, e ele não sabe o que entregar. Alguns editores trocam sozinhos ao salvar. Se a injeção falhou, olhe primeiro a linha do import.

## Os serviços prontos

Você já usa o contêiner sem notar. Esta linha não importa uma classe, e sim um **objeto pronto**, montado pelo Adonis ao ligar:

```ts app/services/exemplo.ts
import router from '@adonisjs/core/services/router'
import hash from '@adonisjs/core/services/hash'
import db from '@adonisjs/lucid/services/db'

export const prontos = { router, hash, db }
```

São os *container services*: um atalho para o que os [providers](/conceitos/providers-do-adonis) registraram. Use sem culpa. A injeção vale mais para as **suas** classes, sobretudo as que falam com o mundo de fora.

> [!sim] Quando vale a pena
>
> Se a classe conversa com um serviço de pagamento, de e-mail ou de mapas, injete: no teste, você entrega uma [versão falsa](/conceitos/fakes-no-adonis). Uma função que só faz conta pode ser importada e pronto.

> [!atencao] Peça pelo papel, e não pela pessoa
>
> O construtor pode pedir uma **classe abstrata**, como `Pagamento`. Um provider diz qual entregar: a do banco A ou a do B. Interface não serve, porque o TypeScript a apaga. É o padrão [adapter](/conceitos/adapter) com ajuda do contêiner.
