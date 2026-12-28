> [!definicao]
>
> **CQRS** é separar o caminho de quem **muda** do caminho de quem **lê**. Quem muda passa pelas regras. Quem lê encontra a resposta já montada, do jeito que a tela precisa.

> [!analogia] O boletim da escola
>
> A professora tem um diário cheio: provas, faltas, trabalhos, observações. Os pais não recebem o diário. Recebem o **boletim**, uma folha pronta com o que interessa. Ela atualiza o boletim quando lança a nota, e não quando um pai pergunta.

```animacao
boletim-da-escola-nestjs
```

## As portas

```ts src/pedidos/aplicacao/portas.ts
import type { Pedido, Situacao } from '../dominio/pedido.js';

/** O que o cliente vê na tela: pronto para ler, sem juntar tabelas. */
export type Tela = {
  id: string;
  situacao: Situacao;
  restaurante: string;
  centavos: number;
  entregador?: string;
  historia: { situacao: Situacao; hora: number }[];
};

export abstract class Pedidos {
  /** Devolve false se este número de pedido já existia. */
  abstract criar(pedido: Pedido): boolean;
  abstract buscar(id: string): Pedido | undefined;
  abstract mudarSituacao(id: string, situacao: Situacao): void;
}

export abstract class Telas {
  abstract gravar(cliente: string, tela: Tela): void;
  abstract ler(id: string): Tela | undefined;
  abstract doCliente(cliente: string): Tela[];
}
```

São **duas** portas para o mesmo assunto. `Pedidos` serve à regra: buscar um, mudar a situação. `Telas` serve aos olhos: a história inteira, com o nome de quem entrega.

As portas são classes abstratas, e não interfaces, por um motivo prático. A interface some quando o TypeScript vira JavaScript, e o Nest precisa de algo que exista para saber o que injetar.

## Os comandos

```ts src/pedidos/aplicacao/fazer-pedido.ts
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Banco } from '../../comum/banco.js';
import { COMECO, type Pedido } from '../dominio/pedido.js';
import { Conducao } from './conducao.js';
import { Pedidos } from './portas.js';

export class FazerPedido extends Command<{ id: string }> {
  constructor(readonly pedido: Omit<Pedido, 'situacao'>) {
    super();
  }
}

export class CancelarPedido extends Command<void> {
  constructor(readonly id: string) {
    super();
  }
}

@CommandHandler(FazerPedido)
export class FazerPedidoHandler implements ICommandHandler<FazerPedido> {
  constructor(private readonly banco: Banco, private readonly pedidos: Pedidos, private readonly conducao: Conducao) {}

  /** Responde em uma transação. Pagamento, cozinha e entregador vêm depois, pelo correio. */
  execute({ pedido }: FazerPedido) {
    return this.banco.transacao(() => {
      const novo: Pedido = { ...pedido, situacao: COMECO.vai };
      // O número nasce no aplicativo do cliente. Tocar duas vezes em "pedir" envia o mesmo número.
      if (this.pedidos.criar(novo)) this.conducao.andar(novo, COMECO);
      return { id: pedido.id };
    });
  }
}

@CommandHandler(CancelarPedido)
export class CancelarPedidoHandler implements ICommandHandler<CancelarPedido> {
  constructor(private readonly banco: Banco, private readonly pedidos: Pedidos, private readonly conducao: Conducao) {}

  execute({ id }: CancelarPedido) {
    return this.banco.transacao(() => {
      if (!this.pedidos.buscar(id)) throw new NotFoundException('Pedido não encontrado');
      if (!this.conducao.reagir(id, 'cliente-desistiu')) throw new ConflictException('Este pedido não pode mais ser cancelado');
    });
  }
}
```

`FazerPedido` não cobra, não chama a cozinha e não procura entregador. Ele grava o pedido e a primeira carta, e responde. O cliente vê “recebemos” em milissegundos.

## O número que nasce no celular

A rota é `PUT /pedidos/:id`, e quem sorteia o `id` é o aplicativo do cliente. Se a internet cair e ele tocar de novo em “pedir”, vai o **mesmo** número. `criar` responde `false`, e nada se repete.

É a [idempotência](/conceitos/idempotencia-end-to-end) mais barata que existe: nenhuma tabela extra, só uma chave primária.

## As consultas

```ts src/pedidos/aplicacao/consultas.ts
import { type IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { type Tela, Telas } from './portas.js';

export class AcompanharPedido extends Query<Tela | undefined> {
  constructor(readonly id: string) {
    super();
  }
}

export class PedidosDoCliente extends Query<Tela[]> {
  constructor(readonly cliente: string) {
    super();
  }
}

@QueryHandler(AcompanharPedido)
export class AcompanharPedidoHandler implements IQueryHandler<AcompanharPedido> {
  constructor(private readonly telas: Telas) {}
  execute = async ({ id }: AcompanharPedido) => this.telas.ler(id);
}

@QueryHandler(PedidosDoCliente)
export class PedidosDoClienteHandler implements IQueryHandler<PedidosDoCliente> {
  constructor(private readonly telas: Telas) {}
  execute = async ({ cliente }: PedidosDoCliente) => this.telas.doCliente(cliente);
}
```

Uma consulta por pergunta. Nenhuma passa pelas regras, porque não há o que decidir.

## O banco, atrás das portas

```ts src/pedidos/infra/pedidos-sqlite.ts
import { Injectable } from '@nestjs/common';
import { Banco } from '../../comum/banco.js';
import { Pedidos, type Tela, Telas } from '../aplicacao/portas.js';
import type { Pedido, Situacao } from '../dominio/pedido.js';

@Injectable()
export class PedidosSqlite extends Pedidos {
  private readonly sql;

  constructor({ conexao }: Banco) {
    super();
    conexao.exec(`CREATE TABLE IF NOT EXISTS pedidos_pedidos (
      id TEXT PRIMARY KEY, cliente TEXT NOT NULL, restaurante TEXT NOT NULL,
      x INTEGER NOT NULL, y INTEGER NOT NULL, centavos INTEGER NOT NULL CHECK (centavos > 0), situacao TEXT NOT NULL
    ) STRICT, WITHOUT ROWID`);
    this.sql = {
      criar: conexao.prepare('INSERT INTO pedidos_pedidos VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING'),
      buscar: conexao.prepare('SELECT * FROM pedidos_pedidos WHERE id = ?'),
      mudar: conexao.prepare('UPDATE pedidos_pedidos SET situacao = ? WHERE id = ?'),
    };
  }

  criar({ id, cliente, restaurante, destino, centavos, situacao }: Pedido) {
    return this.sql.criar.run(id, cliente, restaurante, destino.x, destino.y, centavos, situacao).changes === 1;
  }

  buscar(id: string) {
    const linha = this.sql.buscar.get(id) as (Pedido & { x: number; y: number }) | undefined;
    return linha && { ...linha, destino: { x: linha.x, y: linha.y } };
  }

  mudarSituacao(id: string, situacao: Situacao) {
    this.sql.mudar.run(situacao, id);
  }
}

/** O lado da leitura: uma linha por pedido, com o JSON que a tela mostra. */
@Injectable()
export class TelasSqlite extends Telas {
  private readonly sql;

  constructor({ conexao }: Banco) {
    super();
    conexao.exec(`
      CREATE TABLE IF NOT EXISTS pedidos_telas (id TEXT PRIMARY KEY, cliente TEXT NOT NULL, corpo TEXT NOT NULL) STRICT;
      CREATE INDEX IF NOT EXISTS pedidos_telas_por_cliente ON pedidos_telas (cliente, id DESC);
    `);
    this.sql = {
      gravar: conexao.prepare('INSERT INTO pedidos_telas VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET corpo = excluded.corpo'),
      ler: conexao.prepare('SELECT corpo FROM pedidos_telas WHERE id = ?'),
      doCliente: conexao.prepare('SELECT corpo FROM pedidos_telas WHERE cliente = ? ORDER BY id DESC LIMIT 20'),
    };
  }

  gravar(cliente: string, tela: Tela) {
    this.sql.gravar.run(tela.id, cliente, JSON.stringify(tela));
  }

  ler(id: string): Tela | undefined {
    const linha = this.sql.ler.get(id);
    return linha && JSON.parse(String(linha.corpo));
  }

  doCliente(cliente: string): Tela[] {
    return this.sql.doCliente.all(cliente).map((l) => JSON.parse(String(l.corpo)));
  }
}
```

A tela é um JSON guardado inteiro. `doCliente` lê até vinte linhas vizinhas no índice e devolve. Não há `JOIN` nem pergunta a outros módulos.

Repetir dado é o preço, e aqui ele é seguro: `Conducao` grava o pedido e a tela **na mesma transação**. As duas versões nunca discordam.

## A porta da rua

```ts src/pedidos/pedidos.controller.ts
import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { z } from 'zod';
import { AcompanharPedido, PedidosDoCliente } from './aplicacao/consultas.js';
import { CancelarPedido, FazerPedido } from './aplicacao/fazer-pedido.js';

const Numero = z.uuid();
const NovoPedido = z.strictObject({
  cliente: z.string().min(1).max(60),
  restaurante: z.string().min(1).max(60),
  destino: z.object({ x: z.int(), y: z.int() }),
  centavos: z.int().min(100).max(500_000),
});

@Controller()
export class PedidosController {
  constructor(private readonly comandos: CommandBus, private readonly consultas: QueryBus) {}

  @Put('pedidos/:id')
  @HttpCode(202)
  fazer(@Param('id', { schema: Numero }) id: string, @Body({ schema: NovoPedido }) corpo: z.infer<typeof NovoPedido>) {
    return this.comandos.execute(new FazerPedido({ id, ...corpo }));
  }

  @Delete('pedidos/:id')
  @HttpCode(202)
  cancelar(@Param('id', { schema: Numero }) id: string) {
    return this.comandos.execute(new CancelarPedido(id));
  }

  @Get('pedidos/:id')
  async acompanhar(@Param('id', { schema: Numero }) id: string) {
    const tela = await this.consultas.execute(new AcompanharPedido(id));
    if (!tela) throw new NotFoundException('Pedido não encontrado');
    return tela;
  }

  @Get('clientes/:cliente/pedidos')
  doCliente(@Param('cliente') cliente: string) {
    return this.consultas.execute(new PedidosDoCliente(cliente));
  }
}
```

Desde o Nest 12, `@Body` e `@Param` aceitam um `schema`. O `StandardSchemaValidationPipe`, ligado no `AppModule`, confere o dado antes de chamar o método. Um pedido torto recebe a lista do que consertar:

```json
{"message":["restaurante: Invalid input: expected string, received undefined","destino: Invalid input: expected object, received undefined","centavos: Invalid input: expected number, received string"],"error":"Bad Request","statusCode":400}
```

```ts src/pedidos/pedidos.module.ts
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Conducao } from './aplicacao/conducao.js';
import { AcompanharPedidoHandler, PedidosDoClienteHandler } from './aplicacao/consultas.js';
import { CancelarPedidoHandler, FazerPedidoHandler } from './aplicacao/fazer-pedido.js';
import { Pedidos, Telas } from './aplicacao/portas.js';
import { PedidosSqlite, TelasSqlite } from './infra/pedidos-sqlite.js';
import { PedidosController } from './pedidos.controller.js';

// Sem "exports": nada daqui pode ser injetado em outro módulo.
@Module({
  imports: [CqrsModule.forRoot()],
  controllers: [PedidosController],
  providers: [
    Conducao,
    FazerPedidoHandler,
    CancelarPedidoHandler,
    AcompanharPedidoHandler,
    PedidosDoClienteHandler,
    { provide: Pedidos, useClass: PedidosSqlite },
    { provide: Telas, useClass: TelasSqlite },
  ],
})
export class PedidosModule {}
```

As duas últimas linhas de `providers` ligam porta e adaptador. É ali que `Pedidos` vira SQLite.

> [!nao] Um banco para escrever e outro para ler
>
> É o degrau mais alto do CQRS, e quase ninguém precisa dele. A tela fica atrasada em relação ao pedido, e você ganha um problema novo. Duas tabelas no mesmo banco resolvem até muito longe.

> [!atencao] Falta saber quem é você
>
> Qualquer um pode ler `/clientes/ana/pedidos`. Deixamos assim para o projeto caber na leitura. Antes de publicar, tire o cliente do [login](/conceitos/autenticacao-no-nestjs), e nunca do endereço.
