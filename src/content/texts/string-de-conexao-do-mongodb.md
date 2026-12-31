> [!definicao]
>
> A **string de conexão** é um endereço, em uma linha, com tudo o que o programa precisa para chegar ao banco.

> [!analogia] Envelope de carta
>
> Quem manda, rua, número, apartamento e um aviso no canto: "entregar em mãos". Falta um pedaço? A carta volta. Tudo cabe **em um envelope só**.

```animacao
envelope-de-carta-mongodb
```

## Os pedaços

```text endereço
mongodb://ana:segredo@servidor1:27017,servidor2:27017/loja?replicaSet=rs0&authSource=admin
```

| Pedaço | O que diz |
| --- | --- |
| `mongodb://` | Que língua falar |
| `ana:segredo@` | Usuário e senha |
| `servidor1:27017,servidor2:27017` | Onde estão os servidores |
| `/loja` | Banco que o programa usa se nada for dito |
| `?replicaSet=rs0` | O nome do [grupo de réplicas](/conceitos/replica-set) |
| `&authSource=admin` | Em qual banco o usuário foi criado |

## A versão curta: `mongodb+srv`

```text endereço do Atlas
mongodb+srv://ana:segredo@estudos.exemplo.mongodb.net/loja
```

Com `+srv`, há um nome só. O programa pergunta ao DNS quais são os servidores e já usa conexão criptografada (TLS). Se o Atlas trocar um servidor, você não muda nada.

## Ligar de verdade

```js conecta.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
await cliente.connect();

const banco = cliente.db();
console.log("conectado ao banco:", banco.databaseName);

await cliente.close();
```

```bash
MONGODB_URI="mongodb://localhost:27017/loja" node conecta.mjs
```

```text saída
conectado ao banco: loja
```

`cliente.db()`, sem nome, usa o banco que veio no endereço.

## Senha com sinais

`@`, `:`, `/`, `?`, `#` e `%` já têm função no endereço. Se a senha tem um deles, codifique:

```js codifica.mjs
console.log(encodeURIComponent("p@ss/2026#"));
```

```bash
node codifica.mjs
```

```text saída
p%40ss%2F2026%23
```

## Opções que aparecem muito

| Opção | Para quê |
| --- | --- |
| `retryWrites=true` | Tentar de novo uma escrita que falhou pela rede (já é o padrão) |
| `w=majority` | Esperar a [maioria confirmar](/conceitos/write-concern) (já é o padrão) |
| `maxPoolSize=50` | Teto de [conexões abertas](/conceitos/pool-de-conexoes-do-mongodb) |
| `directConnection=true` | Falar só com este servidor, sem procurar o grupo |
| `appName=site` | Um nome, para achar este programa nos registros |

> [!nao] O endereço no meio do código
>
> `new MongoClient("mongodb+srv://ana:segredo@…")` vai para o Git com a senha dentro. Leia de uma variável de ambiente e coloque o arquivo `.env` no `.gitignore`.

> [!atencao] `Authentication failed` com a senha certa?
>
> Olhe o `authSource`. O usuário mora no banco em que foi criado, quase sempre o `admin`. Se o endereço termina em `/loja` e não diz nada, o programa procura o usuário em `loja` e não acha.
