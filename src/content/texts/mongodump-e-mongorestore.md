> [!definicao]
>
> O **mongodump** lê as coleções e grava uma cópia em arquivo. O **mongorestore** lê esse arquivo e grava de volta, em qualquer MongoDB.

> [!analogia] Xerox do caderno
>
> Você copia as páginas e guarda **na casa da sua avó**. Se o caderno se molhar, há outro. Mas a xerox na mesma mochila molha **junto**. E uma cópia que ninguém conferiu pode estar em branco.

```animacao
xerox-do-caderno-mongodb
```

## Copiar e devolver

```bash backup.sh
set -euo pipefail
docker exec banco mongodump --quiet --db loja --gzip --archive > loja.gz
echo "copiado: $(stat -c %s loja.gz) bytes"
```

```bash restaurar.sh
set -euo pipefail
docker exec -i banco mongorestore --quiet --gzip --archive --drop --nsInclude 'loja.*' < loja.gz
```

```bash
contar() { docker exec banco mongosh loja --quiet --eval '`pedidos: ${db.pedidos.countDocuments()}, índices: ${db.pedidos.aggregate([{ $indexStats: {} }]).toArray().length}`'; }
bash backup.sh
contar
docker exec banco mongosh loja --quiet --eval 'db.dropDatabase().ok' > /dev/null
echo "depois do desastre:"; contar
bash restaurar.sh
echo "restaurado:"; contar
```

```text saída
copiado: 65064 bytes
pedidos: 20000, índices: 2
depois do desastre:
pedidos: 0, índices: 0
restaurado:
pedidos: 20000, índices: 2
```

Os índices voltam junto: o arquivo guarda a **receita** deles, e o `mongorestore` os refaz.

## As opções que importam

| Opção | Para quê |
| --- | --- |
| `--gzip --archive=arquivo` | Um arquivo só, comprimido |
| `--readPreference=secondary` | Não pesa no primário |
| `--drop` | Apaga cada coleção antes de devolver. **Cuidado** |
| `--nsFrom 'loja.*' --nsTo 'teste.*'` | Restaura com **outro nome** |
| `--oplog` | Foto única da réplica inteira, mesmo com gravações |

Sem `--oplog`, a primeira coleção é das 2h00, e a última, das 2h20. Um pedido pode ficar sem o cliente.

## Toda noite, sozinho

```bash trecho
# crontab: às 3h, todos os dias
0 3 * * * /opt/backup/loja.sh >> /var/log/backup.log 2>&1
```

O script deve: tirar a cópia, **mandar para outro lugar**, apagar as antigas e avisar se falhar. Um balde na nuvem com regra de prazo faz a parte de apagar.

```ramos
Ele serve para mim?
Até uns 50 GB -> Sim
Centenas de GB -> Lento, e pior ainda para devolver. Use snapshot do disco
Preciso voltar às 14h32 -> Some o oplog, ou use um serviço gerenciado
Cluster fragmentado -> Snapshot coordenado, ou o Atlas
```

> [!nao] `--drop` no banco errado
>
> Ele apaga as coleções **do destino**. Um endereço trocado, e o backup de teste cai em cima da produção. Restaure sempre em um banco **vazio**, confira, e só então troque.

> [!atencao] A regra 3-2-1
>
> **Três** cópias, em **dois** tipos de lugar, **uma** fora de casa. E a credencial que grava o backup não deve poder **apagar** os antigos: é o que um invasor tenta primeiro.
