> [!definicao]
>
> Num SaaS, a **arquitetura limpa** tem uma tarefa a mais: impedir que um cliente enxergue o outro. A melhor forma é fazer o esquecimento ser **impossível de escrever**, em vez de contar com a atenção de todo mundo.

> [!analogia] O bar que pede gelo
>
> Às cinco da tarde, o bar precisa de dez sacos de gelo na porta. O dono não quer saber qual fábrica fez nem qual caminhão trouxe. Combinou o **peso**, a **hora** e o **lugar**. Se a fábrica fechar, outra assume, e o cardápio continua igual.

```animacao
bar-que-pede-gelo-digitalocean
```

## Quem pode conhecer o quê

| Pasta | Conhece | Não conhece |
| --- | --- | --- |
| `dominio/` | Horários, expediente, fuso | Banco, rede, Spaces |
| `aplicacao/` | O domínio e as portas | SQL, HTTP |
| `infra/` | A porta que atende | As rotas |
| `web.ts`, `lembrar.ts` | Tudo: são eles que montam | |

## A conta dos horários

```ts src/dominio/agenda.ts
/** A agenda anda de quarto em quarto de hora. */
export const PASSO = 15 * 60_000

export interface Profissional {
  id: string
  nome: string
  abre: string // 09:00
  fecha: string
  dias: number[] // 1 é segunda-feira
}

export interface Servico {
  id: string
  nome: string
  minutos: number
}

/** Os quartos de hora que um atendimento ocupa, do primeiro ao último. */
export function pedacos(inicio: number, minutos: number): number[] {
  return Array.from({ length: (minutos * 60_000) / PASSO }, (_, i) => inicio + i * PASSO)
}

/** Os inícios possíveis de um serviço num dia, no relógio de quem atende. */
export function vagasDoDia(p: {
  dia: Temporal.PlainDate
  fuso: string
  profissional: Profissional
  minutos: number
  ocupados: ReadonlySet<number>
  agora: number
}): number[] {
  if (!p.profissional.dias.includes(p.dia.dayOfWeek)) return []
  const hora = (texto: string) =>
    p.dia.toZonedDateTime({ timeZone: p.fuso, plainTime: Temporal.PlainTime.from(texto) }).epochMilliseconds
  const ultimo = hora(p.profissional.fecha) - p.minutos * 60_000
  const vagas: number[] = []
  for (let inicio = hora(p.profissional.abre); inicio <= ultimo; inicio += PASSO) {
    if (inicio > p.agora && pedacos(inicio, p.minutos).every((t) => !p.ocupados.has(t))) vagas.push(inicio)
  }
  return vagas
}
```

O fuso merece atenção. "Nove horas" é uma frase incompleta: nove horas em Manaus é uma hora depois das nove de São Paulo. Cada negócio tem o seu fuso, e a conversão usa o `Temporal`, que já vem no Node 26. No banco e na rede só andam **instantes**, que são iguais no mundo todo.

## As portas

```ts src/aplicacao/portas.ts
import type { Profissional, Servico } from '../dominio/agenda.ts'

export interface Negocio {
  id: string
  nome: string
  fuso: string
  /** Muda sempre que a agenda deste negócio muda. */
  versao: string
}

export interface Pedido {
  chave: string
  profissional: string
  servico: string
  cliente: string
  telefone: string
  inicio: number
}

export interface Linha {
  id: string
  inicio: number
  profissional: string
  servico: string
  cliente: string
  telefone: string
  estado: string
}

export interface Negocios {
  achar(apelido: string): Promise<Negocio | undefined>
  /** O dono se apresenta com um crachá. */
  peloCracha(cracha: string): Promise<Negocio | undefined>
  /** Tudo daqui para dentro enxerga um negócio só. */
  agenda(negocio: string): Agenda
}

export interface Agenda {
  servico(id: string): Promise<Servico | undefined>
  equipe(): Promise<Profissional[]>
  /** Quartos de hora ocupados entre dois instantes, por profissional. */
  ocupados(de: number, ate: number): Promise<Map<string, Set<number>>>
  /** Grava tudo ou nada. A mesma chave devolve a marcação que já existe. */
  marcar(pedido: Pedido, pedacos: number[], lembrarEm: number): Promise<{ id: string } | 'ocupado'>
  cancelar(id: string): Promise<boolean>
  /** A agenda inteira, em pedaços pequenos, para não caber toda na memória. */
  tudo(): AsyncIterable<Linha>
}

export interface Lembrete {
  negocio: string
  marcacao: string
  nome: string
  fuso: string
  cliente: string
  telefone: string
  inicio: number
}

export interface Lembretes {
  /** Separa alguns para mim. Quem pedir ao mesmo tempo recebe outros. */
  pegar(quantos: number): Promise<Lembrete[]>
  enviado(l: Lembrete): Promise<void>
}

export interface Mensageiro {
  enviar(m: { chave: string; para: string; texto: string }): Promise<void>
}

export interface Gaveta {
  /** Guarda o arquivo e devolve um endereço que vale por poucos minutos. */
  guardar(nome: string, partes: AsyncIterable<string>): Promise<string>
}
```

A linha mais importante é `agenda(negocio: string): Agenda`. O negócio entra **ali**, e nenhum dos métodos da `Agenda` aceita outro. Para vazar dados, alguém teria de criar de propósito um acesso com o número errado. Esquecer o filtro numa consulta nova deixa de ser um acidente fácil.

O PostgreSQL ainda pode conferir isso por conta própria, com [segurança por linha](/conceitos/multi-tenant-no-postgresql). Seria uma segunda tranca, e está nos desafios do fim.

## Os casos de uso

```ts src/aplicacao/agenda.ts
import { pedacos, vagasDoDia } from '../dominio/agenda.ts'
import type { Agenda, Gaveta, Lembretes, Mensageiro, Negocio, Pedido } from './portas.ts'

const UM_DIA = 24 * 60 * 60_000

export class PedidoInvalido extends Error {}

const diaDe = (instante: number, fuso: string) =>
  Temporal.Instant.fromEpochMilliseconds(instante).toZonedDateTimeISO(fuso).toPlainDate()

const inicioDoDia = (dia: Temporal.PlainDate, fuso: string) => dia.toZonedDateTime(fuso).epochMilliseconds

export async function verVagas(p: {
  negocio: Negocio
  agenda: Agenda
  servico: string
  dias: number
  agora: number
}) {
  const { negocio, agenda, agora } = p
  const hoje = diaDe(agora, negocio.fuso)
  const [servico, equipe, ocupados] = await Promise.all([
    agenda.servico(p.servico),
    agenda.equipe(),
    agenda.ocupados(inicioDoDia(hoje, negocio.fuso), inicioDoDia(hoje.add({ days: p.dias }), negocio.fuso)),
  ])
  if (!servico) throw new PedidoInvalido('servico-desconhecido')

  return {
    negocio: negocio.nome,
    servico: servico.nome,
    dias: Array.from({ length: p.dias }, (_, i) => hoje.add({ days: i })).map((dia) => ({
      dia: dia.toString(),
      equipe: equipe.map((profissional) => ({
        id: profissional.id,
        nome: profissional.nome,
        vagas: vagasDoDia({
          dia,
          profissional,
          agora,
          fuso: negocio.fuso,
          minutos: servico.minutos,
          ocupados: ocupados.get(profissional.id) ?? new Set(),
        }).map((inicio) => new Date(inicio).toISOString()),
      })),
    })),
  }
}

export async function marcar(p: { negocio: Negocio; agenda: Agenda; pedido: Pedido; agora: number }) {
  const { negocio, agenda, pedido, agora } = p
  const [servico, equipe] = await Promise.all([agenda.servico(pedido.servico), agenda.equipe()])
  const profissional = equipe.find((e) => e.id === pedido.profissional)
  if (!servico || !profissional) throw new PedidoInvalido('servico-ou-profissional-desconhecido')

  // Ainda sem olhar quem já marcou: isso quem decide é o banco, na hora de gravar.
  const dia = diaDe(pedido.inicio, negocio.fuso)
  const possiveis = vagasDoDia({ dia, profissional, agora, fuso: negocio.fuso, minutos: servico.minutos, ocupados: new Set() })
  if (!possiveis.includes(pedido.inicio)) throw new PedidoInvalido('fora-do-expediente')

  return agenda.marcar(pedido, pedacos(pedido.inicio, servico.minutos), pedido.inicio - UM_DIA)
}

export async function enviarLembretes(p: {
  lembretes: Lembretes
  mensageiro: Mensageiro
  acabouOTempo: () => boolean
}) {
  const conta = { enviados: 0, falhas: 0 }
  while (!p.acabouOTempo()) {
    const lote = await p.lembretes.pegar(20)
    if (lote.length === 0) break
    for (const l of lote) {
      const hora = Temporal.Instant.fromEpochMilliseconds(l.inicio)
        .toZonedDateTimeISO(l.fuso)
        .toLocaleString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
      try {
        await p.mensageiro.enviar({ chave: l.marcacao, para: l.telefone, texto: `Oi, ${l.cliente}! ${l.nome} espera você: ${hora}.` })
        await p.lembretes.enviado(l)
        conta.enviados++
      } catch {
        conta.falhas++ // continua na lista, com a próxima tentativa já marcada
      }
    }
  }
  return conta
}

/** Uma célula que começa com = vira fórmula na planilha de quem abre. O apóstrofo impede. */
const celula = (valor: string) => `"${valor.replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`

async function* planilha(negocio: Negocio, agenda: Agenda) {
  yield 'inicio;profissional;servico;cliente;telefone;estado\n'
  for await (const l of agenda.tudo()) {
    const inicio = Temporal.Instant.fromEpochMilliseconds(l.inicio).toZonedDateTimeISO(negocio.fuso)
    const colunas = [inicio.toPlainDateTime().toString(), l.profissional, l.servico, l.cliente, l.telefone, l.estado]
    yield `${colunas.map(celula).join(';')}\n`
  }
}

export const exportar = (p: { negocio: Negocio; agenda: Agenda; gaveta: Gaveta; nome: string }) =>
  p.gaveta.guardar(`exportacoes/${p.negocio.id}/${p.nome}.csv`, planilha(p.negocio, p.agenda))
```

Quatro coisas para notar:

- **`marcar` confere o expediente, e não a ocupação.** Quem já está marcado pode mudar no milésimo seguinte. Essa resposta só o banco sabe dar, [na hora de gravar](/conceitos/agenda-de-bairro-na-digitalocean-marcar).
- **O lembrete nasce com a marcação.** `inicio - UM_DIA` vai junto, na mesma gravação. Não existe marcação sem lembrete.
- **`enviarLembretes` recebe uma pergunta sobre o tempo.** A tarefa agendada precisa saber a hora de parar, e o caso de uso não sabe o que é uma tarefa.
- **A planilha sai aos poucos.** Linha por linha, sem montar tudo na memória de um contêiner de 1 GiB.

O apóstrofo em `celula` fecha uma porta pouco conhecida. Um cliente chamado `=HYPERLINK(...)` viraria um link vivo na planilha do dono do salão.

## Dois programas, uma regra

**O mesmo código, dois jeitos de ligar**

```fluxo
[web.ts e servidor.ts] ficam no ar e respondem ao celular
[Regra] marcar, ver vagas, exportar, lembrar
[lembrar.ts] acorda, usa a mesma regra e sai
```

São dois processos no App Platform, com tamanhos e preços diferentes. Como a regra está separada, nenhum dos dois precisou de uma cópia dela.

## O que o projeto instala

```json package.json
{
  "name": "encaixe",
  "private": true,
  "type": "module",
  "engines": { "node": "26.x" },
  "scripts": {
    "start": "node src/servidor.ts",
    "migrar": "node src/migrar.ts",
    "lembrar": "node src/lembrar.ts",
    "tipos": "tsc",
    "test": "node --test --test-concurrency=1 testes/*.test.ts"
  },
  "dependencies": {
    "@aws-sdk/client-s3": "3.1197.0",
    "@aws-sdk/lib-storage": "3.1197.0",
    "@aws-sdk/s3-request-presigner": "3.1197.0",
    "@hono/node-server": "2.2.0",
    "hono": "5.0.6",
    "pg": "8.23.1"
  },
  "devDependencies": {
    "@types/node": "26.6.12",
    "@types/pg": "8.23.1",
    "embedded-postgres": "18.7.0-beta.19",
    "typescript": "7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2025",
    "lib": ["esnext"],
    "types": ["node"],
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src", "testes", "medir"]
}
```

Seis bibliotecas em produção. O `embedded-postgres` só existe no desenvolvimento: ele traz um PostgreSQL inteiro para os testes, sem instalar nada no sistema.

> [!nao] O filtro em cada consulta
>
> `where negocio = $1` escrito à mão em quarenta consultas funciona até a quadragésima primeira. Num SaaS, esse esquecimento mostra os clientes de um salão ao concorrente da mesma rua. Dê ao erro **um lugar só** para acontecer, e teste esse lugar.

> [!atencao] Um banco para todos tem preço
>
> Se um cliente grande exigir os dados num banco separado, ou se um deles crescer mais do que todos os outros juntos, este desenho aperta. A saída costuma ser mover **aquele** cliente para um banco próprio. Como o acesso nasce em `agenda(negocio)`, é ali que a escolha do banco entraria.
