> [!definicao]
>
> Um membro **oculto** copia os dados como os outros, mas os drivers **não o enxergam**. Um membro **com atraso** é um oculto que espera um tempo, como uma hora, antes de aplicar cada mudança.

> [!analogia] Fita de segurança
>
> A loja tem o balcão, que todos veem, e a **salinha dos fundos**, onde o contador trabalha em paz. Lá também há uma câmera que mostra o que aconteceu **uma hora atrás**. Se alguém quebrar um vaso, dá para ver como ele era.

```animacao
salinha-dos-fundos-mongodb
```

## Esconder e atrasar

```js mongosh
const c = rs.conf();
Object.assign(c.members[2], { priority: 0, hidden: true, secondaryDelaySecs: 8 })
rs.reconfig(c).ok
```

O resultado:

```text resposta
1
```

São 8 segundos, para ver acontecer. Na vida real, uma hora ou mais.

## A aplicação não o enxerga

```js mongosh
db.hello().hosts
```

O resultado:

```text resposta
[ 'mongo1:27017', 'mongo2:27017' ]
```

O `mongo3` sumiu da lista que os drivers recebem.

## O desastre, e a volta

Alguém grava uma ficha e, depois, apaga a coleção por engano:

```bash
M1="docker compose exec -T mongo1 mongosh loja --quiet --eval"
M3="docker compose exec -T mongo3 mongosh loja --quiet --eval"
$M1 'db.clientes.insertMany([{ _id: 1, nome: "Ana" }, { _id: 2, nome: "Beto" }], { writeConcern: { w: 1 } }).acknowledged'
sleep 10
$M1 'db.clientes.drop({ writeConcern: { w: 1 } })'
echo "no primário:" $($M1 'db.clientes.countDocuments()')
echo "no atrasado:" $($M3 'db.getMongo().setReadPref("secondary"); db.clientes.countDocuments()')
sleep 9
echo "8 s depois: " $($M3 'db.getMongo().setReadPref("secondary"); db.clientes.countDocuments()')
```

```text saída
true
true
no primário: 0
no atrasado: 2
8 s depois:  0
```

Durante oito segundos, o atrasado ainda tinha as duas fichas. Com uma hora de atraso, você teria uma hora para:

1. Parar a cópia nesse servidor, com `db.fsyncLock()`.
2. Tirar de lá a coleção, com `mongodump`.
3. Pôr de volta no primário.

## Para que serve cada um

```ramos
Que membro especial eu quero?
Relatório pesado à noite -> Oculto, sem atraso
Tirar backup sem incomodar -> Oculto, sem atraso
Desfazer um drop de cinco minutos atrás -> Oculto, com atraso
Só mais uma cópia -> Nenhum. Um secundário comum
```

> [!nao] O atrasado que conta na maioria
>
> Com um voto e uma hora de atraso, ele pode ser necessário para o `w: "majority"`, e a gravação espera **uma hora**. Tenha três servidores normais **além** dele, ou dê a ele `votes: 0`.

> [!atencao] O oplog precisa ser maior
>
> O atrasado lê linhas do oplog de uma hora atrás. Se a [janela](/conceitos/oplog) for menor que o atraso mais as suas paradas, ele se perde.
