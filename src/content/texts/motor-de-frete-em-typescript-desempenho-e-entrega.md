> [!definicao]
>
> Medimos duas coisas: **a conta**, sozinha, e **o caminho inteiro**, com rede e validação. Acelerar só a primeira não adianta se a demora mora na segunda.

> [!analogia] A mudança de casa
>
> Você pode comprar um caminhão mais rápido. Ou pode parar de levar **uma caixa por viagem**. O caminhão novo economiza minutos. Encher o que você já tem economiza a tarde. Antes de trocar o motor, conte as viagens.

```animacao
uma-caixa-por-viagem-typescript
```

## Os pacotes

```ts carga/pacotes.ts
import { type Pacote, UFS, centavos, gramas, milimetros } from '../src/dominio/medidas.ts'
import type { Condicao, Regra, Servico, Tabela } from '../src/dominio/regras.ts'

/** Sorteio com semente: a mesma semente dá sempre os mesmos pacotes. */
export function sorteador(semente: number) {
  return (limite: number) => (semente = (semente * 48271) % 2147483647) % limite
}

export function sortearPacotes(quantos: number, sorte = sorteador(7)): Pacote[] {
  return Array.from({ length: quantos }, () => ({
    uf: UFS[sorte(UFS.length)]!,
    peso: gramas(1 + sorte(30_000)),
    lados: [milimetros(50 + sorte(400)), milimetros(50 + sorte(400)), milimetros(20 + sorte(300))],
    valor: centavos(1000 + sorte(100_000)),
    fragil: sorte(5) === 0,
  }))
}

/** Uma tabela do tamanho das de verdade: doze serviços, trinta faixas, quarenta regras cada. */
export function tabelaGrande(sorte = sorteador(11)): Tabela {
  const ufs = () => UFS.filter(() => sorte(3) === 0)
  const pergunta = (): Condicao => [
    { campo: 'uf', em: ufs() } as const,
    { campo: 'uf', em: ufs() } as const,
    { campo: 'peso', acimaDe: gramas(sorte(30_000)) } as const,
    { campo: 'valor', ate: centavos(sorte(100_000)) } as const,
    { campo: 'fragil', igual: sorte(2) === 0 } as const,
  ][sorte(5)]!
  const regra = (n: number): Regra => ({
    nome: `regra ${n}`,
    quando: { todas: [pergunta(), sorte(2) ? pergunta() : { nao: pergunta() }, { alguma: [pergunta(), pergunta()] }] },
    faca: sorte(2)
      ? { tipo: 'somar', valor: centavos(sorte(500)) }
      : { tipo: 'porcentagem', pontos: sorte(300), sobre: sorte(2) ? 'frete' : 'mercadoria' },
  })
  const servico = (n: number): Servico => ({
    id: `serviço ${n}`,
    destinos: [UFS.slice(0, 9), UFS.slice(9, 18), UFS.slice(18)].map((doDestino, d) => ({
      ufs: doDestino,
      prazoDias: 2 + d,
      faixas: Array.from({ length: 30 }, (_, f) => ({ ate: gramas((f + 1) * 1000), preco: centavos(1500 + f * 300 + d * 500) })),
    })),
    regras: Array.from({ length: 40 }, (_, r) => regra(r)),
  })
  return { versao: 'grande', servicos: Array.from({ length: 12 }, (_, n) => servico(n)) }
}
```

O sorteio com **semente** faz todo mundo medir a mesma coisa. A tabela imita o tamanho das reais: doze serviços, com quarenta regras cada.

## Quem mede

```ts carga/carga.ts
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { criarCliente } from '../src/cliente/cliente.ts'
import { contrato } from '../src/contrato/contrato.ts'
import { cotarLendo } from '../src/dominio/calculo.ts'
import { type Calculadora, compilar } from '../src/dominio/compilar.ts'
import { montar } from '../src/montar.ts'
import { sortearPacotes, tabelaGrande } from './pacotes.ts'

const pacotes = sortearPacotes(100_000)
const tabela = tabelaGrande()

const antes = performance.now()
const rapida = compilar(tabela)
const preparo = performance.now() - antes

function medir(cotar: Calculadora) {
  let melhor = Infinity
  let soma = 0
  for (let volta = 0; volta < 5; volta++) {
    soma = 0
    const inicio = performance.now()
    for (const p of pacotes) for (const c of cotar(p)) soma += c.preco
    melhor = Math.min(melhor, performance.now() - inicio)
  }
  return { 'cotações por segundo': Math.round((pacotes.length / melhor) * 1000), 'microssegundos por pacote': +((melhor * 1000) / pacotes.length).toFixed(1), soma }
}
console.table({ 'lendo as regras': medir((p) => cotarLendo(tabela, p)), compilada: medir(rapida) })
console.log(`Preparar a tabela: ${preparo.toFixed(1)} ms`)

// O caminho inteiro: cliente, rede local, validação, conta e validação da resposta.
const pasta = mkdtempSync(join(tmpdir(), 'frete-'))
const { servidor, fechar } = montar({ banco: join(pasta, 'f.db'), tabela: 'dados/tabela.json', avisar: () => {} })
servidor.listen(0, '127.0.0.1')
await once(servidor, 'listening')
const cliente = criarCliente(contrato, `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`)
const dez = pacotes.slice(0, 10_000)

async function cronometrar(fazer: () => Promise<unknown>) {
  const inicio = performance.now()
  await fazer()
  return Math.round(performance.now() - inicio)
}
const [umPorUm, emLote] = [
  async () => {
    for (const p of dez) if (!(await cliente.cotar(p)).ok) throw new Error('falhou')
  },
  async () => {
    for (let i = 0; i < dez.length; i += 1000) if (!(await cliente.cotarLote(dez.slice(i, i + 1000))).ok) throw new Error('falhou')
  },
]
await cronometrar(emLote)
console.table({ '10 mil pacotes, um por pedido': { ms: await cronometrar(umPorUm) }, '10 mil pacotes, mil por pedido': { ms: await cronometrar(emLote) } })

fechar()
servidor.close()
servidor.closeAllConnections()
rmSync(pasta, { recursive: true })
```

A coluna `soma` não é enfeite. Se as duas versões somarem valores diferentes, a rápida está errada, e a comparação não vale nada. Ela também impede o Node.js de perceber que ninguém usa o resultado e pular a conta.

```bash
npm run carga
```

Uma das três rodadas, com Node.js 26 num computador com 16 processadores lógicos. As outras ficaram próximas.

```text
┌─────────────────┬──────────────────────┬───────────────────────────┬─────────────┐
│ (index)         │ cotações por segundo │ microssegundos por pacote │ soma        │
├─────────────────┼──────────────────────┼───────────────────────────┼─────────────┤
│ lendo as regras │ 16714                │ 59.8                      │ 10049631750 │
│ compilada       │ 75625                │ 13.2                      │ 10049631750 │
└─────────────────┴──────────────────────┴───────────────────────────┴─────────────┘
Preparar a tabela: 11.0 ms
┌────────────────────────────────┬──────┐
│ (index)                        │ ms   │
├────────────────────────────────┼──────┤
│ 10 mil pacotes, um por pedido  │ 2001 │
│ 10 mil pacotes, mil por pedido │ 27   │
└────────────────────────────────┴──────┘
```

| O que mudou | Efeito |
| --- | --- |
| Tabela compilada por estado | De 60 para 13 microssegundos por pacote |
| Mil pacotes por pedido | De 2.001 para 27 ms, com a mesma conta |

**Leia com cuidado.** O lote ganha tanto porque a versão “um por pedido” espera cada resposta antes de mandar a próxima. Com muitos pedidos ao mesmo tempo, a diferença diminui. E a segunda tabela usa os preços do `tabela.json`, que é pequeno: ali quase todo o tempo é rede e JSON.

**O que não melhorou:** a versão compilada ainda monta um objeto por cotação e uma lista de regras aplicadas. Dá para escrever só números num vetor e ir além, mas a resposta deixaria de explicar o preço. Preferimos a explicação.

## O tempo de quem programa

Tipos complicados podem deixar o editor lento. Dá para medir isso também:

```bash
npx tsc --extendedDiagnostics
```

O TypeScript 7, com o compilador reescrito em Go, conferiu este projeto em cerca de 0,15 s, segundo o próprio relatório. A linha `Instantiations` mostra quanto trabalho os tipos deram: aqui, 121 mil. Se esse número saltar depois de uma mudança sua, simplifique o tipo.

## Os testes

O `npm test` confere os tipos e depois roda os sete testes:

```text
✔ a versão compilada dá o mesmo resultado que a versão escrita para ser lida
✔ grátis, frágil, seguro e recusa
✔ dado estranho é recusado com o endereço do erro
✔ a resposta se perde, o cliente repete, e existe um envio só
✔ o que não pode ser repetido é tentado uma vez só
✔ o envio só anda pelos caminhos que existem
✔ tabela com defeito é recusada, e a antiga continua valendo
```

O último publica uma tabela com `"acimaDe": "caro"` enquanto o servidor atende. O aviso aponta `/servicos/0/regras/1`, e a próxima contratação segue com o preço antigo.

## A entrega

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production BANCO=/dados/fretes.db TABELA=/config/tabela.json
WORKDIR /app
COPY package.json ./
COPY src ./src
RUN mkdir /dados && chown node /dados
USER node
VOLUME /dados
EXPOSE 3000
CMD ["node", "src/main.ts"]
```

Não há `npm install`: as dependências só conferem tipos, e isso acontece antes, na esteira de integração. Não executamos este contêiner aqui; o servidor foi testado direto no Node.js.

- [ ] `npm test` obrigatório antes de publicar, porque o Node.js **não confere** tipos ao rodar
- [ ] Login: hoje qualquer um contrata um envio
- [ ] Tabela nova testada com pedidos reais de ontem, comparando os preços
- [ ] Alerta para “Tabela recusada” e para `preco-mudou` em excesso
- [ ] Cópia de segurança do banco, incluindo a volta

## Para ir além

1. Faça o esquema recusar faixas fora de ordem, com o endereço da faixa errada.
2. Guarde a versão da tabela em cada envio. Que tipo muda, e o que o compilador aponta em seguida?
3. Escreva um programa que recebe duas tabelas e os pedidos do mês e mostra quanto a empresa ganharia ou perderia.

> [!nao] Achar que rodar é conferir
>
> `node src/main.ts` apaga os tipos sem ler. Um projeto cheio de erros de tipo roda do mesmo jeito. Quem confere é o `tsc`, e ele precisa estar na esteira.

> [!atencao] O que ficou de fora
>
> Coleta agendada, etiqueta, rastreio por transportadora e impostos. O motor também não conhece distância, só estado. São campos e regras a mais, e o desenho já mostra onde cada um entraria.
