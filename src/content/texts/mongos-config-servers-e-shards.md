> [!definicao]
>
> Um cluster fragmentado tem três peças. O **`mongos`** é o porteiro, por onde a aplicação entra. Os **config servers** guardam o **mapa**. Os **shards** guardam os dados.

> [!analogia] Galpões de uma transportadora
>
> Você entrega o pacote na **recepção**. Ela consulta o **mapa** e manda ao galpão certo. A recepção não guarda pacote nenhum: se ela fechar, abre-se outra ao lado, com o mesmo mapa. Se o **mapa** sumir, ninguém acha mais nada.

```animacao
galpoes-da-transportadora-mongodb
```

## Montar para estudar

```yaml compose.yaml
services:
  config:
    image: mongo:8
    command: --configsvr --replSet cfg --port 27017 --bind_ip_all
  shard-a:
    image: mongo:8
    command: --shardsvr --replSet a --port 27017 --bind_ip_all
  shard-b:
    image: mongo:8
    command: --shardsvr --replSet b --port 27017 --bind_ip_all
  mongos:
    image: mongo:8
    entrypoint: mongos --configdb cfg/config:27017 --port 27017 --bind_ip_all
    depends_on: [config, shard-a, shard-b]
```

Cada peça vira uma réplica, aqui de um servidor só, e os shards são apresentados ao porteiro:

```bash trecho
docker compose up -d
docker compose exec config  mongosh --eval 'rs.initiate({ _id: "cfg", configsvr: true, members: [{ _id: 0, host: "config:27017" }] })'
docker compose exec shard-a mongosh --eval 'rs.initiate({ _id: "a", members: [{ _id: 0, host: "shard-a:27017" }] })'
docker compose exec shard-b mongosh --eval 'rs.initiate({ _id: "b", members: [{ _id: 0, host: "shard-b:27017" }] })'
docker compose exec mongos  mongosh --eval 'sh.addShard("a/shard-a:27017"); sh.addShard("b/shard-b:27017")'
```

## Conferir

```js mongosh
db.adminCommand({ listShards: 1 }).shards.map((s) => ({ nome: s._id, onde: s.host }))
db.hello().msg
```

O resultado:

```text resposta
[
  { nome: 'a', onde: 'a/shard-a:27017' },
  { nome: 'b', onde: 'b/shard-b:27017' }
]
isdbgrid
```

`isdbgrid` é o jeito estranho de o servidor dizer "eu sou um `mongos`".

## O que cada peça faz

| Peça | Guarda | Se cair |
| --- | --- | --- |
| `mongos` | Nada, só uma cópia do mapa | Use outro. Tenha dois ou mais |
| Config servers | O mapa e as regras | Leituras e gravações seguem; o mapa não pode mudar |
| Shard | Uma parte dos dados | Aquela parte some até a réplica eleger outro |

## Menos máquinas

Desde o MongoDB 8.0, um shard pode fazer também o papel de **config server**. Economiza um grupo inteiro de servidores em clusters pequenos:

```js exemplo
db.adminCommand({ transitionFromDedicatedConfigServer: 1 })
```

```ramos
Quantos servidores na produção?
2 shards + config separado -> 3 grupos de 3 = 9, mais 2 mongos
2 shards, um deles com o mapa -> 2 grupos de 3 = 6, mais 2 mongos
Um replica set comum -> 3
```

> [!nao] Conectar direto em um shard
>
> Dá para entrar, e você verá só **um pedaço** dos dados. Pior: gravar ali pode criar fichas que o cluster não acha. Tudo passa pelo `mongos`. Direto no shard, só para diagnóstico.

> [!atencao] Onde fica o `mongos`
>
> Ele é leve. Muita gente o põe **ao lado da aplicação**, na mesma máquina ou no mesmo pod. Assim, o caminho até ele é quase zero.
