> [!definicao]
>
> **Entrada e saída** (*I/O*, de *input/output*) é ler o que chega pela rede e escrever a resposta de volta. O Redis pode ter **ajudantes** para isso, e também para **tarefas de fundo**, como apagar dados enormes. Quem executa os comandos continua sendo **um só**.

> [!analogia] Os ajudantes da Ana
>
> A Ana segue como dona do giz. Mas, na noite de sábado, o que cansa não é escrever: é **ouvir** cada garçom e **repetir** a resposta. Então o Beto põe ajudantes que recebem os bilhetes e devolvem as respostas. Outro ajudante leva para fora os **restos de quadros velhos**, para ela não parar. O giz continua com ela.

```animacao
ajudantes-da-ana-redis
```

## Quem é quem

O Linux mostra o nome de cada thread de um programa. Subimos um Redis na porta 6380 com `--io-threads 4`:

```bash
redis-server --port 6380 --io-threads 4 --daemonize yes
cat /proc/$(pgrep -f 'redis-server.*6380')/task/*/comm
```

```text saída
redis-server
bio_close_file
bio_aof
bio_lazy_free
io_thd_1
io_thd_2
io_thd_3
jemalloc_bg_thd
jemalloc_bg_thd
```

| Thread | O trabalho |
| --- | --- |
| `redis-server` | A principal: executa os comandos |
| `io_thd_…` | Entrada e saída: ouvem e respondem aos clientes |
| `bio_close_file` | Fecha arquivos grandes |
| `bio_aof` | Empurra o diário para o disco |
| `bio_lazy_free` | Apaga coisas grandes sem pressa |
| `jemalloc_bg_thd` | Devolve memória livre ao sistema |

`bio` vem de *background I/O*. Pedimos 4 e aparecem 3 `io_thd`, porque a principal conta como a primeira.

## Por que vem desligado

De fábrica, `io-threads` vale 1: a principal faz tudo. Para a maioria dos sistemas isso sobra. O próprio arquivo de configuração aconselha ligar só se:

- a máquina tem **4 núcleos ou mais**, deixando pelo menos um livre;
- o Redis já está usando muita CPU, e isso é um **problema medido**.

```text redis.conf
# Máquina com 4 núcleos: 3 threads. Com 8 núcleos: 7.
io-threads 3
```

A opção só é lida na partida. Tentar mudar com o Redis ligado dá erro:

```text conversa
> CONFIG GET io-threads
1) "io-threads"
2) "1"
> CONFIG SET io-threads 4
(error) ERR CONFIG SET failed (possibly related to argument 'io-threads') - can't set immutable config
```

## A faxina ao fundo

Apagar uma chave pequena é instantâneo. Apagar uma lista com um milhão de itens exige devolver um milhão de pedacinhos de memória. Compare `DEL`, que limpa na hora, com `UNLINK`, que tira do quadro e entrega o resto à faxina:

```bash
for c in DEL UNLINK; do
  redis-cli EVAL "for i=1,1000000 do redis.call('SADD','grande','pedido-numero-'..i) end return 1" 0 > /dev/null
  redis-cli CONFIG RESETSTAT > /dev/null
  redis-cli $c grande > /dev/null
  redis-cli INFO commandstats | grep -iE "cmdstat_($c):" | cut -d, -f1,2
done
```

```text saída
cmdstat_del:calls=1,usec=63496
cmdstat_unlink:calls=1,usec=20
```

`usec` é o tempo em que a fila ficou parada, em microssegundos. Com `UNLINK`, o nome sai do quadro na hora e o trabalho pesado acontece ao lado.

> [!nao] O que mudou com o tempo
>
> As tarefas de fundo existem há muitos anos. As threads de rede chegaram no Redis 6 e foram refeitas no Redis 8, que divide melhor os clientes entre elas.

> [!atencao] Mais threads não consertam comando lento
>
> Se um `KEYS *` segura a fila, ajudantes na rede não mudam nada: eles só trarão mais gente para esperar. Resolva o comando primeiro.
