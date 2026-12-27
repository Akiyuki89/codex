> [!definicao]
>
> Um **servidor** é um programa que **fica ligado, esperando pedidos**. No Fastify, você cria uma **instância**, ensina a ela o que responder em cada endereço e manda escutar numa **porta**.

> [!analogia] A campainha da casa
>
> Você compra a campainha, **liga o botão a um som** e a conecta na energia. Depois disso, silêncio: ela fica ali, pronta. Só quando alguém **aperta** é que o som toca. O servidor também passa quase todo o tempo quieto, esperando que alguém chame.

```animacao
campainha-da-casa-fastify
```

## Preparar a pasta

Com o [Node.js](/tecnologias/nodejs) instalado, crie o projeto:

```bash
mkdir padaria
cd padaria
npm init -y
npm pkg set type=module
npm install fastify
npm install --save-dev typescript @types/node
```

O `type=module` liga os [módulos ES](/conceitos/es-modules-no-node), para usarmos `import`.

## Escrever o servidor

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify({ logger: true })

app.get('/', async () => {
  return { mensagem: 'A padaria está aberta' }
})

await app.listen({ port: 3000 })
```

- **`Fastify({ logger: true })`** cria a instância e liga o diário de eventos.
- **`app.get('/', …)`** diz: quando alguém **pedir** (GET) o endereço `/`, rode esta função.
- **`return { … }`** é a resposta. Um objeto vira JSON sozinho.
- **`app.listen`** abre a porta 3000. A **porta** é um número que separa os programas de um mesmo computador.

## Ligar

O Node atual roda arquivos `.ts` direto, sem etapa extra:

```bash
node servidor.ts
```

O terminal mostra uma linha em JSON:

```json
{"level":30,"time":1798408231462,"pid":388294,"hostname":"padaria","msg":"Server listening at http://127.0.0.1:3000"}
```

O texto está em `msg`. Os outros campos ajudam [programas a ler o diário](/conceitos/logs-no-fastify).

## Fazer o primeiro pedido

Abra `http://localhost:3000` no navegador, ou use o `curl` em outro terminal. O `-i` mostra também os cabeçalhos:

```bash
curl -i http://localhost:3000
```

```http
HTTP/1.1 200 OK
content-type: application/json; charset=utf-8
content-length: 37
Connection: keep-alive
Keep-Alive: timeout=72

{"mensagem":"A padaria está aberta"}
```

O `200` quer dizer que deu certo. O `content-type` avisa que o corpo é JSON, e foi o Fastify que o escreveu.

E um endereço que não existe?

```bash
curl http://localhost:3000/bolos
```

```json
{"message":"Route GET:/bolos not found","error":"Not Found","statusCode":404}
```

A resposta 404 também já vem pronta. Para desligar o servidor, volte ao terminal e aperte **Ctrl+C**.

## Recarregar ao salvar

Mudou o código? O servidor não percebe sozinho. O Node tem um modo que reinicia o programa a cada arquivo salvo:

```bash
node --watch servidor.ts
```

## Quem consegue entrar

Sem a opção `host`, o Fastify escuta em `localhost`: **só o seu computador** o enxerga. É um bom padrão para programar. Dentro de um contêiner ou em um servidor de verdade, é preciso abrir para a rede:

```ts
await app.listen({ port: 3000, host: '0.0.0.0' })
```

> [!nao] “Funciona na minha máquina”
>
> Um contêiner com o servidor escutando em `localhost` parece morto para quem está fora dele. É o tropeço mais comum no [primeiro deploy](/conceitos/deploy-do-fastify). A saída é o `host: '0.0.0.0'`.

> [!atencao] A porta ocupada
>
> Se outro programa já usa a porta, o `listen` falha com o código `EADDRINUSE`. Feche o outro programa ou escolha um número diferente. Com `port: 0`, o sistema escolhe uma porta livre, ótimo para testes.
