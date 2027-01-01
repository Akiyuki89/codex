> [!definicao]
>
> **Restaurar** é fazer o Redis carregar um arquivo guardado. Ele só lê esses arquivos **ao ligar**. Então a receita é sempre: desligar, colocar o arquivo no lugar, ligar e **conferir**.

> [!analogia] Copiar da foto para o quadro
>
> Apagaram o quadro. A Ana pega a foto na gaveta. Primeiro ela **olha se a foto está nítida**. Depois, com o balcão **fechado**, prende a foto no lugar de sempre. Ao abrir, a primeira tarefa é **copiar para o quadro**. Um erro comum: abrir o balcão com o quadro vazio e deixar alguém **tirar outra foto**, por cima da boa.

```animacao
da-foto-para-o-quadro-redis
```

## Restaurar um RDB

Primeiro criamos uma cópia boa e um acidente:

```bash
redis-server --port 6380 --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 MSET mesa:1 calabresa mesa:2 atum mesa:3 bacon
redis-cli -p 6380 SAVE
cp dump.rdb copia-boa.rdb
redis-cli -p 6380 FLUSHALL
redis-cli -p 6380 DBSIZE
```

```text saída
OK
OK
OK
0
```

Agora, os quatro passos:

```bash
redis-check-rdb copia-boa.rdb | tail -5
redis-cli -p 6380 SHUTDOWN NOSAVE
cp copia-boa.rdb dump.rdb
redis-server --port 6380 --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 DBSIZE
```

```text saída
[offset 139] \o/ RDB looks OK! \o/
[info] 3 keys read
[info] 0 expires
[info] 0 already expired
[info] 0 subexpires
3
```

1. **Conferir** o arquivo. "RDB looks OK" e três chaves lidas.
2. **Desligar sem gravar**. Com `SHUTDOWN` comum, ele fotografaria o banco vazio.
3. **Copiar** para a pasta e o nome certos.
4. **Ligar** e contar.

Não sabe a pasta? `CONFIG GET dir` e `CONFIG GET dbfilename` respondem. Confira também o **dono** do arquivo: o Redis precisa poder lê-lo.

## Com o AOF ligado, é outra história

Se o servidor usa `appendonly yes`, ele **ignora** o `dump.rdb`. Até a 8.8, a saída era ligar **sem** AOF, deixar carregar e ligar o AOF com `CONFIG SET`. Desde a 8.10, existe o **`preload-file`**: "ao ligar, carregue **este** arquivo":

```bash
redis-cli -p 6380 SHUTDOWN NOSAVE
redis-server --port 6380 --appendonly yes --preload-file "rdb:$PWD/copia-boa.rdb" --daemonize yes > /dev/null
sleep 1
redis-cli -p 6380 DBSIZE
ls appendonlydir
```

```text saída
3
appendonly.aof.1.incr.aof
appendonly.aof.manifest
copia-boa.rdb
```

O caminho tem de ser **completo**, desde a raiz; `$PWD` é a pasta atual. Ele carregou a cópia **e** ficou com o AOF ligado, usando a própria cópia como base do caderno. Use a opção só nessa partida: se ela ficar no arquivo de configuração, toda vez que religar o Redis voltará à cópia antiga.

Para uma cópia de AOF, a opção aponta para o manifesto: `--preload-file aof:/caminho/appendonly.aof.manifest`.

## Um caderno estragado

Uma queda pode cortar a última linha no meio. Vamos imitar isso:

```bash
redis-cli -p 6380 SET mesa:9 queijo
redis-cli -p 6380 SHUTDOWN
printf '*3\r\n$3\r\nSET\r\n$6\r\nmes' >> $(ls appendonlydir/*.incr.aof)
redis-check-aof appendonlydir/appendonly.aof.manifest | tail -3
```

```text saída
OK
0x              4d: Expected to read 8 bytes, got 3 bytes
AOF analyzed: filename=appendonly.aof.1.incr.aof, size=80, ok_up_to=60, ok_up_to_line=17, diff=20
AOF appendonly.aof.1.incr.aof is not valid. Use the --fix option to try fixing it.
```

Ele leu tudo que presta e parou no pedaço cortado. Ligando mesmo assim:

```bash
redis-server --port 6380 --appendonly yes --logfile registro --daemonize yes; sleep 0.7
grep -o '!!!.*' registro
redis-cli -p 6380 GET mesa:9
redis-cli -p 6380 SHUTDOWN
```

```text saída
!!! Warning: short read while loading the AOF file appendonly.aof.1.incr.aof!!!
!!! Truncating the AOF appendonly.aof.1.incr.aof at offset 60 !!!
queijo
```

O Redis avisou, **cortou** o pedaço ruim e carregou o resto. É o padrão, `aof-load-truncated yes`.

### E se o estrago for no meio?

Aí ele se recusa a ligar. A ferramenta oferece `--fix`:

```text
redis-check-aof --fix appendonlydir/appendonly.aof.manifest
```

> [!nao] O que o --fix faz
>
> Ele **joga fora tudo depois do erro**. Se o estrago está no começo, perde-se quase tudo. Faça uma cópia da pasta antes, rode primeiro sem `--fix` e veja em que ponto está o problema. Talvez a cópia de ontem valha mais.

## Versões diferentes

Uma versão nova lê arquivos das antigas. O contrário **não**: um RDB do Redis 8 não abre no 7. Guarde, junto da cópia, a versão que a gerou.

> [!atencao] Restaurar por cima sem olhar
>
> Antes de colocar a cópia, guarde o arquivo **atual** com outro nome, mesmo que pareça vazio ou estragado. Já houve gente que restaurou a cópia errada por cima da única que prestava.
