> [!definicao]
>
> Um programa **bom de cluster** sabe quatro coisas: dizer quando está pronto, recusar o que não aguenta, viver sem um vizinho por algum tempo e ir embora sem largar cliente no meio.

> [!analogia] A barraca de pastel
>
> Na feira cheia, a pasteleira boa olha para a chapa. Cabem dez pastéis. Ao décimo primeiro freguês ela diz: “**volte em um minutinho**”. Ele dá uma volta e retorna. A pasteleira ruim aceita quarenta pedidos, perde a conta, e **ninguém** come.

```animacao
barraca-de-pastel-kubernetes
```

## A regra

A sacola tem até 13 volumes, e a loja tem três tamanhos de caixa. Uma caixa grande pode sair mais barata que três pequenas. A regra testa **todas** as divisões e fica com a melhor.

```ts loja/src/dominio/sacola.ts
export type Brinquedo = { id: number; nome: string; centavos: number; litros: number; resta: number };
export type Item = { id: number; quantidade: number };

export class Recusa extends Error {
  readonly motivo: 'pedido-invalido' | 'nao-existe' | 'esgotado';
  constructor(motivo: Recusa['motivo']) { super(motivo); this.motivo = motivo; }
}

const CAIXAS = [
  { litros: 6, centavos: 900 },
  { litros: 15, centavos: 1600 },
  { litros: 40, centavos: 3100 },
];
const MAXIMO = 13; // volumes por sacola: a conta triplica a cada um

// Aceita o que veio da internet ou recusa. Daqui para dentro, ninguém confere de novo.
export function lerItens(bruto: unknown): Item[] {
  if (!Array.isArray(bruto) || bruto.length === 0) throw new Recusa('pedido-invalido');
  const itens = bruto.map((b) => ({ id: Number(b?.id), quantidade: Number(b?.quantidade) }));
  const certos = itens.every((i) => Number.isInteger(i.id) && Number.isInteger(i.quantidade) && i.quantidade > 0);
  const volumes = itens.reduce((soma, i) => soma + i.quantidade, 0);
  if (!certos || volumes > MAXIMO || new Set(itens.map((i) => i.id)).size !== itens.length) throw new Recusa('pedido-invalido');
  return itens;
}

// O frete mais barato possível: testa todas as formas de dividir os volumes em caixas.
export function frete(volumes: number[]): number {
  const todos = (1 << volumes.length) - 1;
  const umaCaixa = new Array<number>(todos + 1).fill(Infinity);
  for (let grupo = 1; grupo <= todos; grupo++) {
    let litros = 0;
    for (let i = 0; i < volumes.length; i++) if (grupo & (1 << i)) litros += volumes[i];
    umaCaixa[grupo] = CAIXAS.find((c) => c.litros >= litros)?.centavos ?? Infinity;
  }
  const melhor = new Array<number>(todos + 1).fill(Infinity);
  melhor[0] = 0;
  for (let grupo = 1; grupo <= todos; grupo++)
    for (let parte = grupo; parte > 0; parte = (parte - 1) & grupo)
      melhor[grupo] = Math.min(melhor[grupo], umaCaixa[parte] + melhor[grupo ^ parte]);
  return melhor[todos];
}

export function fechar(itens: Item[], catalogo: Map<number, Brinquedo>) {
  let produtos = 0;
  const volumes: number[] = [];
  for (const { id, quantidade } of itens) {
    const brinquedo = catalogo.get(id);
    if (!brinquedo) throw new Recusa('nao-existe');
    produtos += brinquedo.centavos * quantidade;
    for (let n = 0; n < quantidade; n++) volumes.push(brinquedo.litros);
  }
  const entrega = frete(volumes);
  return { produtos, entrega, total: produtos + entrega };
}
```

Essa conta é a parte pesada do projeto, de propósito. Cada volume a mais **triplica** o trabalho. Com 13, são mais de um milhão e meio de combinações, em uns 3 milésimos de segundo de processador. Não dá para guardar a resposta pronta, porque cada sacola é de um jeito.

## O que a regra pede ao mundo

```ts loja/src/aplicacao/portas.ts
import type { Brinquedo, Item } from '../dominio/sacola.ts';

export type Compra = { chave: string; cliente: string; itens: Item[]; total: number };

export interface Estoque {
  catalogo(): Promise<Brinquedo[]>;
  // 'repetida' quer dizer que esta chave já comprou: nada mudou agora.
  comprar(compra: Compra): Promise<'nova' | 'repetida'>;
}

export interface Fila {
  pegar(quantas: number): Promise<string[]>;
  concluir(chave: string): Promise<void>;
}
```

```ts loja/src/aplicacao/loja.ts
import { fechar, lerItens, Recusa, type Brinquedo } from '../dominio/sacola.ts';
import type { Estoque } from './portas.ts';

const CHAVE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export class Loja {
  #estoque: Estoque;
  #catalogo = new Map<number, Brinquedo>();
  constructor(estoque: Estoque) { this.#estoque = estoque; }

  get aberta() { return this.#catalogo.size > 0; }

  // Se o banco falhar, o catálogo de um segundo atrás continua valendo.
  async atualizarCatalogo() {
    this.#catalogo = new Map((await this.#estoque.catalogo()).map((b) => [b.id, b]));
  }

  vitrine() { return [...this.#catalogo.values()]; }

  calcular(itens: unknown) { return fechar(lerItens(itens), this.#catalogo); }

  async comprar(chave: string, corpo: { cliente?: unknown; itens?: unknown }) {
    if (!CHAVE.test(chave) || typeof corpo?.cliente !== 'string' || !corpo.cliente) throw new Recusa('pedido-invalido');
    const itens = lerItens(corpo.itens);
    const conta = fechar(itens, this.#catalogo);
    const situacao = await this.#estoque.comprar({ chave, cliente: corpo.cliente, itens, total: conta.total });
    return { situacao, ...conta };
  }
}
```

Não há uma palavra sobre Kubernetes, HTTP ou PostgreSQL aqui. O catálogo mora na memória e é relido a cada segundo. Se a leitura falhar, o de um segundo atrás continua valendo. É isso que mantém a vitrine aberta quando o [banco cai](/conceitos/promocao-com-kubernetes-quedas).

O preço vem do catálogo, nunca do cliente. E o **estoque** não é conferido aqui: entre olhar e comprar, outro pode ter levado. Quem confere é o banco, no instante da compra.

## Dizer “volte já”

```ts loja/src/infra/vagas.ts
import { setImmediate as proximaVolta } from 'node:timers/promises';

export class Ocupado extends Error {}

// Conta pesada passa por aqui. Com a fila cheia, a resposta é "volte já", na hora:
// uma loja lenta para todos não atende ninguém, e ainda reprova na checagem de saúde.
export function vagas(maximo: number) {
  let esperando = 0;
  return async <T>(conta: () => T): Promise<T> => {
    if (esperando >= maximo) throw new Ocupado();
    esperando++;
    try {
      await proximaVolta(); // deixa o programa ouvir quem chegou, inclusive o kubelet
      return conta();
    } finally { esperando--; }
  };
}
```

O Node.js faz uma conta por vez. Sem este limite, mil pedidos entram na fila, cada um espera segundos, e a pergunta “você está bem?” do Kubernetes espera junto. Ele conclui que a loja morreu e tira a cópia do ar. As que sobram recebem ainda mais gente, e caem também.

Com o limite, a loja cheia atende o que consegue e recusa o resto **em milissegundos**. A resposta é 503, com `Retry-After: 1`.

Dez vagas foi medida, não chute. Com trinta, cada volta do programa levava uns 100 ms. Abrir uma conexão com o banco pede várias voltas, e as conexões começaram a vencer o prazo.

## A porta

```ts loja/src/infra/http.ts
import { createServer, type IncomingMessage } from 'node:http';
import { hostname } from 'node:os';
import { Recusa } from '../dominio/sacola.ts';
import type { Loja } from '../aplicacao/loja.ts';
import { Ocupado, vagas } from './vagas.ts';

const CODIGO = { 'pedido-invalido': 400, 'nao-existe': 404, esgotado: 409 };

async function corpo(pedido: IncomingMessage) {
  let texto = '';
  for await (const parte of pedido) if ((texto += parte).length > 10_000) throw new Recusa('pedido-invalido');
  try { return JSON.parse(texto); } catch { throw new Recusa('pedido-invalido'); }
}

export function servidor(loja: Loja, saindo: () => boolean) {
  const naVez = vagas(10);

  async function rota(pedido: IncomingMessage): Promise<[number, unknown]> {
    const { pathname, searchParams } = new URL(pedido.url!, 'http://loja');
    if (pathname === '/vivo') return [200, 'vivo'];
    if (pathname === '/pronto') return loja.aberta ? [200, 'pronto'] : [503, 'ainda não'];
    if (pathname === '/brinquedos') return [200, loja.vitrine()];
    if (pathname === '/sacola') {
      const itens = searchParams.getAll('item').map((i) => { const [id, quantidade] = i.split('x'); return { id, quantidade }; });
      return [200, await naVez(() => loja.calcular(itens))];
    }
    if (pedido.method === 'PUT' && pathname.startsWith('/compras/')) {
      const compra = await loja.comprar(pathname.slice(9), await corpo(pedido));
      return [compra.situacao === 'nova' ? 201 : 200, compra];
    }
    return [404, { erro: 'rota-desconhecida' }];
  }

  return createServer(async (pedido, resposta) => {
    let codigo: number, dados: unknown;
    try {
      [codigo, dados] = await rota(pedido);
    } catch (erro) {
      if (erro instanceof Recusa) [codigo, dados] = [CODIGO[erro.motivo], { erro: erro.motivo }];
      else {
        if (!(erro instanceof Ocupado)) console.log(JSON.stringify({ nivel: 'erro', rota: pedido.url, erro: String(erro) }));
        [codigo, dados] = [503, { erro: 'tente-de-novo' }];
        resposta.setHeader('retry-after', '1');
      }
    }
    if (saindo()) resposta.setHeader('connection', 'close');
    resposta.setHeader('x-versao', process.env.VERSAO ?? 'dev');
    resposta.setHeader('x-pod', hostname());
    resposta.writeHead(codigo, { 'content-type': 'application/json' }).end(JSON.stringify(dados));
  });
}
```

Olhe três detalhes:

- **`/pronto` não consulta o banco.** Se consultasse, uma falha do banco reprovaria **todas** as cópias juntas, e a loja inteira sairia do ar por causa de um vizinho.
- **`PUT /compras/<chave>`.** O cliente sorteia a chave antes de comprar. PUT quer dizer “pode repetir que dá no mesmo”, e o porteiro do cluster confia nisso para tentar de novo sozinho.
- **`connection: close` na saída.** Quem está indo embora avisa: “a próxima, peça a outro”.

## Ligar e desligar

```ts loja/src/loja.ts
import { setTimeout as esperar } from 'node:timers/promises';
import { Loja } from './aplicacao/loja.ts';
import { abrir, estoqueNoPostgres } from './infra/postgres.ts';
import { servidor } from './infra/http.ts';

const banco = abrir(Number(process.env.CONEXOES ?? 5));
banco.on('error', () => {}); // conexão parada que caiu: o próximo pedido abre outra
const loja = new Loja(estoqueNoPostgres(banco));
let saindo = false;

const http = servidor(loja, () => saindo);
http.keepAliveTimeout = 95_000; // maior que os 90 s do proxy: quem desliga a linha é ele
http.listen(3000);

process.on('SIGTERM', () => { saindo = true; http.close(async () => { await banco.end(); process.exit(0); }); });

while (!saindo) {
  try { await loja.atualizarCatalogo(); } catch (erro) { console.log(JSON.stringify({ nivel: 'aviso', catalogo: String(erro) })); }
  await esperar(1000, undefined, { ref: false });
}
```

Ao receber `SIGTERM`, ela termina o que começou, fecha o banco e sai com código 0. O `keepAliveTimeout` maior que o do porteiro evita um erro raro e irritante: a loja desligar a linha no exato instante em que chega um pedido por ela.

## A imagem

```dockerfile loja/Dockerfile
FROM node:24-alpine AS pacotes
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

FROM pacotes AS testes
COPY src src
COPY testes testes
RUN npm test && touch /passou

FROM node:24-alpine
ARG VERSAO=dev
ENV VERSAO=$VERSAO NODE_OPTIONS=--max-old-space-size=64
WORKDIR /app
COPY --from=testes /passou /passou
COPY --from=pacotes /app ./
COPY src src
USER 1000
CMD ["node", "src/loja.ts"]
```

```json loja/package.json
{
  "name": "piao",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test testes/*.test.ts" },
  "dependencies": { "pg": "8.23.1" }
}
```

Rode `npm install --package-lock-only` em `loja/` uma vez, para criar a lista exata de pacotes. Os testes rodam **dentro** da construção: se um falhar, não há imagem.

> [!nao] Pôr o banco na checagem de prontidão
>
> Parece cuidado e é uma armadilha. O banco pisca por dois segundos, as dez cópias ficam “não prontas” no mesmo instante, e o cliente vê a loja fechada, mesmo querendo só olhar a vitrine. Prontidão fala **deste** programa, e não dos vizinhos.

> [!atencao] Recusar também tem custo
>
> Quem recebe um “volte já” pode não voltar. Por isso a recusa é a última defesa, para os segundos em que o reforço ainda não chegou. Se ela aparece todo dia, faltam cópias.
