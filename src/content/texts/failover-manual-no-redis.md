> [!definicao]
>
> **Failover** é a troca de comando: a réplica **vira** o principal. Há duas situações bem diferentes. Na **planejada**, os dois estão vivos e você escolhe a hora. Na **emergência**, o principal já morreu.

> [!analogia] Passar o giz
>
> **Planejada**: a Ana vai sair de férias. Ela para de anotar por um segundo, confere que o quadro dos fundos está **igual** e **entrega o giz** para o Léo. Nenhum pedido se perde. **Emergência**: a Ana desmaiou. O Léo pega o giz do chão e assume com **o que já tinha copiado**. O último rabisco dela pode ter se perdido.

```animacao
passar-o-giz-redis
```

## Planejada: o comando FAILOVER

Desde a 6.2, um comando faz todos os passos. Ele é dado **no principal**:

```bash
redis-cli -p 6380 SET mesa:4 calabresa
redis-cli -p 6380 FAILOVER TO 127.0.0.1 6381 TIMEOUT 5000
sleep 1.5
for p in 6380 6381 6382; do echo "$p: $(redis-cli -p $p INFO replication | grep -E '^(role|master_port)' | tr -d '\r' | paste -sd' ')"; done
```

```text saída
OK
OK
6380: role:slave master_port:6381
6381: role:master
6382: role:slave master_port:6380
```

`slave` é como as respostas antigas chamam a réplica, e `master_port` diz quem ela segue. A 6381 assumiu, e a 6380 virou réplica **dela**. Por dentro:

**O que o FAILOVER faz**

```fluxo
Para de aceitar escritas | Os clientes esperam, sem receber erro
Espera a réplica alcançar | No máximo o TIMEOUT
Manda a réplica assumir | E passa a segui-la
```

Se o tempo acabar, ele **desiste** e tudo volta ao que era. Com `FORCE`, troca mesmo sem estar em dia.

Repare na terceira linha: a 6382 continua seguindo a 6380. Ela vira **réplica de réplica**, e funciona. Para arrumar:

```bash
redis-cli -p 6382 REPLICAOF 127.0.0.1 6381
```

```text saída
OK
```

## Emergência: REPLICAOF NO ONE

O principal (agora a 6381) morre sem aviso:

```bash
kill -9 $(pgrep -f 'redis-server.*:6381')
redis-cli -p 6380 INFO replication | grep -E 'master_link_status|slave_repl_offset'
redis-cli -p 6382 INFO replication | grep -E 'master_link_status|slave_repl_offset'
```

```text saída
master_link_status:down
slave_repl_offset:63
master_link_status:down
slave_repl_offset:63
```

Há duas candidatas. Escolha a de **maior `offset`**: é a que copiou mais. Aqui empatam.

```bash
redis-cli -p 6380 REPLICAOF NO ONE
redis-cli -p 6382 REPLICAOF 127.0.0.1 6380
redis-cli -p 6380 SET mesa:5 atum
sleep 1.5
redis-cli -p 6382 GET mesa:5
```

```text saída
OK
OK
OK
atum
```

1. A escolhida passa a andar sozinha: `NO ONE`, "de ninguém".
2. A outra passa a segui-la.
3. Os programas são apontados para o novo endereço.

## O endereço novo

Este é o passo que mais demora. Três jeitos:

| Jeito | Como |
| --- | --- |
| Mudar a configuração e reiniciar os programas | O mais lento e sujeito a erro |
| Um **nome** no DNS, como `redis.interno` | Muda-se em um lugar. Use validade curta |
| [Sentinel](/conceitos/clientes-com-sentinel) | Os programas perguntam quem é o principal |

## Quando o antigo ressuscita

A máquina velha voltou. Ela ainda **acha que é o principal**. Se algum programa ainda aponta para ela, há **dois quadros diferentes**: isso se chama *split-brain*, "cérebro dividido". Antes de religá-la, deixe-a já configurada como réplica:

```bash
redis-server --port 6381 --replicaof 127.0.0.1 6380 --daemonize yes
redis-cli -p 6381 GET mesa:5
```

```text saída
atum
```

O que só existia nela é **descartado**. Se puder conter algo importante, guarde o `dump.rdb` dela antes.

> [!atencao] Ensaie em um dia calmo
>
> No papel, são três comandos. Às três da manhã, com o site fora do ar, a dúvida é "qual endereço? quem tem a senha? a réplica estava em dia?". Escreva o roteiro com os endereços de verdade e faça uma troca planejada a cada poucos meses.
