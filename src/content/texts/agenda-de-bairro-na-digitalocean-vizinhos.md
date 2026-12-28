> [!definicao]
>
> O **vizinho barulhento** é o cliente que, sem fazer nada de errado, consome o que é de todos. Num sistema dividido, a justiça não aparece sozinha: alguém precisa escrever a regra.

> [!analogia] Os chuveiros do acampamento
>
> São sete chuveiros para dez turmas. Uma turma de sessenta volta da trilha de lama e corre para lá. Sem regra, ela ocupa os sete por uma hora. A monitora combina: **dois chuveiros por turma** de cada vez. Os sessenta fazem fila, e as outras turmas tomam banho como em qualquer dia.

```animacao
chuveiros-do-acampamento-digitalocean
```

## Onde o banco trava

Uma profissional muito procurada abre a agenda do mês. Duzentas pessoas tocam no mesmo horário. No banco, uma grava, e as outras **esperam** para saber se ela vai confirmar ou desistir. Esperar ali não gasta processador. Gasta uma **conexão**, que fica presa até o fim.

Cada cópia do programa tem sete conexões. Sete pessoas esperando bastam para que todos os **outros** salões parem.

## A vez de cada um

```ts src/infra/vez.ts
export class MuitaGente extends Error {}

/**
 * Cada negócio usa no máximo algumas conexões ao mesmo tempo.
 * Os outros pedidos dele esperam aqui fora, sem segurar o banco de ninguém.
 */
export function criarVez(aoMesmoTempo = 2, naEspera = 50) {
  const filas = new Map<string, { usando: number; espera: (() => void)[] }>()

  return async function naVez<T>(negocio: string, fazer: () => Promise<T>): Promise<T> {
    const fila = filas.get(negocio) ?? { usando: 0, espera: [] }
    filas.set(negocio, fila)
    if (fila.usando < aoMesmoTempo) fila.usando++
    else if (fila.espera.length >= naEspera) throw new MuitaGente()
    else await new Promise<void>((chamar) => fila.espera.push(chamar)) // recebe o lugar de quem saiu
    try {
      return await fazer()
    } finally {
      const proximo = fila.espera.shift()
      if (proximo) proximo()
      else if (--fila.usando === 0) filas.delete(negocio)
    }
  }
}
```

Cada negócio tem dois lugares e uma fila de cinquenta. Quem não cabe nem na fila recebe **429**, "tente de novo", com o tempo de espera. Recusar rápido é um serviço: o celular sabe o que fazer, em vez de girar por trinta segundos.

No programa web, as rotas que trabalham de verdade passam por `naVez`. A busca do negócio pelo apelido fica de fora: é curta, não espera trava nenhuma, e sem ela não se sabe de quem é a vez.

## As conexões

```ts src/infra/banco.ts
import pg from 'pg'

/** Poucas conexões por cópia do programa: o plano de 1 GiB do banco aceita 22 no total. */
export function abrirBanco(endereco: string, opcoes: { max?: number; ca?: string } = {}) {
  const url = new URL(endereco)
  url.searchParams.delete('sslmode') // senão o pg ignora o certificado que passamos abaixo
  const banco = new pg.Pool({
    connectionString: url.toString(),
    max: opcoes.max ?? 7,
    ssl: opcoes.ca ? { ca: opcoes.ca } : false,
    connectionTimeoutMillis: 5_000,
    // A rede privada do App Platform esquece conexões paradas há minutos, sem avisar ninguém.
    keepAlive: true,
    keepAliveInitialDelayMillis: 30_000,
    idleTimeoutMillis: 60_000,
  })
  banco.on('error', (erro) => console.error('conexão parada caiu:', erro.message))
  return banco
}

export async function transacao<T>(banco: pg.Pool, fazer: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const conexao = await banco.connect()
  try {
    await conexao.query('begin')
    const resultado = await fazer(conexao)
    await conexao.query('commit')
    return resultado
  } catch (erro) {
    await conexao.query('rollback').catch(() => {})
    throw erro
  } finally {
    conexao.release()
  }
}
```

Quatro linhas que custam uma tarde a quem não as conhece:

| Linha | O que evita |
| --- | --- |
| `max: 7` | Duas cópias pedem 14, e o pool tem 15 |
| `keepAlive` a cada 30 segundos | A rede privada do App Platform descarta conexões paradas há minutos, sem avisar |
| Apagar `sslmode` do endereço | A biblioteca ignoraria o certificado da DigitalOcean |
| `on('error')` | Uma conexão parada que cai derrubaria o programa inteiro |

## O pool no meio

Entre o programa e o banco fica o [pool de conexões](/conceitos/pool-de-conexoes-na-digitalocean), que é um PgBouncer pronto. No modo `transaction`, ele empresta uma conexão real por **transação**. Isso proíbe guardar coisas na conexão entre uma transação e outra.

O programa respeita a regra, e queríamos prova. Ligamos um PgBouncer com a mesma configuração:

```text local/pgbouncer.ini
; O mesmo aperto do pool na DigitalOcean: modo transaction e quinze conexões reais.
[databases]
postgres = host=127.0.0.1 port=25601

[pgbouncer]
listen_addr = 127.0.0.1
listen_port = 25632
unix_socket_dir =
auth_type = plain
auth_file = local/usuarios.txt
pool_mode = transaction
default_pool_size = 15
```

O arquivo `local/usuarios.txt` tem uma linha, `"web" "lab"`. Com ele ligado, `PORTA_DO_POOL=25632 npm test` passa todos os testes por dentro do pool. Os dezesseis passaram. É o mesmo programa que a DigitalOcean usa, mas não é o pool dela.

## A medição

Uma multidão de duzentas pessoas disputa poucos horários de um salão. Enquanto isso, os outros 299 salões marcam no ritmo de sempre:

```ts medir/vizinho.ts
// Um negócio abre a agenda e duzentas pessoas brigam pelo mesmo horário. Como ficam os outros?
import { abrirBanco } from '../src/infra/banco.ts'
import { negociosPostgres } from '../src/infra/negocios-postgres.ts'
import { criarVez } from '../src/infra/vez.ts'
import { criarWeb } from '../src/web.ts'
import { agora, p95, prepararMedicao } from './preparar.ts'

const banco = await prepararMedicao()

async function medir(nome: string, naVez: ReturnType<typeof criarVez>, comMultidao: boolean) {
  const conexao = abrirBanco(banco.endereco)
  const web = criarWeb({ negocios: negociosPostgres(conexao), gaveta: { guardar: async () => '' }, agora, naVez })
  const marcar = async (apelido: string, dia: number, hora: number) => {
    const { status } = await web.request(`/n/${apelido}/marcacoes`, {
      method: 'POST',
      headers: { 'idempotency-key': crypto.randomUUID() },
      body: JSON.stringify({
        profissional: 'lia',
        servico: 'barba',
        cliente: 'Bia',
        telefone: '0',
        inicio: `2027-03-${String(dia).padStart(2, '0')}T${String(hora).padStart(2, '0')}:30:00-03:00`,
      }),
    })
    return status
  }
  const fim = performance.now() + 6_000
  const estados = new Map<number, number>()
  const multidao = async () => {
    while (performance.now() < fim) {
      const estado = await marcar('negocio-0', 2 + Math.floor(Math.random() * 5), 9 + Math.floor(Math.random() * 8))
      estados.set(estado, (estados.get(estado) ?? 0) + 1)
      if (estado === 429) await new Promise((r) => setTimeout(r, 2_000)) // o celular obedece ao retry-after
    }
  }
  const tempos: number[] = []
  const vizinhos = async () => {
    for (let i = 1; performance.now() < fim; i++) {
      const inicio = performance.now()
      await marcar(`negocio-${1 + (i % 299)}`, 8 + (i % 5), 9 + (i % 8))
      tempos.push(performance.now() - inicio)
      await new Promise((r) => setTimeout(r, 10))
    }
  }
  await Promise.all([vizinhos(), ...(comMultidao ? Array.from({ length: 200 }, multidao) : [])])
  await conexao.end()
  console.log(`${nome}: vizinho p95 ${p95(tempos).toFixed(0)} ms em ${tempos.length} marcações; multidão`, Object.fromEntries(estados))
}

await medir('sem multidão', criarVez(), false)
await medir('multidão, sem a vez', criarVez(Infinity, Infinity), true)
await medir('multidão, com a vez', criarVez(), true)
await banco.desligar()
```

| Situação | Espera do vizinho (95% em até) | Marcações dos vizinhos em 6 s |
| --- | --- | --- |
| Sem multidão | 4 ms | 453 |
| Multidão, sem a regra | 128 ms | 51 |
| Multidão, com a regra | 5 ms | 480 |

Olhe a última coluna. Sem a regra, os vizinhos conseguiram fazer **um nono** das marcações. Na outra rodada que fizemos, foram 135 ms e 5 ms.

A multidão também mudou: com a regra, 444 pedidos dela receberam "tente de novo". Alguém sempre espera. A regra decide **quem**.

> [!nao] Aumentar o pool
>
> O banco reclama de conexão, e a primeira ideia é pedir mais. Com cinquenta conexões, a multidão ocupa cinquenta. Um processador só não atende cinquenta de uma vez, e tudo fica mais lento junto. O número certo é pequeno, com fila do lado de fora.

> [!atencao] A regra vale por cópia
>
> Cada cópia do programa conta sozinha. Com duas, um negócio pode usar quatro conexões ao todo. Com dez cópias, seriam vinte, e a proteção sumiria. Se o serviço crescer até lá, a conta precisa ir para um lugar comum, ou cada negócio precisa cair sempre na mesma cópia.
