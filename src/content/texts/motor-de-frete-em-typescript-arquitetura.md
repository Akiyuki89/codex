> [!definicao]
>
> **Arquitetura limpa** é deixar a regra do negócio no centro, sem depender de ferramenta. Em TypeScript, o próprio compilador vira fiscal: se uma peça não cumpre o combinado, o projeto não passa.

> [!analogia] O adaptador de viagem
>
> O secador foi feito para a tomada do seu país. No exterior, você não abre o secador para trocar os fios. Põe um **adaptador** entre ele e a parede. A regra do frete é o secador. O SQLite, o arquivo JSON e o HTTP são paredes diferentes.

```animacao
adaptador-de-viagem-typescript
```

## Quem conhece quem

| Pasta | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | Quanto custa? O envio pode mudar de situação? | Ninguém |
| `contrato` | O que entra e sai pela rede? | O domínio |
| `aplicacao` | Em que ordem as coisas acontecem? | O domínio e o contrato |
| `infra`, `http`, `cliente` | Com que ferramenta? | Todas de cima |

Repare que `cliente` e `http` não se conhecem. Os dois só conhecem o contrato.

## Os casos de uso

```ts src/aplicacao/fretes.ts
import type { Contrato, Funcoes, Recusa } from '../contrato/contrato.ts'
import type { Calculadora } from '../dominio/compilar.ts'
import { type Envio, avancar } from '../dominio/envio.ts'

export interface Tabelas {
  calcular: Calculadora
}

export interface Envios {
  /** Grava o envio, ou devolve o que já existe com o mesmo pedido. */
  criar(envio: Envio): Envio
  buscar(id: string): Envio | null
  /** Lê, muda e grava sem ninguém no meio. Se `mudar` devolver null, nada é gravado. */
  mudar(id: string, mudar: (envio: Envio) => Envio | null): Envio | null
}

interface Portas {
  tabelas: Tabelas
  envios: Envios
  agora: () => number
  novoId: () => string
}

const recusar = (falha: Recusa) => ({ ok: false as const, falha })
const certo = <T>(valor: T) => ({ ok: true as const, valor })

/** Os casos de uso têm exatamente a forma do contrato. Faltou um, não compila. */
export function criarFretes({ tabelas, envios, agora, novoId }: Portas): Funcoes<Contrato, Recusa, false> {
  return {
    cotar: (pacote) => certo(tabelas.calcular(pacote)),
    cotarLote: (pacotes) => certo(pacotes.map((p) => tabelas.calcular(p))),

    contratar({ pedido, servico, precoVisto, pacote }) {
      const cotacao = tabelas.calcular(pacote).find((c) => c.servico === servico)
      const novo = cotacao && { situacao: 'contratado' as const, id: novoId(), pedido, servico, preco: cotacao.preco }
      if (!novo) return recusar({ tipo: 'servico-nao-atende' })
      if (novo.preco !== precoVisto) return recusar({ tipo: 'preco-mudou', preco: novo.preco })
      const gravado = envios.criar(novo)
      const mesmo = gravado.servico === servico && gravado.preco === precoVisto
      return mesmo ? certo(gravado) : recusar({ tipo: 'pedido-ja-usado' })
    },

    consultar({ id }) {
      const envio = envios.buscar(id)
      return envio ? certo(envio) : recusar({ tipo: 'nao-existe' })
    },

    registrar({ id }, evento) {
      const mudado = envios.mudar(id, (envio) => avancar(envio, evento, agora()))
      if (mudado) return certo(mudado)
      const atual = envios.buscar(id)
      return recusar(atual ? { tipo: 'fora-de-hora', situacao: atual.situacao } : { tipo: 'nao-existe' })
    },
  }
}
```

O que olhar neste arquivo:

- **O tipo de retorno.** `Funcoes<Contrato, …>` é calculado a partir da lista de rotas. Se alguém criar uma rota nova e esquecer o caso de uso, o erro aparece aqui, antes de rodar.
- **`Envios` é uma porta.** Em TypeScript, um objeto serve se tiver **a forma certa**. Ninguém escreve `implements`.
- **Recusa é um valor.** `servico-nao-atende` não é exceção: é uma resposta possível, com nome, e quem chama é obrigado a olhar.
- **`precoVisto`** protege o cliente. Se a tabela mudou entre a cotação e o clique, ele recebe o preço novo em vez de uma surpresa na fatura.

## Trocar a tabela com o sistema no ar

O arquivo muda, o motor percebe em meio segundo e **confere antes de usar**:

```ts src/infra/tabela-em-arquivo.ts
import { readFileSync, unwatchFile, watchFile } from 'node:fs'
import type { Tabelas } from '../aplicacao/fretes.ts'
import { ler } from '../contrato/esquema.ts'
import * as formas from '../contrato/formas.ts'
import { compilar } from '../dominio/compilar.ts'

function carregar(caminho: string) {
  const lida = ler(formas.tabela, JSON.parse(readFileSync(caminho, 'utf8')))
  if (!lida.ok) throw new Error(lida.erros.slice(0, 5).join('; '))
  return { versao: lida.valor.versao, calcular: compilar(lida.valor) }
}

/** Troca de tabela sem desligar. Se a nova vier com defeito, a antiga continua valendo. */
export function tabelaEmArquivo(caminho: string, avisar: (texto: string) => void): Tabelas & { fechar(): void } {
  let atual = carregar(caminho) // na partida, defeito derruba: não há antiga para usar
  watchFile(caminho, { interval: 500 }, () => {
    try {
      atual = carregar(caminho)
      avisar(`Tabela ${atual.versao} em uso`)
    } catch (erro) {
      avisar(`Tabela recusada, segue a ${atual.versao}. ${(erro as Error).message}`)
    }
  })
  return {
    calcular: (pacote) => atual.calcular(pacote),
    fechar: () => unwatchFile(caminho),
  }
}
```

**Uma tabela nova chega**

```fluxo
Ler o arquivo
Conferir com o esquema: tipos, limites e nomes
Compilar para a forma rápida
Trocar: uma atribuição, e o próximo pedido já usa a nova
Deu erro em qualquer passo: fica a antiga, e o motivo vai para o aviso
```

O `atual` só muda **depois** que tudo deu certo. Não existe momento em que o motor esteja com meia tabela.

## A montagem

```ts src/montar.ts
import { randomUUID } from 'node:crypto'
import { criarFretes } from './aplicacao/fretes.ts'
import { contrato } from './contrato/contrato.ts'
import { criarServidor } from './http/servidor.ts'
import { enviosNoSqlite } from './infra/envios-sqlite.ts'
import { tabelaEmArquivo } from './infra/tabela-em-arquivo.ts'

/** O único arquivo que conhece todas as peças. */
export function montar({ banco, tabela, avisar }: { banco: string; tabela: string; avisar: (texto: string) => void }) {
  const tabelas = tabelaEmArquivo(tabela, avisar)
  const fretes = criarFretes({ tabelas, envios: enviosNoSqlite(banco), agora: Date.now, novoId: randomUUID })
  return { servidor: criarServidor(contrato, fretes), fechar: () => tabelas.fechar() }
}
```

```ts src/main.ts
import { montar } from './montar.ts'

const { BANCO = 'fretes.db', TABELA = 'dados/tabela.json', PORT = '3000' } = process.env
const { servidor, fechar } = montar({ banco: BANCO, tabela: TABELA, avisar: console.log })
servidor.listen(Number(PORT), () => console.log(`Motor de frete na porta ${PORT}`))

process.once('SIGTERM', () => {
  fechar()
  servidor.close(() => process.exit(0))
})
```

```bash
npm install
npm start
```

> [!nao] Interface para tudo
>
> Criar `ICalculadora`, `IPacoteService` e uma classe para cada uma não é arquitetura. Aqui há duas portas, porque há duas coisas que trocamos de verdade: onde ficam os envios e de onde vem a tabela.

> [!atencao] O contrato no meio do caminho
>
> Alguém pode argumentar que o caso de uso não deveria conhecer o contrato da rede. Aqui a troca foi consciente: ganhamos a garantia de que nenhuma rota fica sem dono. Num sistema com fila, linha de comando e rede chamando a mesma regra, vale separar os dois.
