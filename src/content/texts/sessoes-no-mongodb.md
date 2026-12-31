> [!definicao]
>
> Uma **sessão** liga várias operações de um mesmo cliente. Com **consistência causal**, cada uma enxerga o efeito das anteriores.

> [!analogia] Comanda do restaurante
>
> Você troca de garçom três vezes, mas a **comanda** vai junto. Quem atende olha: "já pediu a sopa". Sem ela, cada garçom começa do zero e pergunta de novo.

```animacao
comanda-do-restaurante-mongodb
```

## O problema

**Sem sessão, lendo das cópias**

```fluxo
Você muda o seu nome, no primário
A tela recarrega e lê de um secundário
O secundário ainda não recebeu a mudança
Aparece o nome antigo
```

## Com sessão

```js sessao.mjs
import { MongoClient, ReadPreference } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pessoas = cliente.db().collection("pessoas");

await cliente.withSession({ causalConsistency: true }, async (session) => {
  await pessoas.insertOne({ _id: 7, nome: "Bia" }, { session });
  await pessoas.updateOne({ _id: 7 }, { $set: { nome: "Bia Lima" } }, { session });
  const p = await pessoas.findOne({ _id: 7 }, {
    session, readPreference: ReadPreference.secondaryPreferred,
  });
  console.log(p.nome);
  console.log("carimbo de tempo guardado:", session.operationTime !== undefined);
});

await cliente.close();
```

```bash
node sessao.mjs
```

```text saída
Bia Lima
carimbo de tempo guardado: true
```

A sessão guarda o **carimbo** da última operação. Ao ler de um secundário, diz: "só responda se você já chegou neste ponto". Se a cópia está atrasada, ela **espera** alcançar.

## O que ela garante

| Garantia | Quer dizer |
| --- | --- |
| Ler a própria escrita | Gravou, vê |
| Leituras que não voltam | Viu o novo, não vê mais o velho |
| Escritas em ordem | A segunda acontece depois da primeira |

Para valer mesmo com queda de servidor, use `majority` na escrita e na leitura.

## Regras de uso

1. Passe `{ session }` em **todas** as operações. A que ficar sem está fora.
2. Uma sessão é de uma pessoa ou tarefa. Não rode operações ao mesmo tempo nela.
3. Feche no fim. O `withSession` faz isso sozinho.

Uma sessão parada expira em 30 minutos.

## Preciso disso?

```ramos
De onde você lê?
Sempre do primário -> Você já vê as próprias escritas
Também dos secundários -> Sessão nas telas que mostram o que acabou de mudar
Vou usar transação -> Sessão é obrigatória
```

> [!nao] Esquecer um `{ session }`
>
> A operação funciona, só que fora do combinado. Dentro de uma transação, é pior: ela **não é desfeita** junto. Vale procurar no código por chamadas sem a sessão.

> [!atencao] Entre dois servidores seus
>
> A pessoa grava pelo servidor A e recarrega pelo B. A sessão mora em um só. Nesse caso, leia do primário nos segundos seguintes à gravação.
