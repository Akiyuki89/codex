> [!definicao]
>
> O **correio interno** é uma tabela de mensagens e um laço que as entrega. Um módulo **posta**, e o correio chama o método do módulo que sabe tratar. Se o programa cair, a mensagem continua na tabela.

> [!analogia] O bilhete na lancheira
>
> O pai põe um bilhete para a professora **dentro da lancheira**. Se a lancheira foi para a escola, o bilhete foi junto. Se ficou na mesa, ficaram os dois. Não existe “a lancheira foi, e o bilhete não”. A mensagem e a mudança viajam na mesma transação.

```animacao
bilhete-na-lancheira-nestjs
```

## Por que não o EventBus

O `@nestjs/cqrs` tem um `EventBus`, e ele é ótimo para avisos sem importância. Mas vive na memória. Se o servidor reiniciar entre “cobrou” e “avise a cozinha”, o aviso some, e ninguém percebe.

## O banco

```ts src/comum/banco.ts
import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';

export abstract class Config {
  abstract readonly banco: string;
  abstract readonly maquininha: string;
}

type Pedido = { trabalho: () => unknown; resolve: (valor: any) => void; reject: (erro: unknown) => void };

/** Um banco para todos os módulos. Transações que chegam juntas dividem um COMMIT. */
@Injectable()
export class Banco implements OnApplicationShutdown {
  readonly conexao: DatabaseSync;
  private fila: Pedido[] = [];

  constructor(config: Config) {
    this.conexao = new DatabaseSync(config.banco);
    this.conexao.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;');
  }

  /** Tudo o que o trabalho gravar fica junto, ou nada fica. O trabalho não pode esperar por nada. */
  transacao<T>(trabalho: () => T): Promise<T> {
    return new Promise((resolve, reject) => {
      if (this.fila.push({ trabalho, resolve, reject }) === 1) setImmediate(() => this.gravarLote());
    });
  }

  private gravarLote() {
    const lote = this.fila;
    this.fila = [];
    const respostas: (() => void)[] = [];
    try {
      this.conexao.exec('BEGIN IMMEDIATE');
      for (const { trabalho, resolve, reject } of lote) {
        this.conexao.exec('SAVEPOINT pedido');
        try {
          const valor = trabalho();
          respostas.push(() => resolve(valor));
        } catch (erro) {
          this.conexao.exec('ROLLBACK TO pedido');
          respostas.push(() => reject(erro));
        }
        this.conexao.exec('RELEASE pedido');
      }
      this.conexao.exec('COMMIT');
    } catch (erro) {
      if (this.conexao.isTransaction) this.conexao.exec('ROLLBACK');
      for (const { reject } of lote) reject(erro);
      return;
    }
    for (const responder of respostas) responder();
  }

  onApplicationShutdown() {
    this.conexao.close();
  }
}
```

O `trabalho` é uma função **sem espera**. Isso é proposital: uma transação que aguarda a internet segura todo mundo atrás dela. As transações que chegam juntas dividem um `COMMIT`, e o `SAVEPOINT` deixa cada uma falhar sozinha.

## O correio

```ts src/comum/correio.ts
import { type BeforeApplicationShutdown, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { setTimeout as esperar } from 'node:timers/promises';
import { Banco } from './banco.js';

type Classe = { readonly tipo: string; new (...dados: any[]): object };
type Linha = { id: number; tipo: string; corpo: string; tentativas: number };

/** O que gravar depois de tratar a mensagem. Roda na mesma transação que a tira da caixa. */
export type Gravar = () => void;
type Ouvinte = (mensagem: any, chave: string) => Gravar | Promise<Gravar>;

/** Marca o método que trata um tipo de mensagem. */
export const AoReceber = DiscoveryService.createDecorator<Classe>();

const AO_MESMO_TEMPO = 256;
const TENTATIVAS = 12;

/** O correio interno: os módulos só se falam por aqui, e nenhuma mensagem se perde. */
@Injectable()
export class Correio implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private readonly log = new Logger(Correio.name);
  private readonly ouvintes = new Map<string, Ouvinte[]>();
  private readonly emVoo = new Set<number>();
  private campainha = Promise.withResolvers<void>();
  private ligado = true;
  private turno?: Promise<void>;
  private readonly sql;

  constructor(
    private readonly banco: Banco,
    private readonly descoberta: DiscoveryService,
    private readonly metodos: MetadataScanner,
  ) {
    banco.conexao.exec(`
      CREATE TABLE IF NOT EXISTS correio_mensagens (
        id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT NOT NULL, corpo TEXT NOT NULL,
        tentativas INTEGER NOT NULL DEFAULT 0, quando INTEGER, erro TEXT
      ) STRICT;
      CREATE INDEX IF NOT EXISTS correio_prontas ON correio_mensagens (quando) WHERE quando IS NOT NULL;
    `);
    this.sql = {
      postar: banco.conexao.prepare('INSERT INTO correio_mensagens (tipo, corpo, quando) VALUES (?, ?, ?)'),
      apagar: banco.conexao.prepare('DELETE FROM correio_mensagens WHERE id = ?'),
      adiar: banco.conexao.prepare('UPDATE correio_mensagens SET tentativas = tentativas + 1, quando = ?, erro = ? WHERE id = ?'),
      prontas: banco.conexao.prepare(`
        SELECT id, tipo, corpo, tentativas FROM correio_mensagens
        WHERE quando <= ? AND id NOT IN (SELECT value FROM json_each(?)) ORDER BY quando, id LIMIT ?`),
    };
  }

  /** Chame dentro de uma transação: a mensagem existe se, e só se, a mudança existir. */
  postar(mensagem: object, atrasoMs = 0) {
    this.sql.postar.run((mensagem.constructor as unknown as Classe).tipo, JSON.stringify(mensagem), Date.now() + atrasoMs);
    setImmediate(() => this.campainha.resolve()); // quando isto rodar, o COMMIT já terminou
  }

  onApplicationBootstrap() {
    for (const { instance } of this.descoberta.getProviders()) {
      if (!instance || typeof instance !== 'object') continue;
      for (const nome of this.metodos.getAllMethodNames(Object.getPrototypeOf(instance))) {
        const classe: Classe | undefined = Reflect.getMetadata(AoReceber.KEY, instance[nome]);
        if (classe) this.ouvintes.set(classe.tipo, [...(this.ouvintes.get(classe.tipo) ?? []), instance[nome].bind(instance)]);
      }
    }
    this.turno = this.trabalhar();
  }

  private async trabalhar() {
    while (this.ligado) {
      this.campainha = Promise.withResolvers();
      const vagas = AO_MESMO_TEMPO - this.emVoo.size;
      const prontas = this.sql.prontas.all(Date.now(), JSON.stringify([...this.emVoo]), vagas) as Linha[];
      for (const linha of prontas) {
        this.emVoo.add(linha.id);
        void this.entregar(linha).finally(() => {
          this.emVoo.delete(linha.id);
          if (this.emVoo.size === AO_MESMO_TEMPO / 2) this.campainha.resolve();
        });
      }
      if (prontas.length === 0) await Promise.race([this.campainha.promise, esperar(250)]);
    }
  }

  private async entregar({ id, tipo, corpo, tentativas }: Linha) {
    try {
      const ouvintes = this.ouvintes.get(tipo);
      if (!ouvintes) throw new Error(`Ninguém trata ${tipo}`);
      // Primeiro, as conversas demoradas, fora da transação. A chave não muda nas novas tentativas.
      const gravacoes = await Promise.all(ouvintes.map((o) => o(JSON.parse(corpo), `mensagem-${id}`)));
      // Depois, o efeito e a retirada da mensagem, juntos.
      await this.banco.transacao(() => {
        for (const gravar of gravacoes) gravar();
        this.sql.apagar.run(id);
      });
    } catch (erro) {
      const quando = tentativas + 1 < TENTATIVAS ? Date.now() + 250 * 2 ** tentativas * (1 + Math.random()) : null;
      if (quando === null) this.log.error(`Mensagem ${id} (${tipo}) parou: ${erro}`);
      await this.banco.transacao(() => this.sql.adiar.run(quando && Math.round(quando), String(erro), id));
    }
  }

  async beforeApplicationShutdown() {
    this.ligado = false;
    this.campainha.resolve();
    await this.turno;
    while (this.emVoo.size > 0) await esperar(10);
  }
}
```

São pouco mais de cem linhas, e quatro ideias:

**Descobrir quem trata o quê.** `@AoReceber(Cobrar)` deixa uma etiqueta no método. Ao ligar, o correio usa o [DiscoveryService](/conceitos/discovery-service) para achar todas as etiquetas. Nenhum módulo precisa se registrar.

**Primeiro conversa, depois grava.** O método recebe a mensagem, faz o que for demorado e devolve uma **função** com o que gravar. O correio roda essa função na transação que apaga a mensagem.

**A mensagem Cobrar**

```fluxo
O correio chama pagamentos
Pagamentos fala com a maquininha, sem segurar o banco
Pagamentos devolve: “anote aprovado e poste a notícia”
Uma transação: anota, posta a notícia e apaga a mensagem
```

**Tentar de novo.** Deu erro? A mensagem fica, com a próxima tentativa marcada para mais tarde. Depois de doze, ela para e vai para o log de erros, à espera de alguém.

**Acordar na hora.** Postar toca uma campainha. O laço também faz uma ronda a cada 250 ms, para achar as mensagens com hora marcada.

## Uma vez só, de verdade?

Aqui há uma vantagem do monólito. O efeito e a mensagem estão **no mesmo banco**. Então dá para gravar os dois juntos, e o efeito acontece exatamente uma vez.

| Onde o programa cai | O que fica |
| --- | --- |
| Antes da transação | A mensagem. Será tratada de novo |
| No meio da transação | A mensagem. O banco desfaz o resto |
| Depois da transação | O efeito, sem a mensagem |

Do lado de **fora** a garantia é menor. Se cair logo depois de falar com a maquininha, ela será chamada outra vez. Por isso a cobrança leva sempre a mesma chave.

> [!nao] Esperar a internet dentro da transação
>
> `BEGIN`, chama a maquininha, `COMMIT`. Se ela demorar cinco segundos, o SQLite fica cinco segundos sem aceitar outra gravação. É o motivo de o trabalho aqui não poder ter `await`.

> [!atencao] Um processo só
>
> O correio lembra na memória quais mensagens estão em andamento. Com dois servidores no mesmo banco, os dois pegariam a mesma. Para crescer, a mensagem precisa ser **emprestada** com prazo, ou o módulo muda para uma fila como [RabbitMQ](/tecnologias/rabbitmq). O pacote `@nestjs/outbox`, visto em [eventos de domínio](/conceitos/eventos-de-dominio-no-nestjs), também resolve isso.
