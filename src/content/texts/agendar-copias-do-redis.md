> [!definicao]
>
> Uma **rotina de cópias** tem quatro partes: **criar**, **levar para longe**, **apagar as velhas** e **testar**. A maioria das pessoas faz a primeira e descobre no pior dia que faltaram as outras.

> [!analogia] A gaveta na casa da mãe
>
> O Beto fotografa o quadro toda noite. Guardar na própria pizzaria não serve para incêndio: ele leva a foto para a **casa da mãe**. Joga fora as de mais de um mês. E no primeiro domingo de cada mês ele faz um teste: pega uma foto e **tenta montar o quadro** em um quadro de treino. Foi assim que descobriu que a câmera estava saindo **desfocada**.

```animacao
gaveta-da-mae-redis
```

## O jeito mais curto

`redis-cli --rdb` pede uma foto ao servidor e a recebe **pela rede**, em um arquivo daqui:

```bash
redis-cli MSET mesa:1 calabresa mesa:2 atum mesa:3 bacon
redis-cli --rdb copia.rdb | tail -1
redis-check-rdb copia.rdb | grep -E 'looks OK|keys read'
```

```text saída
OK
Transfer finished with success after 222 bytes
[offset 222] \o/ RDB looks OK! \o/
[info] 3 keys read
```

Você não precisa entrar na máquina do Redis nem saber em que pasta ele grava.

## Uma rotina completa

```bash copiar.sh
#!/bin/sh
# copiar.sh: cria a cópia do dia, confere, compacta e limpa as antigas
set -e
pasta=copias
arquivo="$pasta/redis-$(date +%F-%H%M).rdb"
mkdir -p "$pasta"

redis-cli --rdb "$arquivo" > /dev/null 2>&1
redis-check-rdb "$arquivo" > /dev/null || { echo "CÓPIA RUIM: $arquivo"; exit 1; }
gzip -f "$arquivo"
find "$pasta" -name 'redis-*.gz' -mtime +30 -delete
echo "ok, $(ls $pasta | wc -l) cópia(s) guardada(s)"
```

```bash
sh copiar.sh
```

```text saída
ok, 1 cópia(s) guardada(s)
```

No Linux, o **cron** chama o roteiro. Esta linha roda todo dia às 3h15:

```text
15 3 * * * /opt/beto/copiar.sh >> /var/log/copiar.log 2>&1
```

Falta **levar para longe**: a última linha do roteiro pode enviar o arquivo para um armazenamento na nuvem ou para outra máquina com `scp`. Cifre antes, por exemplo com `gpg`: a cópia tem os mesmos segredos que o banco.

## Com AOF: o comando BACKUP

Copiar a pasta do AOF com o servidor ligado tem um risco: uma reescrita no meio troca os arquivos. Desde o Redis **8.10**, um conjunto de comandos resolve:

```bash
redis-server --port 6380 --appendonly yes --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 SET mesa:1 calabresa
redis-cli -p 6380 BACKUP START
sleep 1
redis-cli -p 6380 SET mesa:2 atum
redis-cli -p 6380 BACKUP SEAL
ls backupdir
mkdir copia-aof && cp backupdir/* copia-aof/
redis-cli -p 6380 BACKUP CLEANUP
```

```text saída
OK
OK
OK
OK
appendonly.aof.2.base.rdb
appendonly.aof.2.incr.aof
appendonly.aof.manifest
OK
```

| Passo | O que faz |
| --- | --- |
| `BACKUP START` | Tira uma foto e começa a juntar as mudanças |
| `BACKUP STATUS` | Diz em que ponto está |
| `BACKUP SEAL` | **Sela**: daqui em diante os arquivos não mudam mais |
| `BACKUP LIST` | Mostra o caminho dos arquivos a copiar |
| `BACKUP CLEANUP` | Apaga a pasta depois que você copiou |
| `BACKUP ABORT` | Desiste, antes de selar |

Funciona também com o AOF desligado. Antes da 8.10: desligue a reescrita (`CONFIG SET auto-aof-rewrite-percentage 0`), copie a pasta e ligue de novo.

## O teste que ninguém faz

Suba um Redis de treino, em outra porta, com a cópia:

```bash
redis-server --port 6382 --preload-file "aof:$PWD/copia-aof/appendonly.aof.manifest" --save "" --daemonize yes > /dev/null
sleep 0.7
echo "Chaves na cópia: $(redis-cli -p 6382 DBSIZE)"
echo "Chaves no original: $(redis-cli -p 6380 DBSIZE)"
redis-cli -p 6382 GET mesa:2
redis-cli -p 6382 SHUTDOWN NOSAVE
redis-cli -p 6380 SHUTDOWN
```

```text saída
Chaves na cópia: 2
Chaves no original: 2
atum
```

A mesa 2, escrita **entre** o começo e o selo, está lá.

Anote quanto tempo levou para voltar. É o número que o seu chefe vai perguntar no dia ruim.

## Quanto guardar

| Cópia | Guarde por |
| --- | --- |
| De hora em hora | 2 dias |
| Diária | 30 dias |
| Mensal | 1 ano, se fizer sentido |

> [!atencao] Dados pessoais na gaveta
>
> Cópias antigas guardam clientes que já pediram para ser apagados. Tenha prazo para elas, controle quem acessa e não leve uma cópia de produção para a máquina de alguém "só para testar".
