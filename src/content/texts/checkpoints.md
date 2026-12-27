> [!definicao]
>
> Um **checkpoint** é o momento em que o PostgreSQL grava nas tabelas **todas** as páginas alteradas que estavam só na memória. Daí em diante, o [diário](/conceitos/wal) anterior não é mais necessário para se recuperar.

> [!analogia] Passar a limpo
>
> Durante a aula, você rabisca no caderno. De tempos em tempos, **passa a limpo**. Se perder a memória, só precisa reler os rabiscos **desde** a última vez. Passar a limpo a cada minuto cansa. Uma vez por ano, a releitura não acaba mais.

```animacao
passar-a-limpo
```

## Quando acontece

- A cada `checkpoint_timeout` (padrão: 5 minutos), **ou**
- quando o diário cresce até perto de `max_wal_size` (padrão: 1 GB).

O que vier primeiro. O segundo caso é sinal de que o limite está apertado:

```sql
SELECT num_timed AS por_tempo, num_requested AS por_pressa, buffers_written AS paginas FROM pg_stat_checkpointer;
```

Muitos “por pressa” em relação aos “por tempo”? Aumente o `max_wal_size`.

## Por que os frequentes pesam

Logo depois de cada checkpoint, a **primeira** mudança em cada página grava a página **inteira** no diário, os 8 kB, para se proteger de uma escrita pela metade. Mais checkpoints, mais páginas inteiras, mais diário.

## Um ajuste comum

```properties
checkpoint_timeout = 15min
max_wal_size = 8GB
checkpoint_completion_target = 0.9
```

O último já é o padrão: espalha a gravação por 90% do intervalo, em vez de despejar tudo de uma vez.

| Mais espaçado | Mais frequente |
| --- | --- |
| Menos escrita no disco | Mais escrita |
| Recuperação mais demorada | Recuperação rápida |

## O sintoma

O sistema engasga **em intervalos regulares**. O log confirma, porque `log_checkpoints` já vem ligado:

```text
checkpoint starting: wal
checkpoint complete: wal: wrote 2568 buffers (15.7%), ...; write=0.054 s, sync=0.335 s
```

`starting: time` é o relógio, normal. `starting: wal` é a pressa.

> [!atencao] Antes de reiniciar
>
> Rode `CHECKPOINT;` e logo em seguida reinicie. O desligamento também faz um, e ele será curto, porque quase tudo já foi gravado.
