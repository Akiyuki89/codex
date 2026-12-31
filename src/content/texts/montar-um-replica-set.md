> [!definicao]
>
> Um **replica set** é um grupo de servidores com **cópias dos mesmos dados**. Um deles, o **primário**, recebe as gravações. Os outros, os **secundários**, copiam tudo e assumem se ele cair.

> [!analogia] Três cadernos iguais
>
> A turma tem um escrivão que anota a aula. Dois colegas **copiam** o caderno dele, linha por linha. Se o escrivão falta, um dos dois continua do ponto em que parou, e **nada se perdeu**.

```animacao
tres-cadernos-mongodb
```

## Três servidores

```yaml compose.yaml
x-mongo: &mongo
  image: mongo:8
  command: --replSet rs0 --bind_ip_all --wiredTigerCacheSizeGB 0.25

services:
  mongo1:
    <<: *mongo
    volumes: ["dados1:/data/db"]
  mongo2:
    <<: *mongo
    volumes: ["dados2:/data/db"]
  mongo3:
    <<: *mongo
    volumes: ["dados3:/data/db"]

volumes: { dados1: {}, dados2: {}, dados3: {} }
```

O nome `rs0` precisa ser igual nos três. Neste ponto, eles estão ligados, mas ainda não se conhecem.

## Apresentar uns aos outros

```bash trecho
docker compose up -d
docker compose exec mongo1 mongosh
```

No mongosh, **uma vez só**, em **um** deles:

```js exemplo
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongo1:27017" },
    { _id: 1, host: "mongo2:27017" },
    { _id: 2, host: "mongo3:27017" },
  ],
})
```

Uns dez segundos depois:

```js mongosh
rs.status().members.map((m) => ({ nome: m.name, estado: m.stateStr, saude: m.health }))
```

O resultado:

```text resposta
[
  { nome: 'mongo1:27017', estado: 'PRIMARY', saude: 1 },
  { nome: 'mongo2:27017', estado: 'SECONDARY', saude: 1 },
  { nome: 'mongo3:27017', estado: 'SECONDARY', saude: 1 }
]
```

## Provar que copia

Grave no primário e leia no secundário:

```bash
docker compose exec mongo1 mongosh loja --quiet --eval 'db.produtos.insertOne({ _id: 1, nome: "Caneca" }).acknowledged'
docker compose exec mongo2 mongosh loja --quiet --eval 'db.getMongo().setReadPref("secondary"); db.produtos.findOne()'
docker compose exec mongo2 mongosh loja --quiet --eval 'try { db.produtos.insertOne({ _id: 2 }) } catch (e) { e.codeName }'
```

```text saída
true
{ _id: 1, nome: 'Caneca' }
NotWritablePrimary
```

O secundário tem a ficha, mas **recusa** gravações.

## O endereço da aplicação

```text exemplo
mongodb://mongo1:27017,mongo2:27017,mongo3:27017/loja?replicaSet=rs0
```

Liste os três. O driver pergunta quem é o primário e manda as gravações para ele. Se mudar, ele descobre sozinho.

Os nomes de `members` precisam ser alcançáveis **por quem conecta**. É a pedra no caminho com Docker: a sua máquina não sabe quem é `mongo1`. Rode a aplicação no mesmo Compose, ou, para estudar, use um servidor só.

## Um servidor só, para desenvolver

[Transações](/conceitos/transacao-com-varios-documentos) e [change streams](/conceitos/change-streams) exigem réplica. Uma réplica **de um** resolve no seu computador:

```bash trecho
docker run -d --name mongo -p 127.0.0.1:27017:27017 mongo:8 --replSet rs0
docker exec mongo mongosh --eval 'rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })'
```

```ramos
Quantos servidores?
Estudar e testar -> 1
Produção -> 3, em três máquinas diferentes
Precisa sobreviver a duas quedas ao mesmo tempo -> 5
2 ou 4 -> Evite. Número par não ajuda na votação
```

> [!nao] Rodar `initiate` nos três
>
> Cada um vira o chefe do próprio grupo, e eles nunca se juntam. É **um** comando, em **um** servidor. Os outros recebem o convite pela rede.

> [!atencao] Réplica não é cópia de segurança
>
> Um `deleteMany` errado é copiado para os três em milissegundos. A réplica protege contra **máquina quebrada**. Contra gente, só o [backup](/conceitos/mongodump-e-mongorestore).
