> [!definicao]
>
> Uma **cola** para quem administra um MongoDB por conta própria.

> [!analogia] Painel do zelador
>
> Registro da água, disjuntor do elevador, telefone do bombeiro. Está tudo na parede, com nome, porque, na hora do vazamento, **ninguém lembra**.

## Olhar em volta

```js mongosh
db.version();
db.adminCommand({ listDatabases: 1, nameOnly: true }).databases.length > 0;
db.getCollectionNames();
db.stats().dataSize;
db.hello().isWritablePrimary;
db.serverStatus().connections.current > 0;
db.adminCommand({ getCmdLineOpts: 1 }).ok
```

## Usuários

```js exemplo
db.getSiblingDB("admin").createUser({ user: "api", pwd: passwordPrompt(), roles: [{ role: "readWrite", db: "loja" }] })
db.getSiblingDB("admin").changeUserPassword("api", passwordPrompt())
db.getSiblingDB("admin").grantRolesToUser("api", [{ role: "read", db: "relatorios" }])
db.getSiblingDB("admin").getUsers()
db.getSiblingDB("admin").dropUser("antigo")
```

## Saúde

| Quero | Comando |
| --- | --- |
| Ao vivo | `mongostat`, `mongotop` |
| O que roda agora | `db.currentOp({ active: true })` |
| Encerrar uma operação | `db.killOp(opid)` |
| Anotar as lentas | `db.setProfilingLevel(1, { slowms: 50 })` |
| Tamanho da coleção | `db.p.stats().storageSize` |
| Conferir se há defeito | `db.p.validate()` (lento, fora do pico) |

## Réplica

| Quero | Comando |
| --- | --- |
| Estado de todos | `rs.status()` |
| Configuração | `rs.conf()` |
| Atraso | `rs.printSecondaryReplicationInfo()` |
| Janela do oplog | `rs.printReplicationInfo()` |
| Passar o posto | `rs.stepDown()` |
| Acrescentar um | `rs.add("mongo4:27017")` |
| Aumentar o oplog | `db.adminCommand({ replSetResizeOplog: 1, size: 20480 })` |

## Backup

```bash trecho
mongodump --uri "$URI" --gzip --archive=loja.gz
mongorestore --uri "$URI_TESTE" --gzip --archive=loja.gz
mongorestore --uri "$URI" --gzip --archive=loja.gz --nsFrom 'loja.*' --nsTo 'conferencia.*'
mongoexport --uri "$URI" -c pedidos --type csv --fields _id,total -o pedidos.csv
mongoimport --uri "$URI" -c pedidos --type csv --headerline pedidos.csv
```

## No servidor

```bash trecho
sudo systemctl status mongod
sudo journalctl -u mongod -n 50
sudo tail -f /var/log/mongodb/mongod.log | jq -c '{t: .t["$date"], s, msg}'
df -h /var/lib/mongodb
```

## Emergência

```ramos
O que houve?
Tudo lento -> currentOp, achar a repetida ou a antiga
Disco cheio -> Apague logs velhos. Nunca arquivos de /var/lib/mongodb
Sem primário -> rs.status() em cada um. A maioria está no ar?
Apagaram dados -> Pare as gravações e copie o oplog, antes de tudo
Não sobe -> As últimas 50 linhas do log
Senha vazou -> changeUserPassword, e veja de onde ela foi usada
```

## Pense duas vezes

| Comando | Por quê |
| --- | --- |
| `db.dropDatabase()` | Apaga tudo, sem perguntar |
| `mongorestore --drop` | Apaga o destino antes |
| `rs.reconfig(c, { force: true })` | Pode perder gravações |
| `kill -9` no mongod | O journal salva, e a volta demora |
| `db.p.deleteMany({})` | Um filtro vazio é "todos" |

> [!nao] O terminal errado
>
> Duas janelas abertas, uma no teste, outra na produção. Mude a cor ou o texto do prompt da produção, e feche-a ao terminar.

> [!atencao] Guarde a sua
>
> Copie esta página para o manual do time e troque os exemplos pelos **seus** endereços, nomes e telefones. Menos a senha.
