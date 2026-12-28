> [!definicao]
>
> Um **service provider** é uma classe que o Adonis chama ao ligar, para preparar alguma coisa. É por ela que o Lucid, a sessão e o e-mail entram no seu projeto. Você também pode criar as suas.

> [!analogia] Os instaladores da casa nova
>
> Antes da mudança, vêm o eletricista, o encanador e o homem do gás. Primeiro cada um **traz as suas peças**. Só depois **ligam e testam**, porque o chuveiro precisa da água **e** da luz. Quando você chega com as malas, abre a torneira e funciona.

```animacao
instaladores-da-casa-nova-adonisjs
```

## Os que já estão lá

A lista fica no `adonisrc.ts`. Quando você roda `node ace add`, é ali que o pacote se inscreve. A ordem importa: quem depende vem depois.

## Um provider seu

A pousada consulta a previsão do tempo por um serviço de fora. O cliente precisa de um endereço que vem da configuração, então o contêiner não sabe montá-lo sozinho:

```ts app/services/clima.ts
export default class Clima {
  consultas = 0

  constructor(private endereco: string) {}

  previsao(cidade: string) {
    this.consultas++
    return `${this.endereco}/${encodeURIComponent(cidade)}`
  }
}
```

```bash
node ace make:provider clima --register
```

```text Saída
DONE:    create providers/clima_provider.ts
DONE:    update adonisrc.ts file
```

```ts providers/clima_provider.ts
import type { ApplicationService } from '@adonisjs/core/types'
import Clima from '#services/clima'

export default class ClimaProvider {
  constructor(protected app: ApplicationService) {}

  register() {
    this.app.container.singleton(Clima, () => {
      return new Clima(this.app.config.get('clima.endereco'))
    })
  }
}
```

```ts config/clima.ts
import env from '#start/env'

export default {
  endereco: env.get('APP_URL') + '/clima',
}
```

Agora qualquer classe pode pedir um `Clima` no construtor, ou assim:

```ts rascunho.ts
import app from '@adonisjs/core/services/app'
import Clima from '#services/clima'

const um = await app.container.make(Clima)
const dois = await app.container.make(Clima)

console.log(um.previsao('Gramado'))
console.log('é o mesmo?', um === dois, '| consultas:', dois.consultas)
```

```text Saída
http://localhost:3333/clima/Gramado
é o mesmo? true | consultas: 1
```

| Método | O contêiner entrega |
| --- | --- |
| `singleton` | Sempre o **mesmo** objeto. Bom para conexões e contadores |
| `bind` | Um **novo** a cada pedido |
| `bindValue` | Um valor que já existe |

A função só roda quando alguém pede pela primeira vez. Se ninguém usar o clima, nada é criado.

## Cada coisa na sua hora

| Método | Quando | Use para |
| --- | --- | --- |
| `register` | Primeiro de todos | Só inscrever no contêiner. Não pode ser `async` |
| `boot` | Todos já se inscreveram | Estender o framework, usar os outros |
| `start` | Antes das rotas | Criar rotas do seu pacote |
| `ready` | O servidor já atende | Avisar, ligar uma conexão extra |
| `shutdown` | Ao desligar | Fechar o que você abriu |

> [!nao] Usar outro serviço no register
>
> Ele pode ainda não existir: é o encanador ligando o chuveiro sem luz. Deixe para o `boot`.

## Estender o que já existe

No `boot` dá para acrescentar um método a uma classe do Adonis. Chama-se **macro**:

```ts providers/resposta_provider.ts
import { HttpResponse } from '@adonisjs/core/http'

declare module '@adonisjs/core/http' {
  interface HttpResponse {
    sucesso(dados: unknown): void
  }
}

export default class RespostaProvider {
  boot() {
    HttpResponse.macro('sucesso', function (this: HttpResponse, dados) {
      this.ok({ sucesso: true, dados })
    })
  }
}
```

Em qualquer rota, `response.sucesso('sol')` responde `{"sucesso":true,"dados":"sol"}`. O `declare module` conta a novidade ao TypeScript. Sem ele, funciona, mas o editor reclama.

> [!sim] Preciso mesmo de um?
>
> Se é só uma função, importe. Se é código que roda ao ligar e registra rotas ou eventos, um arquivo em `start/` basta. O provider é para o que **precisa ser montado** ou para o que vai virar um pacote.

> [!atencao] Nem todo ambiente precisa
>
> Um provider pode valer só para alguns: `{ file: () => import('#providers/clima_provider'), environment: ['web'] }`. Assim os comandos Ace ligam mais rápido, sem carregar o que não usam.
