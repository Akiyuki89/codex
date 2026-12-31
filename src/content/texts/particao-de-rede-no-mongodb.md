> [!definicao]
>
> Uma **partição de rede** é quando os servidores continuam ligados, mas **não se falam**. O lado com a maioria segue funcionando. O outro para de aceitar gravações.

> [!analogia] Barco à deriva
>
> A tempestade solta um bote do navio. O navio elege outro capitão. No bote, o antigo capitão ainda anota ordens no diário por alguns minutos, até perceber. Quando é resgatado, as anotações dele **não valem**: o navio já seguiu outra rota.

```animacao
barco-a-deriva-mongodb
```

## Cortar a rede

Tiro o cabo do `mongo1`, que é o primário, e gravo nele **logo em seguida**, dos dois jeitos:

```bash particao.sh
M1="docker compose exec -T mongo1 mongosh loja --quiet --eval"
$M1 'db.pedidos.insertOne({ _id: "antes" }).acknowledged' > /dev/null

docker network disconnect rede-loja mongo1
echo "gravar com w: 1       ->" $($M1 'db.pedidos.insertOne({ _id: "sozinho" }, { writeConcern: { w: 1 } }).acknowledged')
echo "gravar com majority   ->" $($M1 'try { db.pedidos.insertOne({ _id: "maioria" }, { writeConcern: { w: "majority", wtimeout: 1500 } }) } catch (e) { print(e.message) }')
sleep 13
echo "mongo1 agora é        ->" $($M1 'rs.status().members[0].stateStr')
echo "o novo primário é     ->" $(docker compose exec -T mongo2 mongosh --quiet --eval 'rs.status().members.find((m) => m.stateStr === "PRIMARY").name')

docker network connect --alias mongo1 rede-loja mongo1
sleep 14
echo "o que sobrou no mongo1 ->" $($M1 'db.getMongo().setReadPref("secondaryPreferred"); db.pedidos.distinct("_id").join(", ")')
```

```bash
bash particao.sh
docker compose exec mongo1 sh -c 'find /data/db/rollback -name "*.bson" | wc -l'
```

```text saída
gravar com w: 1       -> true
gravar com majority   -> waiting for replication timed out
mongo1 agora é        -> SECONDARY
o novo primário é     -> mongo2:27017
o que sobrou no mongo1 -> antes
2
```

Os três momentos:

1. A gravação com `w: 1` recebeu um **"sim"**. E desapareceu.
2. A com `majority` **avisou**: ninguém confirmou.
3. Ao voltar, o `mongo1` percebeu que o histórico dele divergiu e **desfez** as próprias gravações. Isso é o *rollback*.

O que foi desfeito não some de vez: vai para um arquivo na pasta `rollback`. Mas recuperar é trabalho manual.

## Nunca dois chefes de verdade

Por alguns segundos, o `mongo1` ainda **achava** que era o primário, e já havia outro. É por isso que "gravou" sem maioria não quer dizer "está salvo".

| Gravei com | Recebi "sim" | Pode sumir? |
| --- | --- | --- |
| `w: 1` | Sim | Pode |
| `w: "majority"` (o padrão) | Sim | Não |
| `w: "majority"` | Prazo esgotado | Não se sabe. Confira e repita com uma [chave única](/conceitos/idempotencia-com-chave-unica) |

## Onde pôr os servidores

```ramos
Três servidores em quais lugares?
Os três no mesmo prédio -> Um incêndio leva tudo
Dois em um lugar, um em outro -> Se cai o lugar dos dois, sobra um sem maioria
Um em cada um de três lugares -> Qualquer lugar pode cair
```

Em nuvem, os "lugares" são as **zonas de disponibilidade** da mesma região.

> [!nao] Trocar para `w: 1` para ficar mais rápido
>
> É o ajuste que transforma uma queda de rede em **pedidos perdidos e já confirmados** ao cliente. O padrão é `majority` por um bom motivo.

> [!atencao] Leitura também tem esse risco
>
> Com `readConcern: "local"`, dá para ler no servidor isolado algo que será desfeito. Quando isso for grave, use [`majority`](/conceitos/read-concern) também na leitura.
