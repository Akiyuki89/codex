> [!definicao]
>
> **AOF** quer dizer *append only file*, "arquivo em que só se acrescenta". Cada comando que **muda** os dados é anotado no fim dele. Ao ligar, o Redis **lê do começo ao fim e refaz tudo**. De fábrica, vem desligado.

> [!analogia] O ajudante com o caderno
>
> Além da foto, o Beto pôs um ajudante ao lado do quadro. Ele **anota cada mudança**: "escrevi mesa 4", "somei 1 em pizzas". Apagaram o quadro? O ajudante lê o caderno **da primeira à última linha** e a Ana refaz tudo. Perde-se no máximo o que ele estava **acabando de anotar**.

```animacao
caderno-do-ajudante-redis
```

## Ligando e olhando dentro

```bash
redis-server --port 6380 --save "" --appendonly yes --daemonize yes > /dev/null
sleep 0.5
redis-cli -p 6380 SET mesa:4 calabresa
redis-cli -p 6380 INCR pizzas
redis-cli -p 6380 GET mesa:4
ls appendonlydir
```

```text saída
OK
1
calabresa
appendonly.aof.1.base.rdb
appendonly.aof.1.incr.aof
appendonly.aof.manifest
```

Virou uma **pasta**, com três arquivos:

| Arquivo | O que é |
| --- | --- |
| `…base.rdb` | O ponto de partida: uma foto |
| `…incr.aof` | As mudanças depois da foto, uma a uma |
| `…manifest` | A lista que diz quais arquivos valem, e em que ordem |

O caderno é texto legível. `tr` tira os caracteres invisíveis de fim de linha:

```bash
tr -d '\r' < appendonlydir/appendonly.aof.1.incr.aof | paste -sd' '
```

```text saída
*2 $6 SELECT $1 0 *3 $3 SET $6 mesa:4 $9 calabresa *2 $4 INCR $6 pizzas
```

Lá estão `SELECT 0`, `SET mesa:4 calabresa` e `INCR pizzas`. O `GET` **não** aparece: ler não muda nada. Os números com `*` e `$` são tamanhos, no formato RESP.

## A prova da queda

```bash
sleep 1.2
kill -9 $(pgrep -f 'redis-server.*:6380')
redis-server --port 6380 --save "" --appendonly yes --daemonize yes > /dev/null
sleep 0.5
redis-cli -p 6380 MGET mesa:4 pizzas
redis-cli -p 6380 SHUTDOWN
```

```text saída
1) "calabresa"
2) "1"
```

Nada perdido.

## Quando o disco confirma

Escrever em um arquivo não é o mesmo que estar **no disco**. O sistema guarda o texto em uma área de espera e grava quando acha melhor. `fsync` é a ordem "**grave agora, de verdade**".

| `appendfsync` | Confirma | Se faltar energia, perde | Velocidade |
| --- | --- | --- | --- |
| `always` | A cada leva de comandos, antes de responder | Nada que foi respondido | Lenta |
| `everysec` (padrão) | Uma vez por segundo | Por volta de 1 segundo | Quase igual a sem AOF |
| `no` | Quando o sistema quiser | No Linux, até uns 30 segundos | A maior |

`everysec` é a escolha da grande maioria.

## Ligar em um servidor que já tem dados

Aqui mora um acidente clássico. Este servidor tem dados no `dump.rdb`. Alguém troca a configuração para `appendonly yes` e **religa**:

```bash
mkdir loja && cd loja
redis-server --port 6380 --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 SET cliente:7 Rosa
redis-cli -p 6380 SHUTDOWN SAVE
redis-server --port 6380 --appendonly yes --daemonize yes > /dev/null; sleep 0.5
echo "Chaves depois de religar: $(redis-cli -p 6380 DBSIZE)"
```

```text saída
OK
Chaves depois de religar: 0
```

**Zero.** Com o AOF ligado, o Redis lê **só** o caderno, que acabou de nascer em branco. O `dump.rdb` continua no disco, mas a próxima foto passa por cima dele.

O jeito certo é ligar **com o servidor no ar**:

```bash
cd loja
redis-cli -p 6380 SHUTDOWN NOSAVE
mv appendonlydir caderno-em-branco
redis-server --port 6380 --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 CONFIG SET appendonly yes
sleep 1
redis-cli -p 6380 INFO persistence | grep -E 'rewrite_in_progress|bgrewrite_status'
redis-cli -p 6380 SHUTDOWN
redis-server --port 6380 --appendonly yes --daemonize yes > /dev/null; sleep 0.5
echo "Chaves depois de religar: $(redis-cli -p 6380 DBSIZE)"
redis-cli -p 6380 SHUTDOWN
```

```text saída
OK
aof_rewrite_in_progress:0
aof_last_bgrewrite_status:ok
Chaves depois de religar: 1
```

Ao receber o `CONFIG SET`, ele copia a memória inteira para o caderno. Espere `aof_rewrite_in_progress:0`, e só então mude o arquivo de configuração e religue quando quiser.

> [!atencao] O caderno também anota o erro
>
> Um `FLUSHALL` por engano vira uma linha no caderno, e ao religar tudo é apagado de novo. Se acontecer: pare o servidor **na hora** com `SHUTDOWN NOSAVE`, apague essa última linha do arquivo `incr` e ligue. Só funciona antes da próxima reescrita. Por isso, AOF não substitui cópia de segurança.
