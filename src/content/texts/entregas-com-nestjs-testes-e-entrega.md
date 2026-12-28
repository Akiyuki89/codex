> [!definicao]
>
> Uma **invariante** é uma verdade que vale sempre, aconteça o que acontecer. “Pedido cancelado não tem dinheiro cobrado” é uma. Os testes daqui bagunçam o sistema ao acaso e depois conferem as invariantes.

> [!analogia] A contagem do circo
>
> A trupe viaja, monta a lona, faz três sessões, pega chuva. Ninguém consegue prever a ordem de tudo. Mas, na hora de ir embora, alguém **conta**: doze artistas, quatro cachorros, uma lona. Se a conta fecha, o dia pode ter sido uma confusão, e ninguém ficou para trás.

```animacao
contagem-do-circo-nestjs
```

## O apoio

Uma maquininha com defeitos sob medida e o sistema inteiro, ligado numa porta livre:

```ts testes/apoio.ts
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { TestContext } from 'node:test';
import { setTimeout as esperar } from 'node:timers/promises';
import { AppModule } from '../src/app.module.js';
import { Banco } from '../src/comum/banco.js';
import type { Tela } from '../src/pedidos/aplicacao/portas.js';

type Defeitos = { demora?: () => number; falhar?: () => boolean; recusar?: (centavos: number) => boolean };

/** Imita a empresa do cartão: demora, cai depois de cobrar e recusa. */
export async function maquininhaFalsa({ demora = () => 1, falhar = () => false, recusar = () => false }: Defeitos = {}, porta = 0) {
  const pagos = new Map<string, 'cobrado' | 'recusado' | 'estornado'>();
  let cobrancas = 0;
  const servidor = createServer(async (req, res) => {
    const pedido = String(req.headers['idempotency-key']);
    let corpo = '';
    for await (const pedaco of req) corpo += pedaco;
    await esperar(demora());
    if (req.url === '/estornar') pagos.set(pedido, 'estornado');
    else if (!pagos.has(pedido)) {
      cobrancas++;
      pagos.set(pedido, recusar(JSON.parse(corpo).centavos) ? 'recusado' : 'cobrado');
    }
    res.writeHead(falhar() ? 503 : pagos.get(pedido) === 'recusado' ? 402 : 200).end();
  }).listen(porta, '127.0.0.1');
  await once(servidor, 'listening');
  return {
    pagos,
    cobrancas: () => cobrancas,
    url: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`,
    fechar: () => (servidor.closeAllConnections(), servidor.close()),
  };
}

export async function abrir(t: TestContext, maquininha: string, banco = ':memory:') {
  const app: INestApplication = await NestFactory.create(AppModule.com({ banco, maquininha }), { logger: ['error'] });
  await app.listen(0, '127.0.0.1');
  let aberto = true;
  const fechar = async () => {
    if (aberto) await app.close();
    aberto = false;
  };
  t.after(fechar);
  const base = await app.getUrl();
  const { conexao } = app.get(Banco);
  return {
    fechar,
    sql: (texto: string) => conexao.prepare(texto).all() as Record<string, any>[],
    preparar(capacidade: number, entregadores: number) {
      conexao.prepare('INSERT INTO cozinha_restaurantes VALUES (?, ?)').run('cantina', capacidade);
      for (let i = 0; i < entregadores; i++) conexao.prepare('INSERT INTO entregadores_pessoas VALUES (?, ?, ?, NULL)').run(`e${i}`, i, i);
    },
    async pedir(id: string = randomUUID(), centavos = 5_000) {
      const corpo = { cliente: 'ana', restaurante: 'cantina', destino: { x: 3, y: 4 }, centavos };
      const res = await fetch(`${base}/pedidos/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
      if (res.status !== 202) throw new Error(`Veio ${res.status}: ${await res.text()}`);
      return id;
    },
    cancelar: async (id: string) => (await fetch(`${base}/pedidos/${id}`, { method: 'DELETE' })).status,
    entregar: async (id: string) => (await fetch(`${base}/entregas/${id}/concluida`, { method: 'POST' })).status,
    ver: async (id: string) => (await (await fetch(`${base}/pedidos/${id}`)).json()) as Tela,
    /** Espera o correio esvaziar. */
    async sossegar(limite = 15_000) {
      const fim = Date.now() + limite;
      while (conexao.prepare('SELECT 1 FROM correio_mensagens LIMIT 1').get()) {
        if (Date.now() > fim) throw new Error('O correio não esvaziou');
        await esperar(10);
      }
    },
  };
}
```

O `AppModule.com(...)` recebe o banco e o endereço da maquininha. Nos testes, o banco é `:memory:`. Nenhuma linha de `src` sabe que está sendo testada.

## O sistema inteiro

```ts testes/entregas.test.ts
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as esperar } from 'node:timers/promises';
import { abrir, maquininhaFalsa } from './apoio.js';

test('do pedido à entrega, e tocar duas vezes em pedir dá no mesmo', async (t) => {
  const maquininha = await maquininhaFalsa();
  t.after(maquininha.fechar);
  const app = await abrir(t, maquininha.url);
  app.preparar(1, 3);

  const id = randomUUID();
  await Promise.all([app.pedir(id), app.pedir(id), app.pedir(id)]);
  await app.sossegar();
  const tela = await app.ver(id);
  assert.deepEqual([tela.situacao, tela.entregador, maquininha.cobrancas()], ['a-caminho', 'e2', 1]);
  assert.equal(await app.cancelar(id), 409);

  assert.equal(await app.entregar(id), 204);
  await app.sossegar();
  assert.deepEqual((await app.ver(id)).historia.map((h) => h.situacao), [
    'pagando', 'na-cozinha', 'chamando-entregador', 'a-caminho', 'entregue',
  ]);
});

test('sem entregador, a cozinha é liberada e o dinheiro volta', async (t) => {
  const maquininha = await maquininhaFalsa();
  t.after(maquininha.fechar);
  const app = await abrir(t, maquininha.url);
  app.preparar(5, 0);
  const id = await app.pedir();
  await app.sossegar();
  assert.equal((await app.ver(id)).situacao, 'cancelado');
  assert.equal(maquininha.pagos.get(id), 'estornado');
  assert.equal(app.sql('SELECT * FROM cozinha_preparos').length, 0);
});

test('desligar no meio não perde pedido', async (t) => {
  const pasta = mkdtempSync('teste-');
  const banco = join(pasta, 'e.db');
  const antes = await abrir(t, 'http://127.0.0.1:1', banco); // maquininha fora do ar
  antes.preparar(50, 20);
  const ids = await Promise.all(Array.from({ length: 20 }, () => antes.pedir()));
  await antes.fechar();

  const maquininha = await maquininhaFalsa();
  t.after(maquininha.fechar);
  const depois = await abrir(t, maquininha.url, banco);
  await depois.sossegar();
  const telas = await Promise.all(ids.map(depois.ver));
  assert.ok(telas.every((tela) => tela.situacao === 'a-caminho'));
  assert.equal(maquininha.cobrancas(), 20);
  await depois.fechar();
  rmSync(pasta, { recursive: true });
});

test('tempestade: 400 pedidos, tudo falhando um pouco, e as contas fecham', async (t) => {
  const maquininha = await maquininhaFalsa({
    demora: () => Math.random() * 20,
    falhar: () => Math.random() < 0.2,
    recusar: (centavos) => centavos % 10 === 0,
  });
  t.after(maquininha.fechar);
  const app = await abrir(t, maquininha.url);
  app.preparar(60, 40);

  const ids = await Promise.all(
    Array.from({ length: 400 }, async (_, i) => {
      await esperar(Math.random() * 500);
      const id = await app.pedir(undefined, 1_000 + i);
      if (i % 3 === 0) await esperar(Math.random() * 60).then(() => app.cancelar(id));
      return id;
    }),
  );
  await app.sossegar();

  const telas = await Promise.all(ids.map(app.ver));
  const aCaminho = telas.filter((tela) => tela.situacao === 'a-caminho');
  assert.ok(telas.every((tela) => ['a-caminho', 'cancelado'].includes(tela.situacao)));
  for (const { id, situacao } of telas) assert.equal(maquininha.pagos.get(id) === 'cobrado', situacao === 'a-caminho', id);
  assert.equal(app.sql('SELECT * FROM cozinha_preparos').length, 0);
  const ocupados = app.sql('SELECT pedido FROM entregadores_pessoas WHERE pedido IS NOT NULL').map((l) => l.pedido);
  assert.deepEqual(ocupados.sort(), aCaminho.map((tela) => tela.id).sort());
  assert.ok(aCaminho.length > 0 && aCaminho.length <= 40);
});
```

O último é a tempestade. Quatrocentos pedidos chegam em meio segundo. A maquininha demora um tempo sorteado, cai em 20% das vezes e recusa um em cada dez. A cozinha tem 60 bocas, só há 40 entregadores, e um terço dos clientes tenta cancelar em momentos aleatórios.

Não dá para saber quais vão se salvar. Dá para exigir:

| Invariante | O que ela pegaria |
| --- | --- |
| Cobrado se, e só se, está a caminho | Estorno esquecido ou cobrança perdida |
| Nenhuma panela no fogo | Cancelamento que não chegou à cozinha |
| Ocupados = pedidos a caminho | Entregador preso a um pedido que morreu |

```bash
npm test
```

```text
✔ do pedido à entrega, e tocar duas vezes em pedir dá no mesmo
✔ sem entregador, a cozinha é liberada e o dinheiro volta
✔ desligar no meio não perde pedido
✔ tempestade: 400 pedidos, tudo falhando um pouco, e as contas fecham
✔ um módulo só conhece o contrato do outro
✔ o domínio não importa nada de fora
✔ cada módulo só mexe nas próprias tabelas
✔ em todas as ordens possíveis, ninguém paga por pedido cancelado
```

## Ligar

```ts src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const { PORT = '3000', BANCO = 'entregas.db', MAQUININHA_URL } = process.env;
if (!MAQUININHA_URL) throw new Error('Defina MAQUININHA_URL');

const app = await NestFactory.create(AppModule.com({ banco: BANCO, maquininha: MAQUININHA_URL }));
app.enableShutdownHooks();
await app.listen(PORT);
```

`enableShutdownHooks` faz o Nest avisar as peças quando o servidor recebe `SIGTERM`. O correio para de pegar mensagens e espera as que estão em andamento. Só depois o banco fecha. No fim, o Nest repassa o sinal, e o processo sai com código 143, que é o normal para quem foi encerrado assim.

E este é o bairro de exemplo dos artigos anteriores:

```ts ferramentas/exemplo.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module.js';
import { Banco } from '../src/comum/banco.js';
import { maquininhaFalsa } from '../testes/apoio.js';

// Um bairro pequeno para brincar: uma cantina, duas entregadoras e uma maquininha que falha às vezes.
const maquininha = await maquininhaFalsa({ demora: () => 300, falhar: () => Math.random() < 0.3 });
const app = await NestFactory.create(AppModule.com({ banco: ':memory:', maquininha: maquininha.url }));
app.get(Banco).conexao.exec(`
  INSERT INTO cozinha_restaurantes VALUES ('cantina', 2);
  INSERT INTO entregadores_pessoas VALUES ('Bia', 2, 3, NULL), ('Rosa', 9, 9, NULL);
`);
await app.listen(process.env.PORT ?? 3000, '127.0.0.1');
```

## O contêiner

```dockerfile Dockerfile
FROM node:26-alpine AS construir
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production BANCO=/dados/entregas.db
WORKDIR /app
COPY --from=construir /app/package.json ./
COPY --from=construir /app/node_modules ./node_modules
COPY --from=construir /app/dist/src ./dist/src
RUN mkdir /dados && chown node /dados
USER node
VOLUME /dados
EXPOSE 3000
CMD ["node", "dist/src/main.js"]
```

```bash
docker build -t entregas .
docker run -p 3000:3000 -v entregas:/dados -e MAQUININHA_URL=https://cartao.exemplo entregas
```

São duas etapas. A primeira tem o TypeScript e compila. A segunda leva só o resultado. Não executamos esta parte no nosso laboratório. Se o seu projeto tiver um `.dockerignore`, inclua `node_modules` e `dist`.

## Antes de abrir para o bairro

- [ ] Login do cliente, do restaurante e do entregador, cada um vendo só o que é seu
- [ ] Alerta para mensagem parada: `SELECT * FROM correio_mensagens WHERE quando IS NULL`
- [ ] Alerta para a idade da mensagem mais velha, que mostra o correio atrasado
- [ ] Cópia do banco testada, incluindo a **volta**
- [ ] HTTPS e limite de pedidos por pessoa na frente
- [ ] Prazo de cada rodada de entregadores ajustado para a vida real
- [ ] Conferência diária entre as cobranças e o extrato da maquininha

## Para ir além

1. Faça a cozinha **avisar que terminou** e só chame o entregador perto da hora. O roteiro ganha uma situação, e o teste das ordens possíveis dirá se você esqueceu alguma volta.
2. Crie um módulo de **pontos** que ouve `PedidoSaiu`. Se precisar mexer em outro módulo, algo vazou.
3. Tire `pagamentos` do monólito, num serviço próprio com uma fila no meio. O contrato deve continuar igual.

> [!atencao] O que ficou de fora
>
> Cardápio, preço, gorjeta, mapa e avisos no celular. O cadastro de restaurantes e entregadores é feito direto no banco. E a tempestade sorteia: se um dia ela falhar, guarde o log antes de rodar de novo.
