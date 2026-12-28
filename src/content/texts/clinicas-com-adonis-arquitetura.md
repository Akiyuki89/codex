> [!definicao]
>
> **Arquitetura limpa** é uma regra sobre quem conhece quem. O que muda pouco, como “uma consulta não pode cruzar com outra”, fica no centro. O que muda muito, como banco e provedor de mensagens, fica na borda e depende do centro. Nunca o contrário.

> [!analogia] A tomada da parede
>
> O liquidificador não sabe se a luz vem de uma usina ou de um painel no telhado. Ele conhece só o **formato da tomada**. Trocar a usina não exige trocar o liquidificador. Aqui, a tomada se chama **porta**.

```animacao
tomada-da-parede-adonisjs
```

## Criar o projeto

```bash
npm create adonisjs@latest clinicas -- --kit=api
cd clinicas
npm install -D @types/better-sqlite3
```

O modelo já traz cadastro, login, tokens e testes. Apague `app/controllers/profile_controller.ts`, que não vamos usar.

No `package.json`, dentro de `imports`, dê apelidos às pastas novas. Em `scripts`, acrescente a medição:

```json package.json
"scripts": {
  "carga": "node --import=@poppinss/ts-exec carga/carga.ts"
},
"imports": {
  "#carga/*": "./carga/*.js",
  "#dominio/*": "./app/dominio/*.js",
  "#casos/*": "./app/casos/*.js",
  "#clinica/*": "./app/clinica/*.js",
  "#adaptadores/*": "./app/adaptadores/*.js"
}
```

Quatro arquivos do modelo ganham poucas linhas. Em `config/database.ts`, logo depois de `useNullAsDefault`:

```ts config/database.ts
pool: {
  afterCreate(conexao: any, pronto: (erro: Error | null, conexao: any) => void) {
    // Quem lê não espera quem escreve. O servidor, o carteiro e o ajudante convivem.
    conexao.pragma('journal_mode = WAL')
    conexao.pragma('synchronous = NORMAL')
    pronto(null, conexao)
  },
```

Sem o modo **WAL**, uma leitura longa faria quem grava esperar. Com ele, o relatório lê enquanto a recepção marca consultas.

Nos outros três:

```ts
// start/env.ts, junto das variáveis do banco
MENSAGEIRO_URL: Env.schema.string.optional({ format: 'url', tld: false }),

// adonisrc.ts, no fim da lista de providers
() => import('#providers/clinicas_provider'),

// start/kernel.ts, ao lado de "auth"
clinica: () => import('#middleware/clinica_middleware'),
```

## As portas

```ts app/casos/portas.ts
import type { Lembrete } from '#dominio/lembrete'

export type NovaConsulta = {
  petId: number
  veterinarioId: number
  dia: string
  hora: string
  minutos: number
  centavos: number
}

/** Tudo o que dá para fazer com a agenda aberta em cima da mesa. */
export interface Mesa {
  guardarConsulta(consulta: NovaConsulta): Promise<number>
  ocupar(consultaId: number, consulta: NovaConsulta, quartos: number[]): Promise<void>
  cancelarConsulta(consultaId: number): Promise<boolean>
  soltarHorarios(consultaId: number): Promise<void>
  criarLembrete(consultaId: number, consulta: NovaConsulta): Promise<void>
  cancelarLembrete(consultaId: number): Promise<void>
  anotar(acao: string, detalhes: object): Promise<void>
}

export abstract class Agenda {
  /** Os passos valem todos juntos. Se um falha, nenhum aconteceu. */
  abstract tudoOuNada<T>(passos: (mesa: Mesa) => Promise<T>): Promise<T>
}

export abstract class FilaDeLembretes {
  abstract pegar(agora: number, quantos: number): Promise<Lembrete[]>
  abstract enviado(id: number): Promise<void>
  abstract tentarDepois(id: number, quando: number, erro: string): Promise<void>
  abstract desistir(id: number, erro: string): Promise<void>
}

export abstract class Mensageiro {
  /** A chave é a mesma em toda repetição, para o provedor reconhecer o que já entregou. */
  abstract enviar(chave: string, telefone: string, texto: string): Promise<void>
}
```

Leia `Mesa` como a mesa da recepção: tudo o que dá para fazer com a agenda aberta na frente. O caso de uso combina esses gestos. Ele não sabe que existe SQL.

São classes abstratas, e não interfaces, por um motivo prático: a interface some quando o TypeScript vira JavaScript. O container do Adonis precisa de algo que ainda exista na hora de montar.

## Quem liga as peças

```ts providers/clinicas_provider.ts
import type { ApplicationService } from '@adonisjs/core/types'
import { Agenda, FilaDeLembretes, Mensageiro } from '#casos/portas'
import { OficinaDeRelatorios } from '#adaptadores/oficina_de_relatorios'
import env from '#start/env'

/** O único lugar que sabe qual peça de verdade atende cada porta. */
export default class ClinicasProvider {
  constructor(protected app: ApplicationService) {}

  register() {
    const { container } = this.app

    container.singleton(Agenda, async () => {
      const { AgendaNoBanco } = await import('#adaptadores/agenda_no_banco')
      return new AgendaNoBanco()
    })
    container.singleton(FilaDeLembretes, async () => {
      const { LembretesNoBanco } = await import('#adaptadores/lembretes_no_banco')
      return new LembretesNoBanco()
    })
    container.singleton(Mensageiro, async () => {
      const { MensageiroHttp, MensageiroNaTela } = await import('#adaptadores/mensageiros')
      const endereco = env.get('MENSAGEIRO_URL')
      return endereco ? new MensageiroHttp(endereco) : new MensageiroNaTela()
    })
    container.singleton(OficinaDeRelatorios, () => {
      const banco = this.app.tmpPath(env.get('DB_DATABASE'))
      return new OficinaDeRelatorios(banco, this.app.tmpPath('relatorios'))
    })
  }

  async ready() {
    if (this.app.getEnvironment() !== 'web') return
    const oficina = await this.app.container.make(OficinaDeRelatorios)
    await oficina.abrir()
  }

  async shutdown() {
    const oficina = await this.app.container.make(OficinaDeRelatorios)
    await oficina.fechar()
  }
}
```

Trocar o provedor de mensagens mexe aqui e em um adaptador. Em desenvolvimento, sem endereço configurado, o lembrete aparece no terminal.

`ready` roda com o servidor de pé, e `shutdown`, quando ele vai desligar. É ali que a oficina de relatórios abre e fecha.

## Erros que não falam HTTP

```ts app/dominio/regra_quebrada.ts
export type Motivo = 'NAO_ENCONTRADO' | 'PEDIDO_INVALIDO' | 'HORARIO_OCUPADO'

export class RegraQuebrada extends Error {
  constructor(
    readonly motivo: Motivo,
    mensagem: string
  ) {
    super(mensagem)
  }
}
```

A regra diz **o motivo**. Quem fala com o navegador escolhe o número:

```ts app/exceptions/handler.ts
import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'
import { RegraQuebrada, type Motivo } from '#dominio/regra_quebrada'

const STATUS: Record<Motivo, number> = {
  NAO_ENCONTRADO: 404,
  PEDIDO_INVALIDO: 422,
  HORARIO_OCUPADO: 409,
}

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction

  async handle(erro: unknown, ctx: HttpContext) {
    if (erro instanceof RegraQuebrada) {
      const { motivo, message } = erro
      return ctx.response.status(STATUS[motivo]).send({ erro: motivo, mensagem: message })
    }
    const { status = 500 } = erro as { status?: number }
    if (status === 404) return ctx.response.notFound({ erro: 'NAO_ENCONTRADO' })
    // O texto de um erro inesperado pode ter nome de tabela ou dado de cliente.
    if (app.inProduction && status >= 500) {
      return ctx.response.status(status).send({ erro: 'ERRO_INTERNO' })
    }
    return super.handle(erro, ctx)
  }

  async report(erro: unknown, ctx: HttpContext) {
    if (erro instanceof RegraQuebrada) return
    return super.report(erro, ctx)
  }
}
```

Olhe o comentário do meio. O texto de um erro inesperado costuma trazer o SQL inteiro. Em produção, ele fica no log.

## As rotas

```ts start/routes.ts
import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

router
  .group(() => {
    router.post('auth/signup', [controllers.NewAccount, 'store'])
    router.post('auth/login', [controllers.AccessTokens, 'store'])

    // Daqui para dentro, toda rota tem uma pessoa e uma clínica.
    router
      .group(() => {
        router.post('account/logout', [controllers.AccessTokens, 'destroy'])

        router.get('pets', [controllers.Cadastros, 'pets'])
        router.get('pets/:id', [controllers.Cadastros, 'pet'])
        router.post('pets', [controllers.Cadastros, 'novoPet'])
        router.post('veterinarios', [controllers.Cadastros, 'novoVeterinario'])
        router.get('auditoria', [controllers.Cadastros, 'auditoria'])

        router.get('consultas', [controllers.Agenda, 'index'])
        router.post('consultas', [controllers.Agenda, 'store'])
        router.delete('consultas/:id', [controllers.Agenda, 'destroy'])

        router.post('relatorios', [controllers.Relatorios, 'store'])
        router.get('relatorios/:id', [controllers.Relatorios, 'show'])
        router.get('relatorios/:id/arquivo', [controllers.Relatorios, 'arquivo'])
      })
      .use([middleware.auth(), middleware.clinica()])
      .where('id', router.matchers.number())
  })
  .prefix('/api/v1')
```

Uma decisão mora na última parte: `auth` e `clinica` estão no **grupo**. Uma rota nova, escrita ali dentro, já nasce protegida. Ninguém precisa lembrar.

## O vigia das fronteiras

```ts tests/unit/fronteiras.spec.ts
import { globSync, readFileSync } from 'node:fs'
import { test } from '@japa/runner'

const RAIZ = new URL('../../app/', import.meta.url)
const ler = (arquivo: string) => readFileSync(new URL(arquivo, RAIZ), 'utf8')
const importados = (arquivo: string) =>
  [...ler(arquivo).matchAll(/from '([^']+)'/g)].map(([, caminho]) => caminho)

test.group('Fronteiras do código', () => {
  test('o domínio não conhece banco, internet nem Adonis', ({ assert }) => {
    for (const arquivo of globSync('dominio/*.ts', { cwd: RAIZ })) {
      for (const caminho of importados(arquivo)) {
        assert.match(caminho, /^(#dominio\/|node:crypto$)/, arquivo)
      }
    }
  })

  test('os casos de uso só conhecem o domínio e as portas', ({ assert }) => {
    for (const arquivo of globSync('casos/*.ts', { cwd: RAIZ })) {
      for (const caminho of importados(arquivo)) {
        assert.match(caminho, /^(#dominio\/|#casos\/|@adonisjs\/core$)/, arquivo)
      }
    }
  })

  test('fora dos adaptadores, ninguém fala com o banco sem passar pelo model', ({ assert }) => {
    const liberados = ['controllers/new_account_controller.ts']
    for (const arquivo of globSync('**/*.ts', { cwd: RAIZ })) {
      if (arquivo.startsWith('adaptadores/') || liberados.includes(arquivo)) continue
      assert.notMatch(ler(arquivo), /services\/db'|Raw\(/, arquivo)
    }
  })
})
```

O teste lê o código como texto. No dia em que alguém importar o banco dentro de uma regra, ele diz o nome do arquivo. O terceiro caso importa ainda mais: fora dos adaptadores, toda busca passa pelo model, e o model sabe de quem são os dados.

> [!nao] Caso de uso para tudo
>
> Cadastrar um pet não tem regra: é validar e gravar. Por isso o controller fala direto com o model. Criar porta, caso e adaptador para isso só espalharia o mesmo código em quatro arquivos.

> [!atencao] O preço das camadas
>
> Marcar uma consulta passa por controller, caso, porta e adaptador. Para uma agenda pessoal, é exagero. Aqui paga o custo, porque a regra é testada em milissegundos e o banco pode mudar sem tocar nela.
