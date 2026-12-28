> [!definicao]
>
> **Entregar** é deixar qualquer pessoa subir o sistema com um comando e confiar nele. Isso pede testes que provocam os perigos, uma imagem pequena e programas que sabem desligar.

> [!analogia] O ensaio geral
>
> Antes da estreia, a companhia faz a peça inteira, **com luz, figurino e porta que emperra**. Ler o texto sentado ensina as falas. Só o ensaio mostra que a troca de roupa não cabe entre as duas cenas.

```animacao
ensaio-geral-mongodb
```

## Os dois programas

As peças já vêm encaixadas do `montar.ts`, mostrado no [artigo de arquitetura](/conceitos/loja-com-mongodb-arquitetura). Sobra pouco para cada programa: ler a configuração, ligar e saber desligar.


```ts src/site.ts
import { montarSite } from './montar.ts'

const { PORT = '3000', MONGO_URL = 'mongodb://127.0.0.1:27017/?replicaSet=rs0' } = process.env
const { servidor, fechar } = await montarSite(MONGO_URL)
servidor.listen(Number(PORT), () => console.log(`Loja aberta na porta ${PORT}`))
for (const sinal of ['SIGTERM', 'SIGINT'] as const) process.once(sinal, fechar)
```

```ts src/zelador.ts
import { mensageiroPorHttp } from './infra/mensageiro-http.ts'
import { montarZelador } from './montar.ts'

const { MONGO_URL = 'mongodb://127.0.0.1:27017/?replicaSet=rs0', MENSAGENS_URL } = process.env
if (!MENSAGENS_URL) throw new Error('Defina MENSAGENS_URL')

const parar = new AbortController()
for (const sinal of ['SIGTERM', 'SIGINT'] as const) process.once(sinal, () => parar.abort())

const zelador = await montarZelador(MONGO_URL, mensageiroPorHttp(MENSAGENS_URL))
console.log('Zelador a postos')
await zelador.atender(parar.signal)
console.log('Zelador encerrado')
```

## A base dos testes

```ts testes/base.ts
import { after, beforeEach } from 'node:test'
import { criarLoja } from '../src/aplicacao/loja.ts'
import { abrirBanco, preparar } from '../src/infra/banco.ts'
import { catalogoNoMongo } from '../src/infra/catalogo-no-mongo.ts'
import { estoqueNoMongo } from '../src/infra/estoque-no-mongo.ts'

export const url = process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017/?replicaSet=rs0'
export const banco = await abrirBanco(url, 'loja_teste')
await banco.banco.dropDatabase()
await preparar(banco)

export const relogio = { agora: new Date() }
export const loja = criarLoja({ catalogo: catalogoNoMongo(banco), estoque: estoqueNoMongo(banco), agora: () => relogio.agora })

beforeEach(async () => {
  relogio.agora = new Date()
  for (const colecao of [banco.produtos, banco.avaliacoes, banco.pedidos, banco.interessados, banco.vitrines, banco.marcadores]) await colecao.deleteMany()
})
after(() => banco.cliente.close())

export const tenis = (_id: string, outros = {}) => ({
  _id, nome: `Tênis ${_id}`, categoria: 'tenis', centavos: 20_000, estoque: 10,
  atributos: { marca: 'Vento', cor: 'azul', tamanho: 42 }, ...outros,
})
export const estoqueDe = async (id: string) => (await loja.pagina(id)).estoque
```

O relógio de mentira é a única peça falsa. O resto é o MongoDB de verdade, num banco chamado `loja_teste`, apagado no começo de cada arquivo.

```bash
npm test
```

```text
✔ cada categoria exige a própria ficha
✔ o banco recusa estoque negativo, mesmo de quem não passa pelo domínio
✔ as facetas contam certo, e cada uma ignora o próprio filtro
✔ sem filtro, a contagem vem pronta e acompanha a última arrumação
✔ a página seguinte continua de onde a anterior parou
✔ a página guarda só as três últimas avaliações, e o resumo de todas
✔ 40 pessoas e 10 unidades: dez levam
✔ falta um item do carrinho: nenhum sai do estoque
✔ o mesmo pedido, repetido, tira uma vez só
✔ reserva vencida volta uma vez, mesmo com cinco zeladores
✔ o produto volta com o zelador fora do ar, e o aviso sai quando ele volta
```

## A imagem e os contêineres

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY src ./src
USER node
CMD ["node", "src/site.ts"]
```

```text .dockerignore
node_modules
carga
testes
```

```yaml compose.yaml
services:
  mongo:
    image: mongo:8
    command: mongod --replSet rs0 --bind_ip_all --wiredTigerCacheSizeGB 0.5
    hostname: mongo
    volumes:
      - dados:/data/db
      - ./ligar-replica.js:/ligar-replica.js:ro
    healthcheck:
      test: mongosh --quiet /ligar-replica.js
      interval: 3s
      timeout: 10s
      retries: 20

  site:
    build: .
    ports: ["127.0.0.1:3000:3000"]
    environment: &ambiente
      MONGO_URL: mongodb://mongo:27017/?replicaSet=rs0
      MENSAGENS_URL: http://vizinhos:4000
    depends_on:
      mongo: { condition: service_healthy }

  zelador:
    build: .
    command: node src/zelador.ts
    environment: *ambiente
    restart: unless-stopped
    depends_on:
      mongo: { condition: service_healthy }

  vizinhos: # só para experimentar em casa
    image: node:24-alpine
    command: node /vizinhos.ts
    volumes: ["./testes/vizinhos.ts:/vizinhos.ts:ro"]

volumes:
  dados:
```

```js ligar-replica.js
// Roda no healthcheck: na primeira vez cria o conjunto de réplicas, depois só confere.
try {
  if (db.hello().isWritablePrimary) quit(0)
  rs.status()
} catch {
  rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'mongo:27017' }] })
}
quit(1)
```

O `ligar-replica.js` é o truque desta entrega. O Docker roda o teste de saúde a cada três segundos. Na primeira vez, o script cria o conjunto e responde "ainda não". Quando a máquina assume o papel de **principal**, ele responde "pronto", e só então o site e o zelador ligam.

Para experimentar em casa, um serviço de mensagens de mentira, que recusa o primeiro envio de propósito:

```ts testes/vizinhos.ts
import { createServer } from 'node:http'
import { text } from 'node:stream/consumers'

// Faz de conta que é o serviço de mensagens. Recusa o primeiro envio de cada aviso, para treinar a insistência.
const vistos = new Map<string, number>()
createServer(async (req, res) => {
  const chave = String(req.headers['idempotency-key'])
  const vez = (vistos.get(chave) ?? 0) + 1
  vistos.set(chave, vez)
  const corpo = await text(req)
  console.log(vez === 1 ? 'recusado' : vez === 2 ? 'enviado' : 'já tinha enviado', corpo)
  res.writeHead(vez === 1 ? 503 : 200).end()
}).listen(4000, () => console.log('Vizinhos na porta 4000'))
```

## Ver funcionando

```bash
docker rm -f loja-banco   # o banco avulso do primeiro artigo não é mais preciso
docker compose up -d --build
curl -X PUT localhost:3000/produtos/t1 -d '{"nome":"Tênis Vento","categoria":"tenis",
  "centavos":19990,"estoque":1,"atributos":{"marca":"Vento","cor":"azul","tamanho":42}}'
curl 'localhost:3000/busca/tenis?cor=azul'
curl -X PUT localhost:3000/pedidos/p1 -d '{"cliente":"ana","itens":[{"produto":"t1","quantidade":1}]}'
curl -X PUT localhost:3000/pedidos/p2 -d '{"cliente":"bia","itens":[{"produto":"t1","quantidade":1}]}'
```

A busca e o segundo pedido responderam:

```text
{"itens":[{"_id":"t1","centavos":19990,"nome":"Tênis Vento"}],"facetas":{"cor":{"azul":1},"marca":{"Vento":1},"tamanho":{"42":1}}}
{"erro":"Não há unidades suficientes: t1"}
```

No fim, `docker compose stop` encerrou o banco, o site e o zelador com código 0. O zelador escreveu "Zelador encerrado" antes de sair.

## Antes de abrir a loja

- [ ] Três máquinas no conjunto de réplicas, em lugares diferentes
- [ ] Usuário e senha no banco, com um papel que só alcança o banco `loja`
- [ ] Conexão com TLS e nenhuma porta do banco aberta para a internet
- [ ] Login no site: hoje qualquer um cadastra produto e reserva em nome de outro
- [ ] Cópia de segurança testada, incluindo a **volta**
- [ ] Alerta para o erro de marcador vencido e para o tamanho do diário (*oplog*)
- [ ] Alerta para consultas que examinam muito e devolvem pouco

## Para ir além

1. **Cupom de desconto** com quantidade limitada, dentro da mesma transação do pedido. Prove com um teste que 50 pessoas não usam 10 cupons 11 vezes.
2. **Vitrine sob medida**: use o próprio fluxo de mudanças para refazer só a categoria que mudou, em vez de todas a cada minuto.
3. **Recuperação do marcador vencido**: detecte o erro, recomece do presente e confira todos os interessados cujo produto tem estoque.

> [!nao] Testar só com o banco parado e vazio
>
> Os piores erros apareceram com tudo ligando ao mesmo tempo. Suba o conjunto do zero, com `docker compose down -v` antes, pelo menos uma vez a cada mudança de entrega.

> [!atencao] O que ficou de fora
>
> Não há login, pagamento de verdade nem imagens dos produtos. O banco do `compose.yaml` é uma máquina só e não tem senha: serve para aprender, e não para vender. Também não dividimos os dados em várias máquinas (*sharding*), porque 300 mil produtos estão longe de precisar disso.
