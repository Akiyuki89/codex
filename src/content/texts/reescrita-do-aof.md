> [!definicao]
>
> Somar 1 em um contador cem mil vezes deixa **cem mil linhas** no AOF, e o resultado é **um número**. A **reescrita** joga fora a história e guarda só o **estado atual**. O arquivo encolhe, e religar fica rápido.

> [!analogia] Passar o caderno a limpo
>
> O caderno do ajudante está no fim. Metade das linhas já não importa: "mesa 4 pediu", "mesa 4 pagou", "apaguei mesa 4". Então ele **passa a limpo**: olha o quadro de agora e escreve isso na primeira página de um caderno **novo**. Enquanto isso, outro ajudante anota o que chega. Terminou, o velho vai para o lixo.

```animacao
passar-a-limpo-redis
```

## Ver o caderno encolher

```bash
redis-server --port 6380 --save "" --appendonly yes --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 EVAL "for i = 1, 100000 do redis.call('INCR', 'pizzas') end" 0 > /dev/null
sleep 1
echo "Antes:  $(cat appendonlydir/*.aof appendonlydir/*.rdb | wc -c) bytes"
redis-cli -p 6380 BGREWRITEAOF
sleep 1
echo "Depois: $(cat appendonlydir/*.aof appendonlydir/*.rdb | wc -c) bytes"
redis-cli -p 6380 GET pizzas
ls appendonlydir
```

```text saída
Antes:  2600141 bytes
Background append only file rewriting started
Depois: 107 bytes
100000
appendonly.aof.2.base.rdb
appendonly.aof.2.incr.aof
appendonly.aof.manifest
```

O número dos arquivos passou de 1 para **2**: é a segunda geração. O contador está intacto.

## Quando roda sozinha

```text conversa
> CONFIG GET auto-aof-rewrite-*
1) "auto-aof-rewrite-min-size"
2) "67108864"
3) "auto-aof-rewrite-percentage"
4) "100"
```

| Opção | Quer dizer |
| --- | --- |
| `percentage 100` | Quando crescer **100%** em relação à última reescrita, ou seja, dobrar |
| `min-size 64mb` | Mas nunca antes de 64 MB |

Um exemplo: a última reescrita deixou 200 MB. A próxima começa aos **400 MB**.

| Situação | Ajuste |
| --- | --- |
| Muita escrita, reescrevendo a toda hora | Aumente o `min-size` para 1 GB ou mais |
| Religar está demorando | Diminua a porcentagem para 50 |
| Quer controlar o horário | `percentage 0` desliga; chame `BGREWRITEAOF` de madrugada |

## Ver o que está acontecendo

```bash
redis-cli -p 6380 INFO persistence | grep -E '^aof_(enabled|rewrite_in|last_bgrewrite|rewrites:|current_size|base_size)'
redis-cli -p 6380 SHUTDOWN
```

```text saída
aof_enabled:1
aof_rewrite_in_progress:0
aof_last_bgrewrite_status:ok
aof_rewrites:1
aof_current_size:107
aof_base_size:107
```

`aof_current_size` dividido por `aof_base_size` diz quanto já cresceu.

## O que ela custa

- **Um processo filho**, como na foto: pode haver uma pausa curta ao criá-lo.
- **Memória**: o que for alterado durante a reescrita é duplicado.
- **Disco**: o caderno velho e o novo existem **ao mesmo tempo**. Deixe livre pelo menos o tamanho dos dados.
- **Movimento no disco**: pode atrasar o `fsync`. Existe `no-appendfsync-on-rewrite yes`, que suspende a confirmação nesse período, e aí a perda possível cresce para até uns 30 segundos.

> [!nao] E se cair no meio?
>
> Não há problema. Até o fim, vale o manifesto antigo, com a base velha e as mudanças. A troca para o novo é feita de uma vez só. Se a reescrita falha, o Redis tenta de novo, cada vez com mais intervalo.

> [!atencao] O caderno cresce e ninguém viu
>
> Com `percentage 0` e ninguém chamando a reescrita, o arquivo cresce até encher o disco. Se desligar a automática, crie uma tarefa agendada e um alerta de espaço.
