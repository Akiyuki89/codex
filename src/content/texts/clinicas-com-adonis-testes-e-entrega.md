> [!definicao]
>
> Os testes mais valiosos aqui não conferem se o sistema funciona. Eles tentam **quebrar as promessas**: ver o que não deviam, marcar duas vezes, apagar o que não se apaga, derrubar no meio.

> [!analogia] O chaveiro contratado
>
> Você trocou as fechaduras da loja. Como saber se ficaram boas? Contratando um chaveiro para **tentar entrar**. Ele não elogia a porta nem mede a madeira. Testa uma por uma, com ferramentas de verdade, e você anota onde ele conseguiu.

```animacao
chaveiro-contratado-adonisjs
```

## Uma clínica por teste

```ts tests/apoio.ts
import { randomUUID } from 'node:crypto'
import { naClinica } from '#clinica/contexto'
import type { NovaConsulta } from '#casos/portas'
import Clinica from '#models/clinica'
import Pet from '#models/pet'
import User from '#models/user'
import Veterinario from '#models/veterinario'

/** Cada teste monta a própria clínica. Como uma não vê a outra, não é preciso limpar o banco. */
export async function novaClinica(nome = 'Patas e Cia') {
  const { id: clinicaId } = await Clinica.create({ nome, fuso: 'America/Sao_Paulo' })
  const email = `${randomUUID()}@teste.dev`
  const user = await User.create({ clinicaId, email, password: 'segredo-123' })
  const { value } = await User.accessTokens.create(user)
  const contexto = { clinicaId, usuarioId: user.id }

  const dentro = <T>(fazer: () => Promise<T>) => naClinica(contexto, fazer)
  const mel = { nome: 'Mel', tutor: 'Ana', telefone: '+554199990000' }
  const pet = await dentro(() => Pet.create(mel))
  const vet = await dentro(() => Veterinario.create({ nome: 'Dra. Lia' }))

  const consulta = (mudancas: Partial<NovaConsulta> = {}): NovaConsulta => ({
    petId: pet.id,
    veterinarioId: vet.id,
    dia: '2090-03-10',
    hora: '14:30',
    minutos: 45,
    centavos: 18_000,
    ...mudancas,
  })
  return { clinicaId, token: value!.release(), pet, vet, dentro, consulta }
}
```

Costuma-se limpar o banco entre os testes. Aqui não precisa: uma clínica não enxerga a outra. Se um teste atrapalhasse o vizinho, já seria uma falha de isolamento.

## A intrusa

```ts tests/functional/isolamento.spec.ts
import app from '@adonisjs/core/services/app'
import { test } from '@japa/runner'
import router from '@adonisjs/core/services/router'
import { MarcarConsulta } from '#casos/marcar_consulta'
import Consulta from '#models/consulta'
import Pet from '#models/pet'
import Relatorio from '#models/relatorio'
import { novaClinica } from '#tests/apoio'

test.group('Isolamento entre clínicas', () => {
  test('nenhuma rota com :id entrega ou muda algo do vizinho', async ({ client, assert }) => {
    const dona = await novaClinica('Patas e Cia')
    const intrusa = await novaClinica('Bicho Bom')
    const marcar = await app.container.make(MarcarConsulta)
    const relatorio = await dona.dentro(() => Relatorio.create({ ano: 2026, estado: 'pronto' }))
    const ids: Record<string, number> = {
      pets: dona.pet.id,
      consultas: await dona.dentro(() => marcar.executar(dona.consulta())),
      relatorios: relatorio.id,
    }

    // A lista vem do próprio roteador. Rota nova com :id entra no teste sozinha.
    const rotas = Object.values(router.toJSON())
      .flat()
      .filter(({ pattern }) => pattern.includes(':id'))
    assert.isAtLeast(rotas.length, 4)

    for (const { pattern, methods } of rotas) {
      const recurso = pattern.split('/')[3]
      assert.property(ids, recurso, `Ensine o teste a criar ${recurso}`)
      const url = pattern.replace(':id', String(ids[recurso]))
      const metodo = methods.find((nome) => nome !== 'HEAD')!.toLowerCase() as 'get' | 'delete'
      const resposta = await (client as any)[metodo](url).bearerToken(intrusa.token)
      assert.equal(resposta.status(), 404, `${metodo} ${pattern}`)
    }

    const continua = await dona.dentro(() => Consulta.findOrFail(ids.consultas))
    assert.equal(continua.estado, 'marcada')
  })

  test('não dá para marcar consulta para o pet do vizinho', async ({ client }) => {
    const dona = await novaClinica()
    const intrusa = await novaClinica()
    const pedido = intrusa.consulta({ petId: dona.pet.id })
    const resposta = await client.post('/api/v1/consultas').bearerToken(intrusa.token).json(pedido)
    resposta.assertStatus(404)
  })

  test('sem clínica no contexto, o model para', ({ assert }) => {
    assert.throws(() => Pet.query(), 'Nenhuma clínica no contexto')
  })

  test('um "ou" solto não abre a porta', async ({ assert }) => {
    const { dentro } = await novaClinica()
    await novaClinica()
    await dentro(async () => {
      assert.throws(() => Pet.query().where('nome', 'Mel').orWhere('nome', 'Rex'), /Agrupe/)
      const pets = await Pet.query().where((q) => q.where('nome', 'Mel').orWhere('nome', 'Rex'))
      assert.lengthOf(pets, 1)
    })
  })
})
```

`router.toJSON()` devolve as rotas de verdade. Se amanhã alguém criar `GET /vacinas/:id`, o teste para e pede: “Ensine o teste a criar vacinas”. Ninguém consegue esquecer.

Para conferir o vigia, tiramos o filtro do model de relatórios. O teste acusou a rota na mesma hora.

## A disputa e a queda

```ts tests/functional/agenda.spec.ts
import app from '@adonisjs/core/services/app'
import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { CancelarConsulta } from '#casos/cancelar_consulta'
import { MarcarConsulta } from '#casos/marcar_consulta'
import { Agenda } from '#casos/portas'
import Consulta from '#models/consulta'
import { novaClinica } from '#tests/apoio'

const contar = async (tabela: string, clinicaId: number) => {
  const [{ total }] = await db.from(tabela).where('clinica_id', clinicaId).count('* as total')
  return total
}

test.group('Agenda', () => {
  test('de 40 pedidos ao mesmo tempo que se cruzam, só um fica', async ({ client, assert }) => {
    const { token, consulta, clinicaId } = await novaClinica()
    const horas = ['14:00', '14:15', '14:30', '14:45']
    const respostas = await Promise.all(
      Array.from({ length: 40 }, (_, i) =>
        client
          .post('/api/v1/consultas')
          .bearerToken(token)
          .json(consulta({ hora: horas[i % 4], minutos: 60 }))
      )
    )
    const status = respostas.map((resposta) => resposta.status()).sort()
    assert.deepEqual(status, [201, ...Array.from({ length: 39 }, () => 409)])
    assert.equal(await contar('consultas', clinicaId), 1)
    assert.equal(await contar('lembretes', clinicaId), 1)
    assert.equal(await contar('auditoria', clinicaId), 1)
  })

  test('sem a trava, olhar e depois gravar deixa todos passarem', async ({ assert }) => {
    const { dentro, consulta, clinicaId } = await novaClinica()
    const ingenuo = async () => {
      const { minutos, centavos, ...lugar } = consulta()
      const ocupado = await Consulta.query().where({ dia: lugar.dia, hora: lugar.hora }).first()
      if (!ocupado) await Consulta.create({ ...lugar, minutos, centavos, estado: 'marcada' })
    }
    await Promise.all([1, 2, 3, 4].map(() => dentro(ingenuo)))
    assert.equal(await contar('consultas', clinicaId), 4)
  })

  test('queda no meio não deixa rastro', async ({ assert }) => {
    const { dentro, consulta, clinicaId } = await novaClinica()
    const agenda = await app.container.make(Agenda)
    const nova = consulta()
    await assert.rejects(
      () =>
        dentro(() =>
          agenda.tudoOuNada(async (mesa) => {
            const id = await mesa.guardarConsulta(nova)
            await mesa.ocupar(id, nova, [58, 59, 60])
            await mesa.anotar('consulta.marcada', { id })
            throw new Error('caiu a luz')
          })
        ),
      'caiu a luz'
    )
    for (const tabela of ['consultas', 'horarios_ocupados', 'auditoria']) {
      assert.equal(await contar(tabela, clinicaId), 0, tabela)
    }
  })

  test('cancelar libera o horário, cancela o lembrete e fica anotado', async ({ assert }) => {
    const { dentro, consulta, clinicaId } = await novaClinica()
    const marcar = await app.container.make(MarcarConsulta)
    const cancelar = await app.container.make(CancelarConsulta)
    const id = await dentro(() => marcar.executar(consulta()))
    await dentro(() => cancelar.executar(id))
    await assert.rejects(() => dentro(() => cancelar.executar(id)), /Não há consulta/)
    await dentro(() => marcar.executar(consulta()))

    const lembrete = await db.from('lembretes').where('consulta_id', id).firstOrFail()
    assert.equal(lembrete.estado, 'cancelado')
    assert.equal(await contar('auditoria', clinicaId), 3)
  })

  test('a auditoria não aceita mudança nem apagamento', async ({ assert }) => {
    const { dentro, consulta, clinicaId } = await novaClinica()
    const marcar = await app.container.make(MarcarConsulta)
    await dentro(() => marcar.executar(consulta()))
    const linhas = () => db.from('auditoria').where('clinica_id', clinicaId)
    await assert.rejects(() => linhas().update({ usuario_id: 999 }), /a auditoria não muda/)
    await assert.rejects(() => linhas().delete(), /a auditoria não muda/)
  })
})
```

O segundo teste é estranho de propósito. Ele escreve o jeito ingênuo e **exige que ele falhe**: quatro pessoas olham, as quatro veem livre, e as quatro gravam. Fica como explicação para quem quiser simplificar a trava no futuro.

## As regras e o relatório

```ts tests/unit/dominio.spec.ts
import { test } from '@japa/runner'
import { quartosDaConsulta } from '#dominio/agenda'
import { proximaTentativa, quandoLembrar } from '#dominio/lembrete'
import { linhaDoCsv } from '#dominio/resumo_do_ano'

const HORA = 3_600_000

test.group('Regras puras', () => {
  test('a consulta ocupa quartos de hora vizinhos', ({ assert }) => {
    assert.deepEqual(quartosDaConsulta('14:30', 45), [58, 59, 60])
    assert.throws(() => quartosDaConsulta('14:10', 30), /15 em 15/)
    assert.throws(() => quartosDaConsulta('17:45', 30), /8h às 18h/)
  })

  test('o lembrete sai um dia antes, ou agora, ou nunca', ({ assert }) => {
    assert.equal(quandoLembrar(100 * HORA, 0), 76 * HORA)
    assert.equal(quandoLembrar(3 * HORA, 0), 0)
    assert.isNull(quandoLembrar(0, HORA))
    assert.equal(proximaTentativa(1, 0), 60_000)
    assert.isNull(proximaTentativa(5, 0))
  })

  test('o CSV desarma fórmulas de planilha', ({ assert }) => {
    const linha = { dia: '2026-01-02', hora: '09:00', pet: '=1+1', tutor: 'Ana; "Bia"' }
    const csv = linhaDoCsv({ ...linha, veterinario: 'Lia', centavos: 100, estado: 'marcada' })
    assert.equal(csv, `2026-01-02;09:00;'=1+1;"Ana; ""Bia""";Lia;100;marcada\n`)
  })
})
```

```ts tests/functional/relatorios.spec.ts
import { setTimeout as esperar } from 'node:timers/promises'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { test } from '@japa/runner'
import { OficinaDeRelatorios } from '#adaptadores/oficina_de_relatorios'
import { MarcarConsulta } from '#casos/marcar_consulta'
import { novaClinica } from '#tests/apoio'

async function ateTerminar(client: ApiClient, token: string, id: number) {
  for (let i = 0; i < 200; i++) {
    const resposta = await client.get(`/api/v1/relatorios/${id}`).bearerToken(token)
    const corpo = resposta.body()
    if (corpo.estado === 'pronto' || corpo.estado === 'falhou') return corpo
    await esperar(25)
  }
  throw new Error('O relatório não terminou')
}

test.group('Relatórios', () => {
  test('dois cliques, um relatório, com arquivo para baixar', async ({ client, assert }) => {
    const { token, dentro, consulta } = await novaClinica()
    const marcar = await app.container.make(MarcarConsulta)
    await dentro(() => marcar.executar(consulta({ hora: '09:00', centavos: 10_000 })))
    await dentro(() => marcar.executar(consulta({ hora: '10:00', centavos: 30_000 })))

    const pedir = () => client.post('/api/v1/relatorios').bearerToken(token).json({ ano: 2090 })
    const [um, dois] = await Promise.all([pedir(), pedir()])
    um.assertStatus(202)
    assert.equal(um.body().id, dois.body().id)

    const { estado, resumo } = await ateTerminar(client, token, um.body().id)
    assert.equal(estado, 'pronto')
    assert.equal(resumo.consultas, 2)
    assert.equal(resumo.centavosPorVeterinario['Dra. Lia'], 40_000)

    const url = `/api/v1/relatorios/${um.body().id}/arquivo`
    const arquivo = await client.get(url).bearerToken(token)
    arquivo.assertStatus(200)
    assert.include(arquivo.text(), '2090-03-10;09:00;Mel;Ana;Dra. Lia;10000;marcada')
  })

  test('se o ajudante quebra, só o relatório falha', async ({ client, assert }) => {
    const { token, dentro } = await novaClinica()
    const quebrada = new OficinaDeRelatorios('/nao/existe.sqlite3', app.tmpPath('relatorios'))
    const { id } = await dentro(() => quebrada.pedir(2026))
    const { estado, erro } = await ateTerminar(client, token, id)
    assert.equal(estado, 'falhou')
    assert.match(erro, /open database/)
  })

  test('o que ficou pela metade na queda recomeça ao ligar', async ({ client, assert }) => {
    const { token, clinicaId } = await novaClinica()
    await db.table('relatorios').insert({ clinica_id: clinicaId, ano: 2026, estado: 'fazendo' })
    const { id } = await db.from('relatorios').where('clinica_id', clinicaId).firstOrFail()
    const oficina = await app.container.make(OficinaDeRelatorios)
    await oficina.abrir()
    const { estado } = await ateTerminar(client, token, id)
    assert.equal(estado, 'pronto')
  })
})
```

```bash
node ace test
```

```text
functional / Isolamento entre clínicas (tests/functional/isolamento.spec.ts)
  ✔ nenhuma rota com :id entrega ou muda algo do vizinho (25.63ms)
  ✔ não dá para marcar consulta para o pet do vizinho (9.5ms)
  ✔ sem clínica no contexto, o model para (0.36ms)
  ✔ um "ou" solto não abre a porta (6.47ms)

 PASSED

Tests  22 passed (22)
```

É um trecho da saída. Os outros 18 seguem o mesmo formato.

## A entrega

```dockerfile Dockerfile
FROM node:26-slim AS obra
WORKDIR /obra
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN node ace build

FROM node:26-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3333 TZ=UTC
WORKDIR /app
COPY --from=obra /obra/build ./
RUN npm ci --omit=dev --ignore-scripts && mkdir -p tmp && chown node tmp
USER node
VOLUME /app/tmp
CMD ["node", "bin/server.js"]
```

Ao lado dele, um `.dockerignore` com `node_modules`, `build`, `tmp`, `.env` e `.git`.

Não executamos esta imagem. O que ela faz por dentro, sim: `node ace build`, as migrações e o servidor compilado, com o relatório e o carteiro funcionando.

As variáveis do `.env.example`, com os seus valores, entram na hora de ligar.

Rode **dois** contêineres da mesma imagem, com o mesmo volume: um com o servidor, outro com `node ace lembretes:enviar`. Os dois precisam estar na mesma máquina, porque o SQLite é um arquivo.

## Antes de abrir ao público

- [ ] `APP_KEY` própria, guardada fora do repositório.
- [ ] `node ace migration:run --force` a cada versão nova, antes de ligar o servidor.
- [ ] Limite de tentativas no login, com o [limitador](/conceitos/limite-de-requisicoes-no-adonis).
- [ ] HTTPS na frente e `MENSAGEIRO_URL` apontando para o provedor.
- [ ] Cópia diária do banco, com um teste de restauração.
- [ ] Alerta para lembretes em `desistiu` e relatórios em `falhou`.
- [ ] Limpeza dos arquivos de relatório antigos, que têm nomes de clientes.
- [ ] Um caminho para exportar e apagar os dados de uma clínica que for embora.

## O que ficou de fora

Papéis dentro da clínica (hoje, toda pessoa da equipe pode tudo), cobrança da mensalidade, feriados, consultas que se repetem e mais de um servidor web. A auditoria registra a agenda e os relatórios, e não os cadastros.

## Para ir além

1. **Papéis.** Só a dona pede relatórios e lê a auditoria. Use as [policies](/conceitos/policies-do-adonis) e ensine o teste da intrusa a tentar também como recepcionista.
2. **Último uso, uma vez por minuto.** Troque o provedor de tokens por um que junte os registros e grave de tempos em tempos. Meça de novo a maior parada.
3. **Auditoria com selo.** Guarde em cada linha um hash do conteúdo misturado ao hash da linha anterior. Depois escreva um comando que refaça a conta e encontre a primeira linha adulterada.

> [!nao] Testar só com uma clínica
>
> Com um inquilino no banco, um sistema sem filtro nenhum passa em todos os testes. O nosso “ou” vazava, e só apareceu quando havia duas. Todo teste de SaaS precisa de um vizinho.

> [!atencao] Até onde vai um arquivo
>
> O SQLite aguenta muita clínica em uma máquina. Quando a disponibilidade exigir duas, mude para o PostgreSQL. O domínio e os casos de uso ficam como estão. Mudam os adaptadores, os códigos de erro do banco, os gatilhos e o ajudante.
