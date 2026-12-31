> [!definicao]
>
> Transações foram feitas para ser **curtas**. O MongoDB impõe limites de tempo, e a prática impõe limites de tamanho.

> [!analogia] Vaga de carga e descarga
>
> Você pode parar ali por **alguns minutos**, para descarregar. Quem deixa o caminhão e vai almoçar é guinchado. E, enquanto está lá, **atrapalha a rua toda**.

```animacao
vaga-de-carga-mongodb
```

## Os números

| Limite | Valor |
| --- | --- |
| Tempo de vida | 60 segundos, por padrão |
| Espera por uma trava | 5 milésimos de segundo |
| Fichas mexidas | Sem teto fixo; a recomendação é **até 1.000** |
| Uma ficha | Os mesmos [16 MB](/conceitos/limite-de-16-mb) |

## Passar do tempo

Para não esperar um minuto, baixamos o limite do laboratório para 2 segundos:

```js demora.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const admin = cliente.db("admin");
const limite = (s) => admin.command({ setParameter: 1, transactionLifetimeLimitSeconds: s });
const notas = cliente.db().collection("notas");
await notas.insertOne({ _id: 0 });
await limite(2);

const session = cliente.startSession();
session.startTransaction();
await notas.insertOne({ _id: 1 }, { session });
await new Promise((r) => setTimeout(r, 4500));
try {
  await session.commitTransaction();
} catch (e) {
  console.log(e.codeName);
}
console.log("fichas:", await notas.countDocuments());
await limite(60);
await session.endSession();
await cliente.close();
```

```bash
node demora.mjs
```

```text saída
NoSuchTransaction
fichas: 1
```

A transação já tinha sido desfeita quando o programa tentou confirmar.

## O que não entra

- Gravar em coleções limitadas (*capped*).
- Ler ou gravar nos bancos `config`, `admin` e `local`.
- `count`: use `countDocuments`.
- `explain`.
- Criar coleção em uma gravação que atinge vários shards.

Criar uma coleção ou um índice nela, vazia, é permitido. Mas segura uma trava forte. Crie **antes**.

## Trabalho grande

```ramos
Preciso mudar 200 mil fichas
Cada uma é independente -> Lotes com bulkWrite, sem transação
Elas vêm em pares ou grupos -> Uma transação por grupo
Todas precisam aparecer de uma vez -> Grave com um código de versão e troque um ponteiro no fim
```

O último truque: as fichas novas entram com `versao: 8`, e o sistema lê `versao: 7`. No fim, **uma** escrita muda o número atual para 8. Todo mundo vê a troca no mesmo instante.

> [!nao] Esperar alguém dentro da transação
>
> Chamar uma API de pagamento, que às vezes demora 20 segundos, com a transação aberta. Ela segura fichas, enche a memória do servidor e pode expirar. Chame **antes** ou **depois**.

> [!atencao] Não aumente o limite sem pensar
>
> Subir `transactionLifetimeLimitSeconds` para dez minutos faz o erro sumir e o banco inteiro sofrer. O limite de 60 está dizendo que algo está grande demais.
