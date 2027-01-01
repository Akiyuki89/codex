> [!definicao]
>
> Este caso junta tudo em um projeto só: uma **API em NestJS** com testes, a primeira análise, uma novidade que **reprova** e o conserto que a faz passar. Todas as saídas são de uma execução de verdade.

> [!analogia] A casa nova e o puxadinho
>
> A vistoria aprovou a casa nova. Meses depois alguém constrói um **puxadinho** no fim de semana, sem projeto. A casa continua boa, e a vistoria reprova mesmo assim, porque olha **o que é novo**. Ninguém manda derrubar a casa: manda arrumar o puxadinho.

```animacao
casa-e-puxadinho-sonar
```

## A casa: uma API que abre ordens de serviço

```arvore
oficina-api
  src
    main.ts
    app.module.ts
    ordens.controller.ts
    ordens.service.ts
    ordens.spec.ts
  tsconfig.json
  vitest.config.ts
  sonar-project.properties
```

```ts src/ordens.service.ts
import { Injectable, NotFoundException } from '@nestjs/common'

export interface Ordem { id: number; placa: string; horas: number }

@Injectable()
export class OrdensService {
  private readonly ordens: Ordem[] = []

  abrir(placa: string, horas: number): Ordem {
    const ordem = { id: this.ordens.length + 1, placa, horas }
    this.ordens.push(ordem)
    return ordem
  }

  buscar(id: number): Ordem {
    const ordem = this.ordens.find((o) => o.id === id)
    if (!ordem) throw new NotFoundException(`ordem ${id} não existe`)
    return ordem
  }
}
```

```ts src/ordens.controller.ts
import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common'
import { IsNumber, IsPositive, Matches } from 'class-validator'
import { OrdensService } from './ordens.service.js'

export class AbrirOrdem {
  @Matches(/^[A-Z]{3}\d[A-Z\d]\d{2}$/) placa: string
  @IsNumber() @IsPositive() horas: number
}

@Controller('ordens')
export class OrdensController {
  constructor(private readonly ordens: OrdensService) {}

  @Post()
  abrir(@Body() dados: AbrirOrdem) {
    return this.ordens.abrir(dados.placa, dados.horas)
  }

  @Get(':id')
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.ordens.buscar(id)
  }
}
```

O teste sobe a aplicação inteira em uma porta livre e conversa com ela por HTTP:

```ts src/ordens.spec.ts
import 'reflect-metadata'
import { type INestApplication, ValidationPipe } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { AppModule } from './app.module.js'

let app: INestApplication
let base: string

beforeAll(async () => {
  const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile()
  app = modulo.createNestApplication({ logger: false })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }))
  await app.listen(0, '127.0.0.1')
  base = await app.getUrl()
})
afterAll(() => app.close())

const abrir = (dados: object) =>
  fetch(`${base}/ordens`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(dados),
  })

test('abre uma ordem e acha de novo', async () => {
  const ordem = await (await abrir({ placa: 'ABC1D23', horas: 2 })).json()
  const achada = await (await fetch(`${base}/ordens/${ordem.id}`)).json()
  expect(achada).toEqual(ordem)
})

test('recusa placa inválida', async () => {
  expect((await abrir({ placa: '123', horas: 2 })).status).toBe(400)
})

test('ordem que não existe responde 404', async () => {
  expect((await fetch(`${base}/ordens/999`)).status).toBe(404)
})
```

## Ligar as duas pontas

O Vitest precisa deixar o relatório, e o SonarQube precisa saber onde ele está:

```ts vitest.config.ts
import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [swc.vite()],
  test: {
    coverage: { include: ['src/**/*.ts'], exclude: ['src/main.ts', '**/*.spec.ts'], reporter: ['lcovonly', 'text'] },
  },
})
```

```properties sonar-project.properties
sonar.projectKey=oficina-api
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=src/**/*.spec.ts
sonar.exclusions=src/**/*.spec.ts
sonar.coverage.exclusions=src/main.ts
sonar.javascript.lcov.reportPaths=coverage/lcov.info
```

O `unplugin-swc` está aí porque o NestJS depende dos **decoradores** com informação de tipo, e o Vitest sozinho não gera essa informação.

Os testes moram ao lado do código. Por isso as duas listas com `*.spec.ts`: uma diz "isto é teste", e a outra diz "isto não é código".

## A primeira análise

```bash
npx vitest run --coverage
npx @sonar/scan -Dsonar.projectVersion=1.0
```

```text a casa, aprovada
Tests  3 passed (3)
ncloc = 47
coverage = 100.0
violations = 0
quality gate: OK
```

Esta é a linha de partida. Daqui para a frente, o que mudar é **código novo**.

## O puxadinho

Na sexta à tarde entra o orçamento, direto no `ordens.service.ts`:

```ts o método novo
  orcar(id: number, tipo: string) {
    const ordem = this.buscar(id)
    let hora = 90
    if (tipo === 'motor') {
      hora = 200
    } else if (tipo === 'freio') {
      hora = 120
    } else if (tipo === 'motor') {
      hora = 180
    }
    const total = ordem.horas * hora
    const codigo = createHash('md5')
      .update(`${id}-${total}`)
      .digest('hex')
    return {
      ordem: id,
      tipo,
      total,
      codigo,
    }
  }
```

Os três testes antigos continuam passando. O portão, não:

```text a versão 1.1
Tests  3 passed (3)
quality gate: ERROR
  new_violations = 2, limite 0
new_coverage = 0.0
new_lines_to_cover = 12

src/ordens.service.ts:29  typescript:S1862  RELIABILITY MEDIUM
    This condition is covered by the one on line 25
src/ordens.service.ts:33  typescript:S4790  SECURITY HIGH
    Make sure this weak hash algorithm is not used in a sensitive context here.
```

Leia os motivos como uma lista de tarefas. O segundo `motor` nunca é alcançado, e alguém achava que ele valia. O código do orçamento sai de um resumo `md5` de dois números, e quem conhece a conta consegue **adivinhar** o de outro cliente. 

A cobertura do código novo também está abaixo dos 80%, e **não** entrou nos motivos. Com menos de 20 linhas novas para cobrir, o portão dá uma folga. O conserto vai escrever os testes mesmo assim: conta de dinheiro sem teste é convite para o próximo erro.

## O conserto

```ts o método, agora com uma tabela de preços
const PRECO_DA_HORA = new Map([['motor', 200], ['freio', 120]])
const OUTROS = 90

  orcar(id: number, tipo: string) {
    const ordem = this.buscar(id)
    const total = ordem.horas * (PRECO_DA_HORA.get(tipo) ?? OUTROS)
    return { ordem: id, tipo, total, codigo: randomUUID() }
  }
```

```ts e os testes que faltavam
const orcar = async (tipo: string) => {
  const ordem = await (await abrir({ placa: 'ABC1D23', horas: 2 })).json()
  return (await fetch(`${base}/ordens/${ordem.id}/orcamento?tipo=${tipo}`)).json()
}

test.each([['motor', 400], ['freio', 240], ['pintura', 180]])(
  'orçamento de %s',
  async (tipo, total) => {
    expect(await orcar(tipo)).toMatchObject({ tipo, total })
  },
)

test('dois orçamentos nunca têm o mesmo código', async () => {
  expect((await orcar('motor')).codigo).not.toBe((await orcar('motor')).codigo)
})
```

```text a mesma versão 1.1, de novo
Tests  7 passed (7)
tipos conferidos
new_lines = 29
new_coverage = 100.0
new_violations = 0
quality gate: OK
```

## Quem decidiu o preço do motor?

O SonarQube avisou que havia **dois** preços para o motor: 200 e 180. Ele não tem como saber qual é o certo. Alguém precisou **perguntar ao dono** antes de apagar uma das linhas.

```ramos
O portão ficou vermelho. E agora?
Há uma falha de lógica -> Descubra a regra certa antes de mexer
Há uma falha de segurança -> Troque o mecanismo, e não só o nome do algoritmo
Falta teste -> Teste o comportamento, com valores de verdade
Está tudo certo, e a regra errou -> Marque como falso positivo, com o motivo
```

> [!nao] O próximo passo
>
> Coloque os dois comandos no CI, com `sonar.qualitygate.wait=true`, e a próxima sexta à tarde não chega à produção. Veja [GitHub Actions](/conceitos/github-actions-com-sonarqube).

> [!atencao] Arrume o puxadinho
>
> Testes, primeira análise, novidade, vermelho, conserto, verde. É este ciclo, toda semana.
