> [!definicao]
>
> Se você pediu para o Redis gravar em disco e ele **não consegue**, ele para de aceitar escritas e avisa com um erro que começa com **`MISCONF`**. Parece maldade, mas é honestidade: ele se recusa a dizer "guardado" para algo que pode sumir.

> [!analogia] Acabou a tinta da câmera
>
> A Ana foi fotografar o quadro e a câmera **não funcionou**. Ela poderia fingir que está tudo bem. Em vez disso, avisa: "**não anoto mais nada novo até consertarem a câmera**". Quem quiser **ler** o quadro, pode. O Beto conserta, ela tira uma foto boa, e o balcão volta ao normal.

```animacao
camera-sem-foto-redis
```

## Enchendo um disco de verdade

`/dev/shm` é um disco pequeno que mora na memória. No nosso laboratório, ele tem 64 MB. Subimos um Redis ali e enchemos o resto com um arquivo inútil:

```bash
mkdir -p /dev/shm/beto && cd /dev/shm/beto
redis-server --port 6381 --daemonize yes --logfile registro
sleep 0.5
redis-cli -p 6381 SET mesa:4 calabresa
dd if=/dev/zero of=/dev/shm/entulho bs=1M count=70 2> /dev/null
redis-cli -p 6381 BGSAVE
sleep 1
redis-cli -p 6381 SET mesa:5 atum
redis-cli -p 6381 GET mesa:4
```

```text saída
OK
Background saving started
MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk. Commands 
that may modify the data set are disabled, because this instance is configured to report errors during writes 
if RDB snapshotting fails (stop-writes-on-bgsave-error option). Please check the Redis logs for details about 
the RDB error.
calabresa
```

Escrever: recusado. Ler: funciona. Repare que a mensagem manda olhar o **registro** do servidor. Lá está o motivo:

```bash
grep -E 'error|Error' /dev/shm/beto/registro
```

```text saída
# Write error while saving DB to the disk(fflush): No space left on device
# Background saving error
```

"No space left on device": **acabou o espaço**.

## Consertando

```bash
rm /dev/shm/entulho
redis-cli -p 6381 BGSAVE
sleep 1
redis-cli -p 6381 SET mesa:5 atum
```

```text saída
Background saving started
OK
```

Não precisou religar. Uma foto boa, e as escritas voltam.

## Com o AOF, parecido

```bash
redis-cli -p 6381 CONFIG SET appendonly yes
sleep 1
dd if=/dev/zero of=/dev/shm/entulho bs=1M count=70 2> /dev/null
redis-cli -p 6381 SET mesa:6 bacon
sleep 1.5
redis-cli -p 6381 SET mesa:7 queijo
rm /dev/shm/entulho
```

```text saída
OK
OK
MISCONF Errors writing to the AOF file: No space left on device
```

A primeira escrita ainda passou: o Redis só descobre o problema ao tentar gravar. Com `appendfsync always`, ele nem espera: **encerra o programa**, porque não pode cumprir a promessa.

## Outras causas do mesmo erro

| No registro | Causa | Saída |
| --- | --- | --- |
| `No space left on device` | Disco cheio | Liberar espaço ou aumentar o disco |
| `Permission denied` | A pasta é de outro usuário | Acertar o dono da pasta do Redis |
| `Can't save in background: fork: Cannot allocate memory` | Falta memória para criar o filho | `vm.overcommit_memory = 1` no Linux e mais folga |
| `Read-only file system` | O disco falhou e o Linux o travou | Trocar o disco; suba uma réplica |

## A tentação

```ini
stop-writes-on-bgsave-error no
```

Com isso, o erro some e as escritas voltam. A gravação **continua falhando**, agora sem ninguém saber. Só faz sentido em um cache que você aceita perder, e aí o melhor é desligar as fotos com `save ""`.

> [!atencao] Descubra antes do cliente
>
> O `MISCONF` chega de madrugada. Crie alertas para **espaço em disco acima de 80%** e para `rdb_last_bgsave_status` ou `aof_last_write_status` diferentes de `ok`. Com AOF, planeje disco de duas a três vezes o tamanho dos dados.
