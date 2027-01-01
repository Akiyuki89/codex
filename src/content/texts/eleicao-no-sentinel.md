> [!definicao]
>
> A troca tem **três decisões**: caiu mesmo? **Quem** faz a troca? **Qual** réplica sobe? Cada uma tem a sua regra, e confundir as duas primeiras é a causa da maioria das montagens que não funcionam no dia da queda.

> [!analogia] O síndico eleito às pressas
>
> O prédio tem **cinco** moradores no conselho. Para **declarar** que o síndico sumiu, bastam **dois** que bateram na porta dele: é o **quórum**. Mas, para alguém **assumir o lugar**, precisa do voto de **três**, a **maioria de todos**, e contam até os que estão viajando. Assim, dois grupos separados nunca elegem dois síndicos.

```animacao
sindico-eleito-redis
```

## As duas contas

| | Quórum | Maioria |
| --- | --- | --- |
| Pergunta | "Ele caiu mesmo?" | "Quem pode agir?" |
| Onde se define | O número no fim do `sentinel monitor` | Sempre mais da metade **dos conhecidos** |
| Contam os mortos? | Só valem os que respondem | O total inclui os que sumiram |

Com a tabela na mão:

| Sentinels | Maioria | Aguenta perder |
| --- | --- | --- |
| 1 | 1 | Nenhum |
| 2 | 2 | **Nenhum** |
| 3 | 2 | 1 |
| 4 | 3 | 1 |
| 5 | 3 | 2 |

Dois Sentinels não aguentam nada, e quatro não são melhores que três. Por isso, **três ou cinco**.

## A prova: sem maioria, ninguém age

Desligamos **dois** dos três Sentinels e depois o principal:

```bash
redis-cli -p 5002 SHUTDOWN
redis-cli -p 5003 SHUTDOWN
redis-cli -p 5001 SENTINEL CKQUORUM pizzaria
kill -9 $(pgrep -f 'redis-server.*:6380')
sleep 5
redis-cli -p 5001 SENTINEL GET-MASTER-ADDR-BY-NAME pizzaria
```

```text saída
NOQUORUM 1 usable Sentinels. Not enough available Sentinels to reach the specified quorum for this master. Not enough available Sentinels to reach the majority and authorize a failover
127.0.0.1
6380
```

`NOQUORUM`. Passados cinco segundos, o endereço continua sendo o do morto. O fiscal que sobrou **sabe** que o principal caiu e não pode fazer nada.

Religando um, são dois de três, e a troca acontece:

```bash
redis-sentinel fiscal2.conf
sleep 8
redis-cli -p 5001 SENTINEL GET-MASTER-ADDR-BY-NAME pizzaria | tail -1 | grep -v 6380 | wc -l
```

```text saída
1
```

O `1` diz que a porta já não é a 6380: uma réplica assumiu.

## Por que essa teimosia?

Imagine a rede **cortada ao meio**: dois fiscais e uma réplica de um lado, um fiscal e o principal do outro.

- O lado com **dois** tem maioria: promove a réplica.
- O lado com **um** não pode eleger ninguém.

Sem a regra da maioria, cada lado teria o seu principal, os dois aceitariam pedidos e depois não haveria como juntar. Ainda sobra um risco: o principal antigo, isolado, continua aceitando escritas de quem ficou do lado dele. Por isso, combine com `min-replicas-to-write 1`: sem enxergar réplicas, ele **para de aceitar**.

## Qual réplica sobe?

Descartadas as que estão fora do ar ou muito atrasadas, a ordem é:

1. Menor `replica-priority`. De fábrica, todas têm 100.
2. Maior `offset`: a que copiou mais.
3. Em empate, o menor identificador.

```ini
replica-priority 10
```

| Valor | Uso |
| --- | --- |
| `10` | A máquina preferida, igual ao principal |
| `100` | As demais |
| `0` | **Nunca** promover: a réplica de relatórios, ou a de outra cidade |

> [!atencao] Dois Sentinels na mesma máquina valem um
>
> Três Sentinels, dois deles na máquina do principal: ela queima, e sobra um de três. Não há maioria, nem troca. Espalhe-os por **três máquinas diferentes**. Eles são leves e podem ficar junto dos servidores do site.
