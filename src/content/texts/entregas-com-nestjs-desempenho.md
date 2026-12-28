> [!definicao]
>
> Aqui medimos **duas** coisas que costumam ser confundidas. A **resposta** é quanto o cliente espera na tela. A **conclusão** é quanto o pedido leva até a entregadora sair. Trabalho em segundo plano mexe muito na primeira e pouco na segunda.

> [!analogia] A barraca de pastel
>
> Numa barraca, você pede, paga e **fica no caixa** até o pastel fritar. A fila não anda. Na outra, você recebe uma **senha** e espera ao lado. O seu pastel leva os mesmos três minutos. Mas a fila voa, e o óleo frita dez de uma vez.

```animacao
barraca-de-pastel-nestjs
```

## A versão ingênua

A rota faz tudo, com as mesmas tabelas:

```ts carga/ingenua.ts
import { Body, Controller, Get, Module, Param, Put, ServiceUnavailableException } from '@nestjs/common';
import { Banco } from '../src/comum/banco.js';
import { Maquininha, MaquininhaHttp } from '../src/pagamentos/maquininha.js';

type Corpo = { cliente: string; restaurante: string; destino: { x: number; y: number }; centavos: number };

/** O jeito que quase todo mundo escreve primeiro: a rota faz tudo, e o cliente espera. */
@Controller('ingenua')
export class IngenuaController {
  constructor(private readonly banco: Banco, private readonly maquininha: Maquininha) {}

  private rodar = (sql: string, ...valores: (string | number)[]) => this.banco.conexao.prepare(sql).all(...valores) as Record<string, any>[];

  @Put('pedidos/:id')
  async fazer(@Param('id') id: string, @Body() { cliente, restaurante, destino, centavos }: Corpo) {
    this.rodar(`INSERT INTO pedidos_pedidos VALUES (?, ?, ?, ?, ?, ?, 'pagando')`, id, cliente, restaurante, destino.x, destino.y, centavos);
    const situacao = await this.maquininha.cobrar(id, centavos).catch(() => {
      throw new ServiceUnavailableException('O pagamento falhou'); // cobrou ou não cobrou? ninguém sabe
    });
    this.rodar('INSERT INTO pagamentos_cobrancas VALUES (?, ?)', id, situacao);
    this.rodar('INSERT INTO cozinha_preparos VALUES (?, ?)', id, restaurante);
    const [entregador] = this.rodar(
      `UPDATE entregadores_pessoas SET pedido = ? WHERE nome = (
        SELECT nome FROM entregadores_pessoas WHERE pedido IS NULL ORDER BY abs(x - ?) + abs(y - ?), nome LIMIT 1) RETURNING nome`,
      id, destino.x, destino.y,
    );
    this.rodar(`UPDATE pedidos_pedidos SET situacao = 'a-caminho' WHERE id = ?`, id);
    return { id, entregador: entregador?.nome };
  }

  /** Pergunta a cada módulo sobre cada pedido. */
  @Get('clientes/:cliente/pedidos')
  doCliente(@Param('cliente') cliente: string) {
    return this.rodar('SELECT * FROM pedidos_pedidos WHERE cliente = ? ORDER BY id DESC LIMIT 20', cliente).map((p) => ({
      ...p,
      pagamento: this.rodar('SELECT situacao FROM pagamentos_cobrancas WHERE pedido = ?', p.id)[0],
      cozinha: this.rodar('SELECT restaurante FROM cozinha_preparos WHERE pedido = ?', p.id)[0],
      entregador: this.rodar('SELECT nome FROM entregadores_pessoas WHERE pedido = ?', p.id)[0],
    }));
  }
}

@Module({ controllers: [IngenuaController], providers: [{ provide: Maquininha, useClass: MaquininhaHttp }] })
export class IngenuaModule {}
```

Ela é curta, e dá para entender por que tanta gente começa assim. Num bairro tranquilo, funciona.

## O servidor e as provas

As duas versões moram no mesmo processo, em endereços diferentes, e são medidas uma por vez:

```ts carga/servidor.ts
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module.js';
import { Banco } from '../src/comum/banco.js';
import { IngenuaModule } from './ingenua.js';

const [, , banco, maquininha] = process.argv;

@Module({ imports: [AppModule.com({ banco, maquininha }), IngenuaModule] })
class CargaModule {}

const app = await NestFactory.create(CargaModule, { logger: ['error'] });
const { conexao } = app.get(Banco);
conexao.exec(`
  CREATE INDEX pedidos_por_cliente ON pedidos_pedidos (cliente, id DESC);
  INSERT INTO cozinha_restaurantes VALUES ('cantina', 1000000);
  WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5000)
  INSERT INTO entregadores_pessoas SELECT 'e' || i, i % 100, i / 100, NULL FROM n;
`);
// "recomecar" devolve os entregadores para a fila; "faltam" conta o que ainda está no correio.
process.on('message', (pergunta) => {
  if (pergunta === 'recomecar') conexao.exec('UPDATE entregadores_pessoas SET pedido = NULL');
  process.send!(conexao.prepare('SELECT count(*) AS n FROM correio_mensagens').get()!.n);
});
await app.listen(0, '127.0.0.1');
process.send!(await app.getUrl());
```

```ts carga/carga.ts
import { fork } from 'node:child_process';
import { randomUUIDv7 } from 'node:crypto';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { Agent, request } from 'node:http';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as esperar } from 'node:timers/promises';
import { maquininhaFalsa } from '../testes/apoio.js';

const PESSOAS = 100;
const PEDIDOS = 3_000;
let falhas = 0; // de cada cem conversas com a maquininha, quantas caem
const maquininha = await maquininhaFalsa({ demora: () => 80, falhar: () => Math.random() * 100 < falhas });
const pasta = mkdtempSync('carga-');
const filho = fork(join(import.meta.dirname, 'servidor.js'), [join(pasta, 'c.db'), maquininha.url]);
filho.once('exit', (codigo) => codigo && process.exit(codigo));
const [base] = await once(filho, 'message');
const perguntar = async (texto: string) => (filho.send(texto), (await once(filho, 'message'))[0] as number);
const agent = new Agent({ keepAlive: true, maxSockets: PESSOAS });

const chamar = (method: string, caminho: string, corpo?: object) =>
  new Promise<number>((ok, falhou) => {
    const req = request(base + caminho, { agent, method, headers: { 'content-type': 'application/json' } }, (res) => res.resume().on('end', () => ok(res.statusCode!)));
    req.on('error', falhou).end(corpo && JSON.stringify(corpo));
  });

async function martelar(total: number, fazer: (n: number) => Promise<number>) {
  const tempos: number[] = [];
  let [n, erros] = [0, 0];
  const inicio = performance.now();
  await Promise.all(Array.from({ length: PESSOAS }, async () => {
    while (n < total) {
      const antes = performance.now();
      if ((await fazer(n++)) >= 300) erros++;
      tempos.push(performance.now() - antes);
    }
  }));
  tempos.sort((a, b) => a - b);
  return { inicio, erros, porSegundo: total / ((performance.now() - inicio) / 1_000), p50: tempos[total >> 1], p99: tempos[Math.floor(total * 0.99)] };
}

const tabela: Record<string, object> = {};
for (const [versao, prefixo] of [['ingênua', '/ingenua'], ['correio', '']]) {
  const pedir = (n: number) =>
    chamar('PUT', `${prefixo}/pedidos/${randomUUIDv7()}`, { cliente: `${versao}${n % 100}`, restaurante: 'cantina', destino: { x: n % 100, y: n % 50 }, centavos: 5_000 });

  await martelar(300, pedir); // aquecimento
  while (await perguntar('faltam')) await esperar(20);
  await perguntar('recomecar');
  const pedidos = await martelar(PEDIDOS, pedir);
  while (await perguntar('faltam')) await esperar(20);
  const completos = PEDIDOS / ((performance.now() - pedidos.inicio) / 1_000);

  falhas = 5;
  const ruins = await martelar(500, pedir);
  falhas = 0;
  while (await perguntar('faltam')) await esperar(20);
  const leituras = await martelar(5_000, (n) => chamar('GET', `${prefixo}/clientes/${encodeURIComponent(versao)}${n % 100}/pedidos`));

  // Um pedido de cada vez, da batida na porta até o entregador sair.
  await perguntar('recomecar');
  const antes = performance.now();
  for (let i = 0; i < 20; i++) {
    await pedir(i);
    while (await perguntar('faltam')) await esperar(1);
  }
  const sozinho = (performance.now() - antes) / 20;

  tabela[versao] = {
    'resposta p50 ms': +pedidos.p50.toFixed(1),
    'resposta p99 ms': +pedidos.p99.toFixed(1),
    'aceitos/s': Math.round(pedidos.porSegundo),
    'a caminho/s': Math.round(completos),
    'um só, completo ms': +sozinho.toFixed(1),
    'erros em 500': ruins.erros,
    'telas/s': Math.round(leituras.porSegundo),
  };
}
console.table(tabela);
agent.destroy();
filho.kill('SIGKILL');
maquininha.fechar();
rmSync(pasta, { recursive: true });
```

```bash
npm run carga
```

## O resultado

Uma de três rodadas, com Node.js 26.13 e Nest 12.7, num computador com 16 processadores lógicos que fazia outras tarefas. A maquininha de mentira leva 80 ms, e há cem pessoas pedindo:

```text
┌─────────┬─────────────────┬─────────────────┬───────────┬─────────────┬────────────────────┬──────────────┬─────────┐
│ (index) │ resposta p50 ms │ resposta p99 ms │ aceitos/s │ a caminho/s │ um só, completo ms │ erros em 500 │ telas/s │
├─────────┼─────────────────┼─────────────────┼───────────┼─────────────┼────────────────────┼──────────────┼─────────┤
│ ingênua │ 271.8           │ 452             │ 352       │ 352         │ 85.9               │ 26           │ 1951    │
│ correio │ 17.9            │ 38.8            │ 5301      │ 1096        │ 87.9               │ 0            │ 6398    │
└─────────┴─────────────────┴─────────────────┴───────────┴─────────────┴────────────────────┴──────────────┴─────────┘
```

Nas outras duas, a proporção se manteve, com uma rodada pior para o correio: 2.654 aceitos e 612 a caminho por segundo.

| Coluna | O que aconteceu |
| --- | --- |
| Resposta | **15 vezes** menor. O cliente não espera a maquininha |
| A caminho por segundo | O **triplo**. O correio mantém até 256 conversas abertas e junta gravações |
| Um só, completo | **Empate**, com 2 ms a mais. O pastel leva o mesmo tempo |
| Telas por segundo | O **triplo**. Uma leitura, no lugar de 61 |

## A coluna que vale o projeto

Fizemos a maquininha cair em 5% das conversas, do pior jeito: ela **cobra** e depois não responde. Em 500 pedidos, a versão ingênua devolveu 26 erros. São 26 pessoas **cobradas e sem pedido**. O banco guarda só um `pagando`, que nunca muda.

No correio, zero. A mensagem ficou na tabela, foi tentada de novo com a mesma chave, e o pedido seguiu.

## O que limita agora

Oitenta milissegundos por conversa e 256 ao mesmo tempo dariam 3.200 pedidos por segundo. Chegamos a 1.100. A diferença está em gravar oito transações por pedido, uma por mensagem, e em procurar a pessoa mais perto entre milhares de livres, uma por uma. Se um dia isso doer, o próximo passo é dividir o bairro em quadrantes e procurar só no quadrante certo.

As telas também contam uma história. São 61 leituras trocadas por uma, e o total por segundo só triplicou. O resto do tempo é HTTP e Nest, que as duas versões pagam igual.

> [!nao] Prometer que ficou mais rápido
>
> “Agora leva 18 ms” é verdade só para a resposta. Se a tela mostrar “pedido confirmado” com a cobrança ainda pendente, você enganou o cliente. A situação `pagando` existe para a tela ser honesta.

> [!atencao] Meça com o terceiro lento
>
> Com uma maquininha que responde em 1 ms, as duas versões ficariam parecidas. O ganho vem de **não esperar**. Descubra quanto demora o serviço de verdade antes de decidir por este desenho.
