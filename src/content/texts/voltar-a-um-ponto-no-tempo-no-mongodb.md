> [!definicao]
>
> Voltar a um **ponto no tempo** é restaurar a última cópia e, em cima dela, **refazer** cada mudança anotada no [oplog](/conceitos/oplog), parando **um passo antes** do acidente.

> [!analogia] Replay do jogo
>
> Você tem a foto do início do segundo tempo e o **vídeo** do que veio depois. Para ver a partida antes do gol contra, volta à foto e dá play. Só precisa apertar o **pause** na hora certa.

```animacao
replay-do-jogo-mongodb
```

## O acidente

Backup de madrugada, vendas pela manhã, e o desastre:

```bash dia.sh
rodar() { docker exec banco mongosh loja --quiet --eval "$1"; }
rodar 'db.pedidos.insertMany([{ _id: 1 }, { _id: 2 }]).acknowledged' > /dev/null
docker exec banco mongodump --quiet --gzip --archive=/tmp/noite.gz          # 3h: a cópia
rodar 'db.pedidos.insertMany([{ _id: 3 }, { _id: 4 }, { _id: 5 }]).acknowledged' > /dev/null
rodar 'db.pedidos.updateOne({ _id: 1 }, { $set: { pago: true } }).modifiedCount' > /dev/null
rodar 'db.pedidos.drop()' > /dev/null                                       # 14h32: ops
rodar '"sobraram: " + db.pedidos.countDocuments()'
```

```bash
bash dia.sh
```

```text saída
sobraram: 0
```

## Achar o instante

O oplog tem a hora exata do `drop`:

```js achar.js
const op = db.getSiblingDB("local").oplog.rs.findOne({ "o.drop": "pedidos" });
print(op.ts.getHighBits() + ":" + op.ts.getLowBits());
```

```bash
docker cp achar.js banco:/tmp/achar.js
docker exec banco mongosh --quiet --file /tmp/achar.js > instante.txt
cat instante.txt
```

```text saída
1798707234:1
```

O primeiro número são os segundos desde 1970. O segundo é a ordem dentro daquele segundo.

## Refazer até ali

Em um servidor **novo**, para não estragar nada:

```bash voltar.sh
ATE=$(cat instante.txt)
docker exec banco mongodump --quiet -d local -c oplog.rs -q '{ "ns": { "$regex": "^loja[.]|^admin[.][$]cmd$" } }' -o /tmp/oplog
docker exec banco cat /tmp/noite.gz > noite.gz
docker exec banco cat /tmp/oplog/local/oplog.rs.bson > oplog.bson
docker cp noite.gz restauro:/tmp/noite.gz
docker cp oplog.bson restauro:/tmp/oplog.bson
docker exec restauro mongorestore --quiet --gzip --archive=/tmp/noite.gz
docker exec restauro bash -c "mkdir -p /tmp/vazio && mongorestore --quiet --oplogReplay --oplogFile=/tmp/oplog.bson --oplogLimit=$ATE /tmp/vazio"
docker exec restauro mongosh loja --quiet --eval 'db.pedidos.find().sort({ _id: 1 }).toArray()'
```

```bash
bash voltar.sh
```

```text saída
[
  { _id: 1, pago: true },
  { _id: 2 },
  { _id: 3 },
  { _id: 4 },
  { _id: 5 }
]
```

Os cinco pedidos voltaram, inclusive os da manhã e o `pago: true`. O `--oplogLimit` para **antes** do instante informado.

O filtro do `mongodump` pega o banco `loja` e também `admin.$cmd`: é ali que o oplog anota as gravações feitas **em grupo**, como o `insertMany`. Sem ele, os três pedidos da manhã ficariam de fora, e nenhum erro apareceria.

## Para ter essa opção

```ramos
Como guardar o oplog?
No Atlas -> Ligue o backup contínuo
Por conta própria -> Copie o oplog a cada poucos minutos para outro lugar
Não faço nada -> Você tem a janela do oplog, enquanto ela durar. Aja rápido
```

O oplog é uma fita que **se apaga** sozinha. Se o acidente foi na sexta, e a janela é de dois dias, na segunda não há mais o que refazer.

> [!nao] A primeira reação errada
>
> Reiniciar, ou restaurar por cima do banco. **Pare as gravações** e copie o oplog **antes** de tudo. Ele está sendo sobrescrito enquanto se discute.

> [!atencao] Um atalho barato
>
> Um [membro atrasado](/conceitos/membros-ocultos-e-com-atraso) em uma hora guarda o passado recente, já montado. Percebeu o erro em menos de uma hora? É só pegar de lá.
