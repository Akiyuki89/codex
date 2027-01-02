> [!definicao]
>
> O **Amazon ElastiCache** é um serviço que mantém servidores de **cache**: dados guardados na memória, prontos em menos de um milissegundo. A AWS cuida da máquina, da troca quando ela quebra e das atualizações. Você escolhe o programa que roda dentro: **Valkey**, **Redis OSS** ou **Memcached**.

> [!analogia] A bancada ao lado do fogão
>
> O depósito tem de tudo, mas fica no fundo. Por isso o sal, o óleo e a colher ficam na **bancada**, ao lado do fogão. A bancada é pequena e, no fim do dia, alguém pode limpar tudo. Não faz mal: o **depósito** continua lá. O cache é a bancada. O banco de dados é o depósito.

```animacao
bancada-do-fogao-aws
```

## Os três motores

| | Valkey | Redis OSS | Memcached |
|---|---|---|---|
| O que é | a continuação aberta do Redis, mantida pela Linux Foundation | o Redis de antes da mudança de licença | um cache mais antigo e mais enxuto |
| Versões no ElastiCache | 7.2 a 9.2 | até a **7.1** | 1.6 |
| Guarda | texto, listas, conjuntos, placares, hashes | o mesmo | só texto por chave |
| Réplica e troca automática | sim | sim | não |
| Preço do nó | **20% menor** | cheio | cheio |
| Usa vários núcleos para os comandos | em parte | em parte | sim |

O Valkey nasceu em 2024, quando o Redis trocou de licença. Os comandos são os mesmos, e o programa que usa Redis costuma funcionar sem mudar uma linha. A história completa está em [Valkey](/conceitos/valkey).

As versões 4 e 5 do Redis OSS saíram do suporte padrão em 31 de janeiro de 2026. Quem ficou nelas paga um adicional de suporte estendido. O caminho é ir para o Valkey, e a troca é feita no próprio cluster.

## O que o Memcached não faz

Uma lista dos mais vendidos mostra a diferença. No Valkey, o placar é um tipo pronto:

```bash
valkey-cli ZINCRBY mais-vendidos 3 manga
valkey-cli ZINCRBY mais-vendidos 5 uva
valkey-cli ZINCRBY mais-vendidos 4 manga
valkey-cli ZREVRANGE mais-vendidos 0 1 WITHSCORES
```

```text saída
3
5
7
manga
7
uva
5
```

A manga foi a 7, e o servidor devolveu a lista **já ordenada**. No Memcached, o programa teria de buscar o texto inteiro, somar, ordenar e gravar de volta. Se dois fizessem isso ao mesmo tempo, uma das somas sumiria.

Escolha o Memcached quando você só guarda pedaços de texto, quer usar todos os núcleos de máquinas grandes e não liga de perder tudo.

## Criar

```bash
aws elasticache create-replication-group \
  --replication-group-id quitanda-cache \
  --replication-group-description "cache da loja" \
  --engine valkey --engine-version 8.2 \
  --cache-node-type cache.t4g.micro \
  --num-node-groups 1 --replicas-per-node-group 1 \
  --automatic-failover-enabled --multi-az-enabled \
  --transit-encryption-enabled --at-rest-encryption-enabled \
  --query 'ReplicationGroup.[ReplicationGroupId,Engine,AutomaticFailover,MultiAZ]'
```

```json saída
[
    "quitanda-cache",
    "valkey",
    "enabled",
    "enabled"
]
```

Um nó principal recebe as gravações, e a **réplica**, em outra [zona](/conceitos/zonas-de-disponibilidade-na-aws), assume se ele cair. (Resposta de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na sua conta, o cluster leva alguns minutos para ficar pronto.)

O nome *replication group* é herança antiga: é o que o painel chama de **cluster**.

## Conectar

```js cache.js
import { createClient } from "redis";

export const cache = createClient({
  url: process.env.CACHE_URL,   // rediss://… com dois "s": conexão cifrada
  socket: { connectTimeout: 2000, reconnectStrategy: (n) => Math.min(n * 100, 3000) },
});
cache.on("error", (e) => console.error("cache fora:", e.message));
await cache.connect();
```

Três cuidados valem para qualquer linguagem:

- o endereço só responde **dentro da sua VPC**. Do seu computador, não abre;
- o [security group](/conceitos/security-groups-e-network-acls-na-aws) do cache libera a porta **6379** só para o servidor da loja;
- sem a linha do `error`, um tropeço do cache derruba o programa Node.js inteiro.

## Quanto custa

Dois nós pequenos, o mês todo:

```text principal e réplica
dois nós, 730 horas  1.460 horas  US$     35,04
-----------------------------------------------
Total do mês                      US$     35,04
```

Com um nó só, metade. Para um site que aguenta alguns minutos mais lento, é uma escolha honesta. Há também a versão [sem servidor](/conceitos/elasticache-serverless-e-cluster).

## Quando não usar

- **O banco ainda está folgado.** Um índice que falta se resolve com um [índice](/conceitos/indices), e não com mais uma máquina.
- **O dado muda a cada leitura.** O cache nunca acerta.
- **É o único lugar do dado.** Cache pode esvaziar a qualquer momento. Para guardar de verdade na memória, veja o [MemoryDB](/conceitos/amazon-memorydb).

> [!atencao] Memória cheia apaga sem avisar
>
> Quando a memória acaba, o Valkey do ElastiCache joga fora chaves **que têm prazo**, a começar pelas menos usadas. Se nenhuma chave tem prazo, as gravações passam a **falhar**. Dê prazo a tudo e ponha um alarme em `DatabaseMemoryUsagePercentage`.
