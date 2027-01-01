> [!definicao]
>
> Montar leva cinco minutos. **Manter** é outra história: dimensionar, espalhar, vigiar, copiar e atualizar. Este artigo é a lista do que decidir **antes** de ir para o ar.

> [!analogia] Abrir três filiais
>
> Abrir a segunda e a terceira pizzaria não é só alugar salas. Onde ficam, para uma enchente não fechar todas? Quem cobre a folga? Como saber se uma está lotada e outra vazia? O Beto fez uma **planilha antes de assinar o contrato**.

```animacao
tres-filiais-redis
```

## Quantos nós

A conta começa pela memória:

```js planejar.js
function planejar({ dadosGB, escritasPorSegundo, nosGB = 16, folga = 0.6 }) {
  const porMemoria = Math.ceil(dadosGB / (nosGB * folga))
  const porEscrita = Math.ceil(escritasPorSegundo / 60000)
  const principais = Math.max(3, porMemoria, porEscrita)
  return { principais, total: principais * 2, dadosPorNo: (dadosGB / principais).toFixed(1) + ' GB' }
}
console.log('Loja média:  ', planejar({ dadosGB: 20, escritasPorSegundo: 15000 }))
console.log('Muitos dados:', planejar({ dadosGB: 120, escritasPorSegundo: 40000 }))
console.log('Muita escrita:', planejar({ dadosGB: 30, escritasPorSegundo: 400000 }))
```

O resultado:

```text saída
Loja média:   { principais: 3, total: 6, dadosPorNo: '6.7 GB' }
Muitos dados: { principais: 13, total: 26, dadosPorNo: '9.2 GB' }
Muita escrita: { principais: 7, total: 14, dadosPorNo: '4.3 GB' }
```

Os números de partida são conservadores, e são **nossos**: 60% da memória para dados e 60 mil escritas por segundo por nó. Meça os seus com `redis-benchmark` e os seus comandos.

Por que só 60%? Porque a gravação em disco, as réplicas e a mudança de gavetas pedem memória extra.

## Nó pequeno ou grande?

| | Muitos pequenos (8 a 25 GB) | Poucos grandes (100 GB) |
| --- | --- | --- |
| Recuperar um que caiu | Minutos | Uma hora ou mais |
| Pausa ao gravar em disco | Curta | Longa |
| O que se perde quando um cai | Um pedaço pequeno | Um pedaço enorme |
| Trabalho de manter | Maior | Menor |

Na dúvida, mais para o pequeno.

## Onde colocar

- **Três zonas** diferentes do provedor.
- A réplica **nunca** na mesma zona do seu principal.
- Todos na **mesma região**: entre cidades distantes, os nós se acham mortos à toa.

## Configuração de partida

```ini
cluster-enabled yes
cluster-node-timeout 15000
cluster-require-full-coverage no
cluster-allow-reads-when-down no
maxmemory 10gb
maxmemory-policy volatile-lru
appendonly yes
tls-cluster yes
```

Com máquinas que trocam de endereço, acrescente `cluster-announce-hostname`, para os nós serem achados pelo nome.

## O que vigiar

```js vigiar.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()
for (let i = 0; i < 2000; i++) await cluster.set(`cliente:${i}`, 'x')

const alertas = []
const chaves = []
for (const no of cluster.masters) {
  const c = await cluster.nodeClient(no)
  const info = await c.info()
  const campo = (n) => info.match(new RegExp(`^${n}:(.*)\\r?$`, 'm'))?.[1].trim()
  const estado = await c.sendCommand(['CLUSTER', 'INFO'])
  chaves.push(await c.dbSize())
  console.log(no.address, '| réplicas', campo('connected_slaves'), '| chaves', chaves.at(-1), '| memória', campo('used_memory_human'))
  if (!estado.includes('cluster_state:ok')) alertas.push(`${no.address} vê o cluster com defeito`)
  if (campo('connected_slaves') === '0') alertas.push(`${no.address} está sem réplica`)
}
if (Math.max(...chaves) > Math.min(...chaves) * 1.5) alertas.push('distribuição desigual')
console.log(alertas.length ? alertas : 'Nenhum alerta')
cluster.destroy()
```

O resultado:

```text saída
127.0.0.1:7001 | réplicas 1 | chaves 664 | memória 2.64M
127.0.0.1:7002 | réplicas 1 | chaves 660 | memória 2.64M
127.0.0.1:7003 | réplicas 1 | chaves 676 | memória 2.65M
Nenhum alerta
```

| Alerta | Por quê |
| --- | --- |
| `cluster_slots_assigned` menor que 16384 | Gavetas sem dono |
| Principal com zero réplicas | A próxima queda derruba o pedaço |
| Um nó com muito mais memória | Hash tag larga ou chave gigante |
| Muitos `MOVED` | Programa com o cliente errado |

## Cópias de segurança

Cada principal tem um pedaço, e a cópia precisa de **todos**:

```text
redis-cli --cluster backup 127.0.0.1:7001 /copias/2027-01-10
```

Ele baixa um arquivo RDB de cada principal e anota quais gavetas cada um tinha. Os instantes são **ligeiramente diferentes** entre os nós. Restaurar exige um cluster com a mesma divisão de gavetas. Ensaie.

## Atualizar sem parar

1. Atualize as **réplicas**, uma a uma, e espere cada uma alcançar.
2. Em cada réplica já nova, `CLUSTER FAILOVER`: ela vira principal.
3. Atualize os antigos principais, que agora são réplicas.

Entre um passo e outro, `redis-cli --cluster check` deve dizer que está tudo certo.

## Você ou o provedor?

Nos serviços gerenciados de Redis ou Valkey das grandes nuvens, a parte de trocar nó, copiar e atualizar é deles. Você paga mais por gigabyte e perde alguns comandos de administração. Para uma equipe pequena, costuma compensar. Monte o seu se há exigência de onde o dado mora, ou se a conta ficou grande o bastante para pagar alguém que cuide.

> [!atencao] Ensaie a queda com o sistema de verdade
>
> Um cluster que nunca perdeu um nó é um cluster que ninguém sabe se funciona. Em horário calmo, derrube um principal **de propósito** e olhe o site. Descobrir ali que o programa não reconecta é muito melhor que descobrir na promoção de fim de ano.
