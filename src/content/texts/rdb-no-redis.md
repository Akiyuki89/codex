> [!definicao]
>
> **RDB** é uma **foto** de todos os dados em um instante, gravada em um arquivo chamado `dump.rdb`. Quando o Redis liga, ele procura esse arquivo e devolve tudo para a memória. Já vem ligado de fábrica.

> [!analogia] A foto do quadro
>
> De tempos em tempos, a Ana **fotografa o quadro-negro**. Se alguém esbarrar e apagar tudo, ela copia da foto. A foto é **rápida de usar**: está tudo ali, de uma vez. Mas ela só mostra o quadro **daquele momento**. O que foi escrito **depois do clique** não está nela.

```animacao
foto-do-quadro-redis
```

## Quando a foto é tirada

A configuração de fábrica, no `redis.conf`:

```ini
save 3600 1 300 100 60 10000
```

São pares: **segundos** e **mudanças**.

| Par | Tira a foto se |
| --- | --- |
| `3600 1` | Passou 1 hora e mudou ao menos 1 chave |
| `300 100` | Passaram 5 minutos e mudaram 100 |
| `60 10000` | Passou 1 minuto e mudaram 10.000 |

Vale **qualquer um** que acontecer primeiro. Quanto mais movimento, mais fotos.

## Vendo acontecer

Um Redis à parte, na porta 6380, que fotografa a cada **1 segundo** com ao menos **2** mudanças:

```bash
redis-server --port 6380 --save "1 2" --daemonize yes > /dev/null
sleep 0.5
redis-cli -p 6380 SET mesa:1 calabresa
sleep 1.5
ls dump.rdb
redis-cli -p 6380 SET mesa:2 atum
sleep 1.5
ls dump.rdb
```

```text saída
OK
dump.rdb
OK
dump.rdb
```

Com uma mudança, nada. Com a segunda, a foto apareceu.

## Agora, a queda

Escrevemos mais uma mesa e, na mesma hora, derrubamos o programa como se faltasse energia:

```bash
redis-cli -p 6380 SET mesa:3 bacon
kill -9 $(pgrep -f 'redis-server.*:6380')
redis-server --port 6380 --save "1 2" --daemonize yes > /dev/null
sleep 0.5
redis-cli -p 6380 MGET mesa:1 mesa:2 mesa:3
```

```text saída
OK
1) "calabresa"
2) "atum"
3) (nil)
```

As mesas 1 e 2 voltaram. A 3 foi escrita **depois da foto** e sumiu.

> [!nao] E se eu desligar direito?
>
> Com `SHUTDOWN`, ou com o comando de parar do sistema, o Redis tira uma última foto antes de sair, desde que haja alguma linha `save`. A perda é só na queda sem aviso.

## Como grava sem parar de atender

**A foto em segundo plano**

```fluxo
O Redis cria um processo filho | Uma cópia que enxerga os dados daquele instante
O filho grava em um arquivo temporário | O principal segue atendendo
Terminou? Troca de nome | O arquivo novo toma o lugar do dump.rdb de uma vez
```

Duas consequências:

- O `dump.rdb` está **sempre inteiro**. Dá para copiá-lo a qualquer hora.
- Durante a foto, cada página de memória que muda precisa ser duplicada. Com muita escrita, o uso de memória **sobe**. Deixe folga.

Criar o filho também custa: com muitos gigabytes, pode ser uma pausa de alguns milissegundos até perto de um segundo.

## Mudar e conferir

```text conversa
> CONFIG SET save "900 1 60 1000"
OK
> CONFIG GET save
1) "save"
2) "900 1 60 1000"
> CONFIG SET save ""
OK
```

`save ""` desliga as fotos automáticas. Para valer depois de religar, mude também no `redis.conf`, ou peça [`CONFIG REWRITE`](/conceitos/save-e-bgsave).

A última foto deu certo? O servidor conta:

```bash
redis-cli -p 6380 INFO persistence | grep -E 'rdb_changes|bgsave_status'
redis-cli -p 6380 SHUTDOWN
```

```text saída
rdb_changes_since_last_save:0
rdb_last_bgsave_status:ok
```

`rdb_changes_since_last_save` é quanto você perderia **agora**.

> [!atencao] Foto não é cópia de segurança sozinha
>
> O `dump.rdb` mora no **mesmo disco** que o Redis. Se o disco morre, ele morre junto. E um `FLUSHALL` por engano vai parar na próxima foto. Leve cópias para outro lugar.
