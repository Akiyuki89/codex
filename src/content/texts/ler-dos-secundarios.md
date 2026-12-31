> [!definicao]
>
> Por padrão, toda leitura vai para o **primário**. Com o [`readPreference`](/conceitos/read-preference), você pode mandar para os **secundários**, aceitando ver dados um pouco **antigos**.

> [!analogia] Jornal de ontem
>
> Para saber como foi a eleição passada, o jornal de ontem serve. Para saber se o **seu ônibus já saiu**, não. O jornal não está errado: só conta a história até a hora em que foi impresso.

```animacao
jornal-de-ontem-mongodb
```

## Ver o atraso na leitura

O `mongo3` é pausado, uma ficha muda no primário, e os dois são consultados:

```bash
M1="docker compose exec -T mongo1 mongosh loja --quiet --eval"
M2='docker compose exec -T mongo2 mongosh loja --quiet --eval'
$M1 'db.estoque.insertOne({ _id: "tv", tem: 5 }, { writeConcern: { w: 3 } }).acknowledged'
$M1 'db.getSiblingDB("admin").runCommand({ ping: 1 }).ok' > /dev/null
docker compose exec -T mongo2 mongosh admin --quiet --eval 'db.adminCommand({ fsync: 1, lock: true }).lockCount' > /dev/null
$M1 'db.estoque.updateOne({ _id: "tv" }, { $set: { tem: 0 } }, { writeConcern: { w: 1 } }).modifiedCount'
echo "primário:  " $($M1 'db.estoque.findOne().tem')
echo "secundário:" $($M2 'db.getMongo().setReadPref("secondary"); db.estoque.findOne().tem')
docker compose exec -T mongo2 mongosh admin --quiet --eval 'db.fsyncUnlock().ok' > /dev/null
sleep 2
echo "depois:    " $($M2 'db.getMongo().setReadPref("secondary"); db.estoque.findOne().tem')
```

```text saída
true
1
primário:   0
secundário: 5
depois:     0
```

O secundário ainda vendia 5 TVs que não existiam mais. Aqui eu **travei** a cópia dele por um instante, para o atraso ser visível. No dia a dia, são milissegundos. Em um dia ruim, segundos ou minutos.

## Quando usar

| Leitura | Onde |
| --- | --- |
| Saldo, estoque, "meus pedidos" | Primário |
| Relatório de ontem | Secundário |
| Catálogo que muda pouco | Tanto faz |
| Usuário em outro continente, com servidor perto dele | `nearest` |
| O que acabei de gravar | Primário, ou uma [sessão causal](/conceitos/sessoes-no-mongodb) |

## Limitar o atraso aceito

```text exemplo
mongodb://mongo1,mongo2,mongo3/loja?replicaSet=rs0&readPreference=secondaryPreferred&maxStalenessSeconds=120
```

O driver ignora um secundário com mais de 120 segundos de atraso. O mínimo permitido é 90.

## Não é o dobro de capacidade

Cada secundário **repete todas as gravações** do primário. Se o primário está cheio de gravações, eles também estão. E há outra conta:

> Três servidores a 60% cada um, com as leituras divididas. Um cai. Os outros dois teriam de fazer 90% cada, e param também.

Quem lê dos três precisa de folga para perder um.

```ramos
O primário está sobrecarregado
Buscas sem índice -> Crie os índices. É quase sempre isto
Relatórios pesados -> Um membro oculto só para eles
A mesma leitura mil vezes -> Cache
Gravações demais -> Secundário não ajuda. Pense em fragmentar
```

> [!nao] `secondary` em vez de `secondaryPreferred`
>
> Com `secondary`, se não sobrar nenhum secundário, a leitura **falha**. O `Preferred` usa o primário na falta de outro.

> [!atencao] Por consulta, e não no endereço
>
> Deixe o padrão no primário e escolha o secundário só nas consultas que aguentam: `find().readPref("secondaryPreferred")`. Assim ninguém é pego de surpresa.
