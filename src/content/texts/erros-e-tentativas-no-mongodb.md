> [!definicao]
>
> Os erros do banco caem em **três famílias**: o seu pedido está errado, a rede falhou, ou o banco está ocupado. Só as duas últimas melhoram com uma nova tentativa.

> [!analogia] Porta que não abre
>
> Se a **chave é errada**, girar dez vezes não adianta. Se a porta está **emperrada**, espere e tente de novo. E, se já tentou cinco vezes, pare e **chame alguém**.

```animacao
porta-que-nao-abre-mongodb
```

## Reconhecer

```js erros.mjs
import { MongoClient, MongoServerError, MongoNetworkError, MongoServerSelectionError } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pessoas = cliente.db().collection("pessoas");
await pessoas.createIndex({ email: 1 }, { unique: true });
await pessoas.insertMany(Array.from({ length: 2000 }, (_, i) => ({ email: `p${i}@x.com` })));

function explicar(e) {
  if (e instanceof MongoServerSelectionError) return "nenhum servidor respondeu";
  if (e instanceof MongoNetworkError) return "a rede caiu no meio";
  if (e instanceof MongoServerError && e.code === 11000) return `já existe: ${JSON.stringify(e.keyValue)}`;
  if (e instanceof MongoServerError && e.code === 50) return "passou do prazo";
  return `${e.name}: ${e.message}`;
}

await pessoas.insertOne({ email: "p1@x.com" }).catch((e) => console.log("1.", explicar(e)));

await pessoas.find({ $where: "sleep(5) || true" }).maxTimeMS(100).toArray()
  .catch((e) => console.log("2.", explicar(e)));

const perdido = new MongoClient("mongodb://127.0.0.1:1/loja", { serverSelectionTimeoutMS: 500 });
await perdido.db().collection("x").findOne().catch((e) => console.log("3.", explicar(e)));
await perdido.close();
await cliente.close();
```

```bash
node erros.mjs
```

```text saída
1. já existe: {"email":"p1@x.com"}
2. passou do prazo
3. nenhum servidor respondeu
```

## As três famílias

| Família | Exemplos | Atitude |
| --- | --- | --- |
| Pedido errado | 11000 (repetido), 121 (validação), 13 (sem permissão) | Mostre à pessoa ou conserte o código |
| Rede e troca de líder | `MongoNetworkError`, `NotWritablePrimary` | O driver já tentou uma vez. Tente mais, com pausa |
| Banco ocupado | Prazo estourado, fila do pool cheia | Pare de insistir e alivie |

## Tentar de novo, direito

```js tentar.mjs
export async function tentar(tarefa, { vezes = 4, base = 100 } = {}) {
  for (let i = 1; ; i++) {
    try {
      return await tarefa();
    } catch (e) {
      const passageiro = e.hasErrorLabel?.("RetryableWriteError") || e.name.includes("Network");
      if (!passageiro || i === vezes) throw e;
      await new Promise((r) => setTimeout(r, Math.random() * base * 2 ** i));
    }
  }
}
```

A pausa **dobra** a cada vez e tem um **sorteio**. Sem o sorteio, mil servidores que caíram juntos voltam juntos, e derrubam o banco de novo.

Só repita o que pode ser repetido. Um `$inc` pode somar em dobro: use uma [chave de idempotência](/conceitos/idempotencia-com-chave-unica).

## Os prazos

| Onde | Opção | Um bom começo |
| --- | --- | --- |
| Achar um servidor | `serverSelectionTimeoutMS` | 5.000 |
| Esperar uma conexão livre | `waitQueueTimeoutMS` | 2.000 |
| Uma consulta | `.maxTimeMS()` | O que a tela aguenta |
| Conexão muda | `socketTimeoutMS` | Acima do maior `maxTimeMS` |

Sem eles, uma busca ruim segura a conexão, a fila enche, e um problema pequeno vira o site fora do ar.

> [!nao] `catch` que só escreve no registro
>
> O programa segue como se tivesse gravado. Ou trate o erro, ou deixe subir.

> [!atencao] Mostre pouco, registre muito
>
> Para a pessoa: "não consegui salvar, tente em um minuto". No registro: código, coleção e tempo. Nunca devolva a mensagem do banco na resposta: ela conta nomes de coleções e campos.
