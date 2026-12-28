> [!definicao]
>
> Um sistema de **reservas corporativas** divide salas entre milhares de pessoas. Gravar uma reserva é a parte curta. O difícil é o que vem em volta: a **disputa** pela mesma sala, a aprovação que **demora um dia**, o convite no calendário e a sala que ninguém usou.

> [!analogia] O caderno da churrasqueira
>
> No prédio, a churrasqueira é reservada em um caderno na portaria. Dona Célia olha o sábado, vê que está livre e vai buscar a caneta. Enquanto isso, seu Jorge escreve o nome dele. Ela volta e escreve embaixo. No sábado, são duas famílias e **uma churrasqueira**. O caderno aceitou os dois porque um caderno aceita tudo.

```animacao
caderno-da-churrasqueira-salas-azure
```

## O que a empresa precisa

A empresa é inventada: três prédios, 400 salas e milhares de funcionários. O pedido do cliente é este:

- Achar uma sala livre e reservar, em um toque.
- Vinte salas especiais, como o auditório, precisam da **aprovação** de uma gerente.
- A reserva confirmada vira um convite no calendário do Outlook.
- Se ninguém aparecer em **15 minutos**, a sala volta a ficar livre.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Dois cliques na mesma sala | Duas reuniões na mesma porta | O **banco** recusa períodos que se cruzam |
| Aprovação que leva um dia | O programa reinicia e esquece quem esperava | O Durable Functions anota cada passo |
| Queda entre dois sistemas | A reserva existe, e ninguém cuida dela | Um vigia procura as esquecidas, todo minuto |
| Calendário sobrecarregado | Ele responde “espere”, e o convite some | O sistema espera o tempo pedido e volta |
| Crachá falso ou de outra empresa | Um estranho reserva, ou aprova | Assinatura, empresa e papel são conferidos sempre |
| Segunda-feira, 8h55 | Todas as telas perguntam a mesma coisa | A grade do dia fica pronta por dois segundos |

## O caminho de uma reserva

**Do clique à reunião**

```fluxo
Pessoa -> Crachá do Entra ID -> API no Azure Functions -> PostgreSQL -> Durable Functions -> Calendário
```

```ramos
O maestro acompanha cada reserva
Espera a aprovação -> Até 24 horas, ou até a hora da reunião
Convida -> Cria o evento no calendário, sem repetir
Espera as pessoas -> 15 minutos depois do início, libera a sala vazia
```

Aqui, **maestro** é o apelido do *orquestrador* do [Durable Functions](/conceitos/durable-functions): um programa que diz o próximo passo e sabe esperar. Você vai conhecê-lo de perto no quarto artigo.

## As pastas

```arvore
reservas/
├── src/
│   ├── dominio/  # as regras da reserva, sem nada de nuvem
│   ├── aplicacao/  # reservar, decidir, vigiar, montar a grade
│   ├── infra/  # PostgreSQL, Entra ID, Graph, Durable
│   ├── functions/  # as entradas: HTTP, relógio e maestro
│   └── montagem.ts
├── banco/  # as tabelas e as permissões
├── local/  # a empresa de mentira
├── medir/
├── testes/
└── infra/  # Terraform
```

```json package.json
{
  "name": "reservas-corporativas",
  "private": true,
  "type": "module",
  "main": "dist/src/functions/*.js",
  "engines": { "node": ">=24" },
  "scripts": {
    "build": "tsc",
    "empresa": "node local/empresa.ts",
    "armazem": "azurite --silent --inMemoryPersistence --blobPort 29110 --queuePort 29111 --tablePort 29112",
    "start": "npm run build && func start --port 29100",
    "test": "npm run build && node --test --test-concurrency=1 testes/*.test.ts",
    "segunda": "node medir/segunda-feira.ts"
  },
  "dependencies": {
    "@azure/functions": "4.17.1",
    "@azure/identity": "4.14.1",
    "durable-functions": "3.7.0",
    "jose": "6.3.1",
    "pg": "8.23.1"
  },
  "devDependencies": {
    "@types/node": "26.6.12",
    "@types/pg": "8.23.1",
    "azurite": "3.38.0",
    "embedded-postgres": "18.7.0-beta.19",
    "typescript": "7.1.2"
  }
}
```

```json host.json
{
  "version": "2.0",
  "extensionBundle": {
    "id": "Microsoft.Azure.Functions.ExtensionBundle",
    "version": "[4.30.0, 5.0.0)"
  },
  "extensions": {
    "http": { "routePrefix": "api" },
    "durableTask": { "hubName": "reservas", "defaultVersion": "1.0" }
  },
  "logging": {
    "logLevel": { "default": "Warning", "Function": "Information" },
    "applicationInsights": { "samplingSettings": { "isEnabled": true, "excludedTypes": "Request;Exception" } }
  }
}
```

O `host.json` configura o Azure Functions. O `extensionBundle` traz as extensões prontas, entre elas a do Durable.

## O que é de verdade e o que é de mentira

Este projeto **não foi colocado no Azure**. Ele rodou inteiro em um computador:

| Peça | No seu computador |
| --- | --- |
| Azure Functions e Durable | O **programa oficial** da Microsoft, o Core Tools 4.17 |
| Armazenamento do Azure | O emulador oficial, chamado **Azurite** |
| Banco | Um **PostgreSQL 18.7 de verdade**, baixado pelo npm |
| Entra ID | Imitação: assina crachás com uma chave criada na hora |
| Calendário (Microsoft Graph) | Imitação: recusa a primeira tentativa de cada convite |
| Terraform | Conferido e testado com um provedor simulado, sem criar nada |

```ts local/empresa.ts
// O que não existe fora da nuvem: um banco vazio, um Entra ID de mentira e um calendário de mentira.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

export const EMPRESA = "11111111-1111-4111-8111-111111111111";
export const API = "22222222-2222-4222-8222-222222222222"; // o número do nosso sistema no Entra ID
export const PORTAS = { banco: 29101, entra: 29102, calendario: 29103 };

export async function ligarBanco(pasta: string) {
  const postgres = new EmbeddedPostgres({
    databaseDir: pasta,
    port: PORTAS.banco,
    user: "app",
    password: "laboratorio",
    persistent: false,
    postgresFlags: ["-c", "listen_addresses=127.0.0.1", "-c", "max_connections=60"],
    onLog: () => {},
  });
  await postgres.initialise();
  await postgres.start();
  await postgres.createDatabase("reservas");
  const cliente = postgres.getPgClient("reservas");
  await cliente.connect();
  await cliente.query(readFileSync("banco/001-inicio.sql", "utf8"));
  await cliente.query(`create role "id-reservas" login password 'laboratorio'`);
  await cliente.query(readFileSync("banco/002-acesso.sql", "utf8"));
  // três prédios, 400 salas. Uma em cada vinte exige aprovação
  await cliente.query(`
    insert into salas
    select 'p' || (n % 3) || '-' || n, 'p' || (n % 3), 'Sala ' || n, 4 + (n % 5) * 4, n % 20 = 0
    from generate_series(1, 400) n`);
  await cliente.end();
  return postgres;
}

export async function ligarEntra() {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const chave = { ...(await exportJWK(publicKey)), kid: "lab", alg: "RS256", use: "sig" };
  const servidor = createServer((_, res) => res.end(JSON.stringify({ keys: [chave] })));
  servidor.listen(PORTAS.entra, "127.0.0.1");
  const cracha = (oid: string, roles: string[] = [], mudancas: Record<string, unknown> = {}) =>
    new SignJWT({
      iss: "http://entra.local",
      aud: API,
      exp: Math.floor(Date.now() / 1000) + 8 * 3600,
      ...{ oid, tid: EMPRESA, name: "Pessoa", roles, ...mudancas },
    })
      .setProtectedHeader({ alg: "RS256", kid: "lab" })
      .sign(privateKey);
  return { cracha, desligar: () => servidor.close() };
}

/** Aceita eventos, mas manda esperar nas primeiras tentativas de cada um. */
export function ligarCalendario(recusasPorEvento = 1) {
  const eventos = new Map<string, unknown>();
  const recusas = new Map<string, number>();
  const conta = { criados: 0, repetidos: 0, recusados: 0, apagados: 0 };
  const servidor = createServer(async (req, res) => {
    const pedacos: Buffer[] = [];
    for await (const p of req) pedacos.push(p);
    if (req.method === "DELETE") {
      if (eventos.delete(req.url!.split("/").at(-1)!)) conta.apagados++;
      return res.writeHead(204).end();
    }
    const evento = JSON.parse(Buffer.concat(pedacos).toString());
    const id = `ev-${evento.transactionId}`;
    const feitas = recusas.get(id) ?? 0;
    if (feitas < recusasPorEvento) {
      recusas.set(id, feitas + 1);
      conta.recusados++;
      return res.writeHead(429, { "retry-after": "2" }).end();
    }
    if (eventos.has(id)) conta.repetidos++;
    else conta.criados++;
    eventos.set(id, evento);
    res.writeHead(201, { "content-type": "application/json" }).end(JSON.stringify({ id }));
  });
  servidor.listen(PORTAS.calendario, "127.0.0.1");
  return { eventos, conta, desligar: () => servidor.close() };
}

// npm run empresa: liga os três e mostra dois crachás para usar no curl
if (import.meta.main) {
  const pasta = "dados-da-empresa";
  const postgres = await ligarBanco(pasta);
  const entra = await ligarEntra();
  const calendario = ligarCalendario();
  console.log("PESSOA=" + (await entra.cracha("aaaaaaaa-0000-4000-8000-000000000001")));
  console.log("GERENTE=" + (await entra.cracha("aaaaaaaa-0000-4000-8000-000000000002", ["Reservas.Aprovar"])));
  process.once("SIGINT", async () => {
    console.log(calendario.conta);
    await postgres.stop();
    process.exit(0);
  });
}
```

A imitação do calendário é **chata de propósito**. Na primeira tentativa, ela responde `429`, o código de “pedidos demais”, com o tempo de espera. É assim que a documentação do Graph diz que o serviço de verdade se comporta quando está cheio.

```json local.settings.json
{
  "IsEncrypted": false,
  "Values": {
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "AzureWebJobsStorage": "DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://127.0.0.1:29110/devstoreaccount1;QueueEndpoint=http://127.0.0.1:29111/devstoreaccount1;TableEndpoint=http://127.0.0.1:29112/devstoreaccount1;",
    "LABORATORIO": "sim",
    "BANCO_HOST": "127.0.0.1",
    "BANCO_PORTA": "29101",
    "BANCO_USUARIO": "id-reservas",
    "ENTRA_EMISSOR": "http://entra.local",
    "ENTRA_CHAVES": "http://127.0.0.1:29102",
    "ENTRA_API": "22222222-2222-4222-8222-222222222222",
    "ENTRA_EMPRESA": "11111111-1111-4111-8111-111111111111",
    "GRAPH_URL": "http://127.0.0.1:29103"
  }
}
```

A chave comprida deste arquivo **não é segredo**: é a do Azurite, igual para todo mundo e publicada pela Microsoft. Nenhuma chave de verdade deve ficar aqui.

## Ligar tudo

Instale o [Core Tools](/conceitos/azure-functions) com `npm i -g azure-functions-core-tools@4`. Depois, cada linha vai em um terminal:

```bash
npm install
npm run empresa
npm run armazem
npm start
```

O `npm run empresa` mostra dois crachás. Copie o da pessoa e reserve uma sala para um dia dos próximos três meses:

```bash
PESSOA=cole-o-cracha-aqui
curl -i http://127.0.0.1:29100/api/reservas \
  -H "authorization: Bearer $PESSOA" \
  -d '{"sala":"p1-1","titulo":"Planejamento",
       "inicio":"2027-01-11T14:00:00Z","fim":"2027-01-11T15:00:00Z"}'
```

A resposta é `201`, com `"situacao":"confirmada"`. Mande de novo: volta **a mesma reserva**, com o mesmo `id`. Troque o horário para `14:30` e `15:30`, e a resposta vira `409`: a sala já está reservada.

Em um Linux sem a biblioteca ICU, o Core Tools reclama ao ligar. Rode antes `export DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1`. Foi o nosso caso.

> [!nao] Não comece pela tela.
>
> O erro comum é desenhar o calendário bonito e deixar a disputa “para depois”. Depois, já existem reservas em dobro, e alguém tem de escolher **quem sai da sala**. Comece pela regra que não pode falhar: uma sala, um horário, uma reunião.

> [!atencao] Talvez você não precise disto
>
> Quem usa o Microsoft 365 já pode reservar salas pelo Outlook, sem escrever código. Um sistema próprio só se paga quando há **regras suas**: aprovação por papel, liberação da sala vazia, cobrança entre setores. Pergunte antes. A melhor linha de código é a que ninguém precisou escrever.
