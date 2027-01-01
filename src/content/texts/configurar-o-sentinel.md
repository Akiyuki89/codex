> [!definicao]
>
> A montagem de estudo cabe em uma máquina. A de verdade tem decisões: **onde** pôr cada peça, **quanto** esperar antes de agir, e o que muda com **senha** e **contêineres**.

> [!analogia] Onde moram os fiscais
>
> Se os três fiscais moram **no mesmo prédio** da Ana, um incêndio leva todos e ninguém entrega o giz. Cada um mora **em uma rua**. E o Beto combina quanto esperar: se eles desconfiarem ao **primeiro segundo** de silêncio, vão trocar a Ana toda vez que ela **espirrar**.

```animacao
fiscais-em-tres-ruas-redis
```

## O desenho recomendado

| Máquina | O que roda nela |
| --- | --- |
| 1 | Redis principal e Sentinel 1 |
| 2 | Redis réplica e Sentinel 2 |
| 3 | Redis réplica e Sentinel 3 |

Com duas máquinas para o Redis, ponha o terceiro Sentinel em outra qualquer, como a do site.

## O arquivo comentado

```ini
port 26379
dir /var/lib/redis-sentinel
sentinel monitor pizzaria 10.0.0.5 6379 2
sentinel auth-pass pizzaria a-senha-do-redis
sentinel down-after-milliseconds pizzaria 10000
sentinel failover-timeout pizzaria 60000
sentinel parallel-syncs pizzaria 1
```

| Opção | De fábrica | Sugestão |
| --- | --- | --- |
| `down-after-milliseconds` | 30.000 | De 5.000 a 15.000. Abaixo disso, um soluço da rede ou um comando lento causa troca |
| `failover-timeout` | 180.000 | 60.000 |
| `parallel-syncs` | 1 | 1: uma réplica de cada vez copia do novo principal, e as outras seguem atendendo leituras |

## O Sentinel escreve no próprio arquivo

Ele anota ali o que descobriu, para lembrar depois de religar:

```bash
grep -E 'known-replica|known-sentinel|config-epoch' fiscal1.conf | awk '{print $1, $2, $3, $4, $5}'
```

```text saída
sentinel config-epoch pizzaria 0 
sentinel known-replica pizzaria 127.0.0.1 6381
sentinel known-replica pizzaria 127.0.0.1 6382
sentinel known-sentinel pizzaria 127.0.0.1 5002
sentinel known-sentinel pizzaria 127.0.0.1 5003
```

Duas consequências: o usuário do Sentinel precisa de **permissão de escrita** no arquivo **e na pasta**, e você **não** deve copiar um arquivo já usado para outra máquina, porque leva junto a identidade dele.

## Mudar com ele ligado

```text conversa
> SENTINEL SET pizzaria down-after-milliseconds 8000
OK
> SENTINEL CONFIG GET loglevel
1) "loglevel"
2) "notice"
```

O `SENTINEL SET` vale **só nesse** Sentinel. Repita nos outros.

## O ensaio

```bash
redis-cli -p 5001 SENTINEL FAILOVER pizzaria
sleep 4
redis-cli -p 5001 SENTINEL GET-MASTER-ADDR-BY-NAME pizzaria | tail -1 | grep -c 6380
for p in 5001 5002 5003; do redis-cli -p $p INFO sentinel | grep ^master0 | cut -d, -f2,4,5; done
```

```text saída
OK
0
status=ok,slaves=2,sentinels=3
status=ok,slaves=2,sentinels=3
status=ok,slaves=2,sentinels=3
```

`SENTINEL FAILOVER` faz a troca **sem** precisar de queda nem de acordo. O `0` diz que o principal deixou de ser a 6380, e os três concordam.

Faça isso em horário calmo, com o site no ar, e veja se os programas se recuperam sozinhos. É melhor descobrir aqui.

## Com senha

| Onde | Linha |
| --- | --- |
| Em **todos** os Redis, inclusive o principal | `masterauth` e `requirepass`, iguais |
| Em cada Sentinel | `sentinel auth-pass pizzaria …` (e `auth-user`, com ACL) |
| Para proteger o **próprio Sentinel** | `requirepass` no arquivo dele, e `sentinel sentinel-pass` para se falarem |

O erro clássico: o principal não tem `masterauth`, porque "ele é o principal". No dia em que volta como réplica, não consegue copiar.

## Com Docker

O Sentinel conta aos programas o endereço **que ele vê**. Dentro de uma rede de contêineres, esse endereço é interno, e quem está fora não o alcança. Três saídas:

- Ponha os programas **na mesma rede** dos contêineres. A mais limpa.
- Use `network_mode: host` no Linux.
- Anuncie o endereço de fora: `replica-announce-ip` e `replica-announce-port` nos Redis, `sentinel announce-ip` e `sentinel announce-port` nos Sentinels.

Para usar **nomes** em vez de números, ligue `sentinel resolve-hostnames yes` e `sentinel announce-hostnames yes`.

## Ser avisado

```ini
sentinel notification-script pizzaria /opt/beto/avisar.sh
```

Esse roteiro é chamado a cada aviso importante e pode mandar uma mensagem à equipe. Uma troca automática que ninguém percebeu deixa você com **uma reserva a menos** sem saber.

> [!atencao] Só um conjunto por apelido
>
> Dois grupos diferentes de Redis, de teste e de produção, com o **mesmo apelido** e na mesma rede, podem se misturar: os Sentinels se acham e passam a vigiar o principal do outro. Use apelidos diferentes, senhas diferentes e redes separadas.
