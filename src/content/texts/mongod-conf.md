> [!definicao]
>
> O **`mongod.conf`** é o arquivo que o MongoDB lê ao ligar. Ele diz onde guardar os dados e o log, em que endereço escutar, se exige senha e de qual réplica faz parte.

> [!analogia] Ficha de instruções do caseiro
>
> Você viaja e deixa um papel: "guarde as compras ali, abra só para a família, use até tal luz". O caseiro lê **uma vez, quando chega**. Mudou de ideia? Precisa pedir que ele **leia de novo**.

```animacao
ficha-do-caseiro-mongodb
```

## Um arquivo completo e comentado

```yaml mongod.conf
storage:
  dbPath: /data/db                # onde ficam os dados
  wiredTiger:
    engineConfig:
      cacheSizeGB: 0.5            # só mude se dividir a máquina

net:
  port: 27017
  bindIp: 127.0.0.1               # por quais endereços atende

operationProfiling:
  slowOpThresholdMs: 50           # o que é "lento" para o log

setParameter:
  ttlMonitorSleepSecs: 30
```

No pacote do Linux, `dbPath` é `/var/lib/mongodb`, e há também a parte do log:

```yaml trecho
systemLog:
  destination: file
  path: /var/log/mongodb/mongod.log
  logAppend: true
```

## Subir com ele e conferir

```bash subir.sh
docker run -d --name banco -v "$PWD/mongod.conf:/etc/mongod.conf:ro" mongo:8 --config /etc/mongod.conf > /dev/null
until docker exec banco mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker exec banco mongosh --quiet --eval 'const p = db.adminCommand({ getCmdLineOpts: 1 }).parsed; ({ net: p.net, lento: p.operationProfiling })'
```

```bash
bash subir.sh
```

```text saída
{
  net: { bindIp: '127.0.0.1', port: 27017 },
  lento: { slowOpThresholdMs: 50 }
}
```

O `getCmdLineOpts` mostra o que está valendo **de verdade**. É a resposta para "mudei, e nada aconteceu".

## Quando está errado

Um `bindip`, com `i` minúsculo:

```bash
sed 's/bindIp/bindip/' mongod.conf > errado.conf
docker run --rm -v "$PWD/errado.conf:/etc/mongod.conf:ro" mongo:8 --config /etc/mongod.conf
```

```text saída
Unrecognized option: net.bindip
try 'mongod --help' for more information
```

Ele não sobe, e diz a palavra que não conhece.

## No servidor

```bash trecho
sudo cp /etc/mongod.conf /etc/mongod.conf.antes
sudo nano /etc/mongod.conf
sudo systemctl restart mongod
systemctl status mongod
```

```ramos
Preciso mesmo reiniciar?
Tempo da consulta lenta -> Não: db.setProfilingLevel(0, { slowms: 50 })
Tamanho do cache, vários parâmetros -> Não: db.adminCommand({ setParameter: 1, ... })
Porta, endereço, senha, pasta -> Sim
Mudou sem reiniciar? -> Escreva no arquivo também, ou some no próximo reinício
```

> [!nao] Espaços, e não tabulação
>
> O YAML usa a **distância da margem** para saber quem está dentro de quem. Um tab, ou um espaço a menos, muda o sentido ou impede a leitura.

> [!atencao] Em uma réplica, um por vez
>
> Mude um secundário, reinicie, espere ele voltar. Depois o outro. O primário por último, com `rs.stepDown()`. O sistema segue no ar o tempo todo.
