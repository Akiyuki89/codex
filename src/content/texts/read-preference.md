> [!definicao]
>
> O **read preference** diz de **qual servidor** do grupo ler: do primário, que recebe as gravações, ou de um secundário, que é uma cópia.

> [!analogia] O chefe e os assistentes
>
> O chefe sabe de tudo na hora. Os assistentes recebem os recados **logo depois**. Perguntar a um assistente alivia o chefe. Mas, se a pergunta é sobre algo de dois segundos atrás, ele pode ainda não saber.

```animacao
chefe-e-assistentes-mongodb
```

## Os modos

| Modo | Lê de | Se não houver |
| --- | --- | --- |
| `primary` (padrão) | Primário | Erro |
| `primaryPreferred` | Primário | Usa um secundário |
| `secondary` | Secundário | Erro |
| `secondaryPreferred` | Secundário | Usa o primário |
| `nearest` | O de menor demora na rede | Qualquer um |

## Pedir

Na conexão, valendo para tudo:

```text endereço
mongodb://a.exemplo:27017,b.exemplo:27017,c.exemplo:27017/loja?replicaSet=rs0&readPreference=secondaryPreferred
```

Ou só em uma consulta:

```js mongosh
db.pedidos.insertOne({ _id: 1 }).acknowledged
db.pedidos.find().readPref("secondaryPreferred").toArray()
db.pedidos.find().readPref("secondary").maxTimeMS(1000).explain().serverInfo.port
```

O resultado:

```text resposta
[ { _id: 1 } ]
```

No laboratório de um servidor, o `secondaryPreferred` caiu no primário, como promete a tabela.

## Limitar o atraso

`maxStalenessSeconds: 120` descarta cópias com mais de dois minutos de atraso. O menor valor aceito é 90.

## Escolher o servidor por etiqueta

Dá para marcar servidores com *tags*, como `{ uso: "relatorio" }`, e mandar as consultas pesadas **só** para ele. Assim o relatório das 9h não disputa memória com o site.

## Quando usar

```ramos
O que a tela faz?
Mostra algo que a pessoa acabou de gravar -> primary
Mostra o catálogo, que muda pouco -> secondaryPreferred serve
Gera um relatório pesado -> secondary, com etiqueta
Usuários em outro continente -> nearest, com uma cópia perto deles
```

> [!nao] "Vou ler dos secundários para o banco aguentar mais"
>
> Cada secundário também recebe **todas** as gravações. E, se um cair, os outros precisam aguentar a carga dele. Se você já depende das três máquinas, perder uma derruba o sistema. Para crescer, veja [preciso de sharding?](/conceitos/preciso-de-sharding).

> [!atencao] "Salvei e não apareceu"
>
> Quase sempre é leitura em secundário logo após a gravação. Leia do primário, ou use uma [sessão causal](/conceitos/sessoes-no-mongodb).
