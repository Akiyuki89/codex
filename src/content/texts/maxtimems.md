> [!definicao]
>
> **`maxTimeMS`** é o tempo máximo, em milissegundos, que o banco pode gastar em uma consulta. Passou, ele **interrompe** e devolve um erro.

> [!analogia] Micro-ondas
>
> Você marca 2 minutos. Terminou o tempo, ele **para sozinho**, mesmo que você tenha saído da cozinha. Sem o timer, a pipoca pega fogo.

```animacao
micro-ondas-mongodb
```

## Ver o prazo estourar

```js mongosh
db.t.insertMany(Array.from({ length: 5000 }, (_, i) => ({ i }))).acknowledged
db.t.find({ $where: "sleep(1) || true" }).maxTimeMS(100).toArray().length
```

O resultado:

```text resposta
MongoServerError[MaxTimeMSExpired]: Executor error during find command: loja.t :: caused by :: operation exceeded time limit
```

A consulta foi feita lenta de propósito. Aos 100 milissegundos, o banco parou.

## Por que isso protege

**Sem prazo**

```fluxo
Uma tela faz uma consulta sem índice
Ela demora 40 segundos
A pessoa cansa e aperta F5
Agora são duas consultas de 40 segundos
Em um minuto, há centenas, e o banco para de responder a todos
```

Com um prazo de 2 segundos, cada uma morre cedo, e o resto do sistema continua.

## No driver, um prazo por etapa

O `maxTimeMS` só conta o trabalho **do banco**. E se o banco nem responde? Cada etapa tem o seu prazo:

```js prazo.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000, // achar um servidor vivo
  waitQueueTimeoutMS: 2000, // esperar uma conexão livre
  socketTimeoutMS: 10000, // esperar a resposta chegar
});
const itens = cliente.db().collection("t");

try {
  await itens.find({ $where: "sleep(1) || true" }).maxTimeMS(200).toArray();
} catch (erro) {
  console.log(erro.codeName);
}
await cliente.close();
```

```bash
node prazo.mjs
```

```text saída
MaxTimeMSExpired
```

Deixe o `socketTimeoutMS` **maior** que o `maxTimeMS`. Assim o banco desiste primeiro e avisa, em vez de o programa desligar no meio.

> [!nao] Usar `timeoutMS`
>
> Tutoriais recentes ensinam essa opção, que valia por todas as etapas. Ela foi **desligada** a partir do driver 7.8 e não tem mais efeito. Nas versões 6.11 a 6.21 e 7.0 a 7.7, ela tinha um defeito que podia entregar a uma pessoa a resposta de outra. Se o seu projeto usa, tire e atualize o driver.

## Que número usar

| Consulta | Prazo de partida |
| --- | --- |
| Uma tela para uma pessoa | 1 a 3 segundos |
| Uma tarefa em segundo plano | 30 a 60 segundos |
| Relatório da madrugada | Alguns minutos, em um servidor à parte |

Dá para definir um padrão no servidor inteiro, para as leituras: o parâmetro `defaultMaxTimeMS`.

> [!nao] Aumentar o prazo para o erro sumir
>
> O erro estava avisando que a consulta lê demais. Rode um [`explain`](/conceitos/explain-no-mongodb) e veja se falta índice.

> [!atencao] Prazo não desfaz escrita
>
> Se um `updateMany` estoura o prazo no meio, as fichas já mudadas **ficam** mudadas.
