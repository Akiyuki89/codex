> [!definicao]
>
> O Node atende os pedidos em **uma linha de trabalho**, a thread principal. Ela é rápida porque nunca fica parada esperando. O ponto fraco aparece quando alguém dá a ela uma conta comprida. Uma **worker thread** é uma segunda linha de trabalho, dentro do mesmo programa, com memória separada.

> [!analogia] A revelação de fotos
>
> Na loja, você deixava o filme e recebia um **canhoto com número**. O balconista não sumia no laboratório por uma hora: atendia o próximo. Lá atrás, outra pessoa revelava. Você voltava com o canhoto, e as fotos estavam prontas, ou não estavam ainda.

```animacao
revelacao-de-fotos-adonisjs
```

## Por que `await` não resolve

É comum pensar que uma consulta com `await` nunca trava o servidor. Com o SQLite do Lucid, trava. O arquivo é lido ali mesmo, na thread principal, e o `await` só recebe o resultado pronto.

Com um banco em outra máquina, a leitura não travaria. Montar 292 mil objetos e somar tudo, sim.

## A conta, uma linha por vez

```ts app/dominio/resumo_do_ano.ts
export type LinhaDoAno = {
  dia: string
  hora: string
  pet: string
  tutor: string
  veterinario: string
  centavos: number
  estado: string
}

export type Resumo = {
  consultas: number
  canceladas: number
  centavosPorMes: number[]
  centavosPorVeterinario: Record<string, number>
  medianaEmCentavos: number
}

/** Recebe uma linha por vez, então não importa se o ano tem mil ou um milhão. */
export class ResumoDoAno {
  private canceladas = 0
  private porMes = new Array<number>(12).fill(0)
  private porVeterinario = new Map<string, number>()
  private valores: number[] = []

  somar(linha: LinhaDoAno) {
    if (linha.estado === 'cancelada') {
      this.canceladas++
      return
    }
    this.porMes[Number(linha.dia.slice(5, 7)) - 1] += linha.centavos
    const ate = this.porVeterinario.get(linha.veterinario) ?? 0
    this.porVeterinario.set(linha.veterinario, ate + linha.centavos)
    this.valores.push(linha.centavos)
  }

  fechar(): Resumo {
    const valores = this.valores.sort((a, b) => a - b)
    return {
      consultas: valores.length,
      canceladas: this.canceladas,
      centavosPorMes: this.porMes,
      centavosPorVeterinario: Object.fromEntries(this.porVeterinario),
      medianaEmCentavos: valores[Math.floor(valores.length / 2)] ?? 0,
    }
  }
}

/** Planilhas executam textos que começam com = + - @. O apóstrofo desarma. */
function campo(valor: string | number): string {
  const texto = String(valor).replace(/^[=+\-@]/, "'$&")
  return /[";\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

export const CABECALHO = 'dia;hora;pet;tutor;veterinario;centavos;estado\n'

export function linhaDoCsv(l: LinhaDoAno): string {
  const campos = [l.dia, l.hora, l.pet, l.tutor, l.veterinario, l.centavos, l.estado]
  return campos.map(campo).join(';') + '\n'
}
```

`somar` recebe **uma** linha. Do ano inteiro, ficam na memória só os totais e os valores, que a mediana exige. A mediana é o valor do meio: metade das consultas custou menos, metade custou mais.

`campo` protege de um golpe pouco lembrado. Se alguém cadastrar um pet chamado `=HYPERLINK(...)`, a planilha executaria aquilo no computador da contadora.

## O ajudante

```ts app/adaptadores/ajudante.ts
import { closeSync, mkdirSync, openSync, renameSync, writeSync } from 'node:fs'
import { dirname } from 'node:path'
import { parentPort, workerData } from 'node:worker_threads'
import Database from 'better-sqlite3'
import type { Tarefa } from '#adaptadores/oficina_de_relatorios'
import { CABECALHO, linhaDoCsv, ResumoDoAno, type LinhaDoAno } from '#dominio/resumo_do_ano'

const { banco, clinicaId, ano, arquivo } = workerData as Tarefa
const PEDACO = 64 * 1024

const linhas = new Database(banco, { readonly: true })
  .prepare<unknown[], LinhaDoAno>(
    `select c.dia, c.hora, p.nome as pet, p.tutor, v.nome as veterinario, c.centavos, c.estado
     from consultas c
     join pets p on p.id = c.pet_id
     join veterinarios v on v.id = c.veterinario_id
     where c.clinica_id = ? and c.dia between ? and ?
     order by c.dia, c.hora`
  )
  .iterate(clinicaId, `${ano}-01-01`, `${ano}-12-31`)

mkdirSync(dirname(arquivo), { recursive: true })
const parcial = openSync(`${arquivo}.parcial`, 'w')
const resumo = new ResumoDoAno()
let texto = CABECALHO

for (const linha of linhas) {
  resumo.somar(linha)
  texto += linhaDoCsv(linha)
  if (texto.length >= PEDACO) {
    writeSync(parcial, texto)
    texto = ''
  }
}
writeSync(parcial, texto)
closeSync(parcial)
// O nome final só aparece com o arquivo completo: ninguém baixa um relatório pela metade.
renameSync(`${arquivo}.parcial`, arquivo)

parentPort!.postMessage(resumo.fechar())
```

Dentro dessa thread, gravar o arquivo sem `await` está certo. Ninguém mais espera por ela.

O arquivo nasce com o nome `.parcial` e só ganha o nome final quando está completo. Trocar o nome é instantâneo, então não existe um momento em que alguém baixe meio relatório.

## A oficina

```ts app/adaptadores/oficina_de_relatorios.ts
import { extname, join } from 'node:path'
import { Worker } from 'node:worker_threads'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import { anotar } from '#adaptadores/auditoria_no_banco'
import { clinicaAtual } from '#clinica/contexto'
import Relatorio from '#models/relatorio'

const DEZ_MINUTOS = 600_000
const EM_TYPESCRIPT = extname(import.meta.filename) === '.ts'
const AJUDANTE = new URL(EM_TYPESCRIPT ? './ajudante.ts' : './ajudante.js', import.meta.url)

/** O próximo da fila, pulando a clínica que já tem um relatório em andamento. */
const PEGAR = `
  update relatorios set estado = 'fazendo' where id = (
    select id from relatorios where estado = 'esperando' and clinica_id not in (
      select clinica_id from relatorios where estado = 'fazendo'
    ) order by id limit 1
  ) returning id, clinica_id as clinicaId, ano`

export type Tarefa = { id: number; clinicaId: number; ano: number; banco: string; arquivo: string }

export class OficinaDeRelatorios {
  private ajudantes = new Set<Worker>()
  private ocupadas = 0
  private fechada = false

  constructor(
    private banco: string,
    private pasta: string,
    private bancadas = 2
  ) {}

  arquivoDe(id: number) {
    return join(this.pasta, `${id}.csv`)
  }

  /** Dois cliques no botão dão no mesmo relatório. */
  async pedir(ano: number): Promise<Relatorio> {
    const { clinicaId } = clinicaAtual()
    await db.transaction(async (trx) => {
      const novos = await trx.rawQuery(
        `insert into relatorios (clinica_id, ano, estado) values (?, ?, 'esperando')
         on conflict do nothing returning id`,
        [clinicaId, ano]
      )
      if (novos.length > 0) await anotar(trx, 'relatorio.pedido', { id: novos[0].id, ano })
    })
    void this.trabalhar()
    return Relatorio.query().where({ ano }).orderBy('id', 'desc').firstOrFail()
  }

  /** Ao ligar: o que estava pela metade quando o servidor caiu volta para a fila. */
  async abrir() {
    await db.from('relatorios').where('estado', 'fazendo').update({ estado: 'esperando' })
    void this.trabalhar()
  }

  async fechar() {
    this.fechada = true
    await Promise.all([...this.ajudantes].map((ajudante) => ajudante.terminate()))
  }

  private async trabalhar(): Promise<void> {
    if (this.fechada || this.ocupadas >= this.bancadas) return
    this.ocupadas++
    try {
      const [pedido] = await db.rawQuery(PEGAR)
      if (!pedido) return
      void this.trabalhar()
      await this.fazer(pedido)
    } catch (erro) {
      return logger.error({ err: erro }, 'A oficina parou de pegar pedidos')
    } finally {
      this.ocupadas--
    }
    void this.trabalhar()
  }

  private async fazer(pedido: { id: number; clinicaId: number; ano: number }) {
    const linha = db.from('relatorios').where('id', pedido.id)
    try {
      const arquivo = this.arquivoDe(pedido.id)
      const resumo = await this.chamarAjudante({ ...pedido, banco: this.banco, arquivo })
      await linha.update({ estado: 'pronto', resumo: JSON.stringify(resumo) })
    } catch (erro) {
      if (this.fechada) return
      await linha.update({ estado: 'falhou', erro: String(erro) })
    }
  }

  private chamarAjudante(tarefa: Tarefa): Promise<unknown> {
    return new Promise((pronto, falhou) => {
      const ajudante = new Worker(AJUDANTE, {
        workerData: tarefa,
        execArgv: EM_TYPESCRIPT ? ['--import=@poppinss/ts-exec'] : [],
        // Se o ajudante gastar memória demais, só ele cai.
        resourceLimits: { maxOldGenerationSizeMb: 256 },
      })
      const relogio = setTimeout(() => ajudante.terminate(), DEZ_MINUTOS)
      this.ajudantes.add(ajudante)
      ajudante.once('message', pronto)
      ajudante.once('error', falhou)
      ajudante.once('exit', (codigo) => {
        clearTimeout(relogio)
        this.ajudantes.delete(ajudante)
        falhou(new Error(`O ajudante parou com código ${codigo}`))
      })
    })
  }
}
```

Siga um pedido:

**Do clique ao arquivo**

```fluxo
pedir() grava “esperando” e volta na hora
trabalhar() vê se há bancada livre
O banco escolhe o próximo e marca “fazendo”
Um ajudante nasce, trabalha e manda o resumo
A linha vira “pronto”, e a bancada fica livre
```

Quatro proteções moram aqui:

- **Dois cliques.** O índice único da migração só aceita um relatório em andamento por clínica e ano. O segundo clique recebe o mesmo número.
- **Muitos pedidos.** Duas bancadas. O terceiro espera na tabela, e não na memória.
- **Vizinho barulhento.** Quem já tem um relatório sendo feito não ocupa a segunda bancada.
- **Memória.** O ajudante tem 256 MB. Se passar disso, ele cai sozinho.

Se o **servidor** cair, a linha fica marcada como “fazendo”. Ao ligar, `abrir()` devolve essas linhas para a fila.

## Pedir, acompanhar, baixar

```ts app/controllers/relatorios_controller.ts
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { OficinaDeRelatorios } from '#adaptadores/oficina_de_relatorios'
import Relatorio from '#models/relatorio'
import { relatorioValidator } from '#validators/clinica'

@inject()
export default class RelatoriosController {
  constructor(private oficina: OficinaDeRelatorios) {}

  async store({ request, response }: HttpContext) {
    const { ano } = await request.validateUsing(relatorioValidator)
    const { id, estado } = await this.oficina.pedir(ano)
    return response.accepted({ id, estado })
  }

  async show({ params }: HttpContext) {
    const { id, ano, estado, erro, resumo } = await Relatorio.findOrFail(params.id)
    return { id, ano, estado, erro, resumo: resumo && JSON.parse(resumo) }
  }

  async arquivo({ params, response }: HttpContext) {
    const { id, ano } = await Relatorio.query()
      .where({ id: params.id, estado: 'pronto' })
      .firstOrFail()
    return response.attachment(this.oficina.arquivoDe(id), `consultas-${ano}.csv`)
  }
}
```

```bash
curl -X POST localhost:3333/api/v1/relatorios -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' -d '{"ano":2027}'
```

```text
{"id":1,"estado":"fazendo"}
```

E, logo depois, em `GET /api/v1/relatorios/1`:

```text
{"id":1,"ano":2027,"estado":"pronto","erro":null,"resumo":{"consultas":1,"canceladas":0,
"centavosPorMes":[0,0,18000,0,0,0,0,0,0,0,0,0],"centavosPorVeterinario":{"Dra. Lia":18000},
"medianaEmCentavos":18000}}
```

O número **202** quer dizer “aceito, ainda não terminei”. A tela pergunta de tempos em tempos e mostra o botão de baixar quando ficar pronto.

> [!nao] Abrir o mesmo arquivo com outro SQLite
>
> Nossa primeira versão do ajudante usava o SQLite que vem no Node, enquanto o Lucid usa o `better-sqlite3`. Funcionou. Mas o manual do SQLite avisa: duas cópias da biblioteca no mesmo processo podem soltar as travas uma da outra e **corromper o arquivo**. Use a mesma nos dois lados.

> [!atencao] Um servidor só
>
> A oficina supõe que é a única. Com duas cópias do servidor, a segunda, ao ligar, devolveria para a fila o que a primeira está fazendo. Antes de crescer, dê um prazo ao “fazendo”, como fizemos com os lembretes, e guarde os arquivos em um lugar que as duas vejam.
