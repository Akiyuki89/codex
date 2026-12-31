> [!definicao]
>
> Uma **coleção limitada** (*capped collection*) tem um tamanho máximo. Quando enche, as fichas mais antigas são apagadas para dar lugar às novas.

> [!analogia] Câmera de segurança
>
> O gravador guarda 7 dias. No oitavo, começa a gravar **por cima** do primeiro. Ninguém precisa ir lá apagar. Só não conte com a cena do mês passado.

```animacao
camera-de-seguranca-mongodb
```

## Criar e encher

```js mongosh
db.createCollection("avisos", { capped: true, size: 100000, max: 3 }).ok
for (let i = 1; i <= 5; i++) db.avisos.insertOne({ _id: i, texto: `aviso ${i}` })
db.avisos.find()
```

O resultado:

```text resposta
[
  { _id: 3, texto: 'aviso 3' },
  { _id: 4, texto: 'aviso 4' },
  { _id: 5, texto: 'aviso 5' }
]
```

Entraram cinco, ficaram três. Os avisos 1 e 2 deram lugar aos novos.

- `size` é obrigatório: o máximo em **bytes**.
- `max` é opcional: o máximo em fichas. Vale o que encher primeiro.

## Ler do mais novo para o mais antigo

A ordem de chegada é garantida, sem índice:

```js mongosh
db.avisos.find().sort({ $natural: -1 }).limit(1)
```

O resultado:

```text resposta
[ { _id: 5, texto: 'aviso 5' } ]
```

## Quando combina

- Últimas mensagens de diagnóstico de um programa.
- Um histórico curto, em que perder o antigo é o **desejado**.
- O próprio MongoDB usa a ideia no [oplog](/conceitos/oplog), o diário das réplicas.

## Quando não combina

| Quero | Melhor |
| --- | --- |
| Apagar depois de 30 dias | [Índice TTL](/conceitos/indice-ttl) |
| Avisar programas quando algo muda | [Change streams](/conceitos/change-streams) |
| Medições ao longo do tempo | [Séries temporais](/conceitos/series-temporais-no-mongodb) |

A documentação do MongoDB recomenda o TTL na maioria dos casos: a coleção limitada escreve **uma ficha por vez**, para manter a ordem, e isso segura sistemas com muita escrita.

## Aumentar depois

```js mongosh
db.runCommand({ collMod: "avisos", cappedMax: 100 }).ok
```

O resultado:

```text resposta
1
```

> [!nao] Guardar algo que não pode sumir
>
> Pedido, pagamento e registro de auditoria **não** vão em coleção limitada. Um dia de muito movimento, e o começo do dia desaparece.

> [!atencao] Não dá para dividir entre servidores
>
> Coleções limitadas não funcionam com [sharding](/conceitos/sharding-no-mongodb). Se o volume vai crescer muito, escolha outro caminho desde o início.
