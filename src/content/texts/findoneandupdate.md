> [!definicao]
>
> **`findOneAndUpdate`** acha uma ficha, muda e **devolve a ficha**, tudo em um passo que ninguém interrompe.

> [!analogia] Senha do açougue
>
> Você puxa a senha do rolo. No mesmo gesto, a sua sai na mão e a **próxima** aparece para outra pessoa. Se fosse "olhar o número" e "depois pegar", dois clientes sairiam com a mesma senha.

```animacao
senha-do-acougue-mongodb
```

## Antes ou depois?

```js mongosh
db.contas.insertOne({ _id: 1, saldo: 100 }).acknowledged
db.contas.findOneAndUpdate({ _id: 1 }, { $inc: { saldo: -30 } })
db.contas.findOneAndUpdate({ _id: 1 }, { $inc: { saldo: -30 } }, { returnDocument: "after" })
```

O resultado:

```text resposta
{ _id: 1, saldo: 100 }
{ _id: 1, saldo: 40 }
```

- Sem opção, veio `100`: a ficha **antes** da mudança.
- Com `returnDocument: "after"`, veio `40`: a ficha **depois**.

Esquecer isso é a fonte de "atualizei e veio o valor velho".

## Uma fila de tarefas

Vários trabalhadores pedem a próxima tarefa. Cada tarefa só pode ir para um:

```js mongosh
db.tarefas.insertMany([
  { _id: 1, estado: "na fila", prioridade: 1 },
  { _id: 2, estado: "na fila", prioridade: 9 },
  { _id: 3, estado: "na fila", prioridade: 5 }
]).acknowledged
const pegar = quem => db.tarefas.findOneAndUpdate(
  { estado: "na fila" },
  { $set: { estado: "fazendo", quem }, $currentDate: { inicio: true } },
  { sort: { prioridade: -1 }, returnDocument: "after", projection: { inicio: 0 } }
)
pegar("Ana")
pegar("Beto")
```

O resultado:

```text resposta
{ _id: 2, estado: 'fazendo', prioridade: 9, quem: 'Ana' }
{ _id: 3, estado: 'fazendo', prioridade: 5, quem: 'Beto' }
```

O `sort` escolhe a mais importante. Como achar e marcar são um passo só, Ana e Beto **nunca** pegam a mesma.

## Os três parentes

| Comando | Faz | Devolve |
| --- | --- | --- |
| `findOneAndUpdate` | Muda campos | A ficha, antes ou depois |
| `findOneAndReplace` | Troca a ficha inteira | A ficha, antes ou depois |
| `findOneAndDelete` | Apaga | A ficha apagada |

Se ninguém combina, os três devolvem `null`.

## Quando usar cada um

```ramos
Preciso ver a ficha?
Não, só saber se mudou -> updateOne, mais leve
Sim, com o valor novo -> findOneAndUpdate com after
Sim, e preciso escolher uma entre várias -> findOneAndUpdate com sort
```

> [!nao] `findOne` e depois `updateOne`
>
> Entre os dois, outro programa pode ter mudado a ficha. Se a decisão depende do valor lido, junte tudo em um `findOneAndUpdate` com a condição no filtro.

> [!atencao] E se o trabalhador cair?
>
> A tarefa ficaria "fazendo" para sempre. Guarde a hora do início e tenha uma rotina que devolva à fila as que passaram de alguns minutos.
