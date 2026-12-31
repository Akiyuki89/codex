> [!definicao]
>
> O **oplog** (*operations log*) é uma coleção especial em que o primário anota **tudo o que mudou**, em ordem. Os secundários a leem sem parar e repetem cada mudança.

> [!analogia] Quadro de avisos da escola
>
> A secretaria prega cada novidade em ordem. Quem faltou um dia lê o quadro e se atualiza. Só que o quadro é **pequeno**: para pregar o novo, tiram o mais antigo. Quem faltou **um mês** não consegue mais acompanhar por ali.

```animacao
quadro-de-avisos-mongodb
```

## Ver o diário

```js mongosh
db.contas.insertOne({ _id: 1, saldo: 100 }).acknowledged
db.contas.updateOne({ _id: 1 }, { $inc: { saldo: -30 } }).modifiedCount
db.contas.deleteMany({}).deletedCount
db.getSiblingDB("local").oplog.rs.find({ ns: db.getName() + ".contas" }, { _id: 0, op: 1, o: 1, o2: 1 }).sort({ $natural: 1 })
```

O resultado:

```text resposta
true
1
1
[
  { op: 'i', o: { _id: 1, saldo: 100 }, o2: { _id: 1 } },
  { op: 'u', o: { '$v': 2, diff: { u: { saldo: 70 } } }, o2: { _id: 1 } },
  { op: 'd', o: { _id: 1 } },
  { op: 'i', o: { _id: 1, saldo: 100 }, o2: { _id: 1 } },
  { op: 'u', o: { '$v': 2, diff: { u: { saldo: 70 } } }, o2: { _id: 1 } },
  { op: 'd', o: { _id: 1 } }
]
```

As letras: `i` é incluir, `u` é mudar, `d` é apagar.

Repare na segunda linha. Você pediu "tire 30", e o diário anotou "**o saldo agora é 70**". Assim, repetir a mesma linha duas vezes não estraga nada. Essa propriedade se chama **idempotência**.

## A janela

```bash trecho
mongosh --eval 'rs.printReplicationInfo()'
```

O comando mostra o tamanho configurado e o tempo entre a primeira e a última linha: a **janela**. Se ela é de 48 horas, um secundário pode ficar desligado por quase dois dias e ainda voltar sozinho.

| Ficou fora | Acontece |
| --- | --- |
| Menos que a janela | Lê o que falta e continua |
| Mais que a janela | Fica em `RECOVERING`. Precisa copiar **tudo** de novo |

## Qual tamanho

Por padrão, é 5% do disco livre, com no máximo 50 GB. Aumente se:

- você apaga ou muda **muitas fichas de uma vez**: cada ficha vira uma linha;
- as manutenções demoram;
- usa [change streams](/conceitos/change-streams), que também leem dali.

```js mongosh
db.adminCommand({ replSetResizeOplog: 1, size: 2048 }).ok
```

O resultado:

```text resposta
1
```

O tamanho é em MB, e o ajuste vale só para **aquele** servidor: repita em cada um. Dá para fazer com tudo no ar.

```ramos
A janela está curta?
Encolhe só durante uma carga à noite -> Divida a carga em lotes, com pausas
Sempre curta -> Aumente o oplog
Quero garantir horas, e não MB -> Defina também minRetentionHours
```

> [!nao] `updateMany` em 5 milhões de fichas
>
> São 5 milhões de linhas no diário. A janela, que era de três dias, vira de vinte minutos. Um secundário em manutenção nessa hora **não volta mais**. Faça em lotes.

> [!atencao] Não leia o oplog no seu programa
>
> O formato muda entre versões. Para reagir a mudanças, use change streams, que leem o oplog por você e entregam em um formato estável.
