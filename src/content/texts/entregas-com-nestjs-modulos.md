> [!definicao]
>
> Os três módulos seguem o mesmo molde: **recebem** uma ordem pelo correio, mexem nas **próprias** tabelas e **postam** uma notícia. Nenhum sabe que existe uma saga. Isso deixa cada um pequeno e fácil de testar.

> [!analogia] As bocas do fogão
>
> Um fogão tem quatro bocas. Se dois cozinheiros olham juntos e veem **uma** livre, os dois vão até lá com a panela na mão. A solução é não separar “olhar” de “colocar”: quem põe a panela **primeiro**, ocupou. O outro descobre na hora.

```animacao
bocas-do-fogao-nestjs
```

## Pagamentos

A maquininha fica atrás de uma porta:

```ts src/pagamentos/maquininha.ts
import { Injectable } from '@nestjs/common';
import { Config } from '../comum/banco.js';

/** A porta: o módulo sabe pedir, e não sabe quem cobra. */
export abstract class Maquininha {
  abstract cobrar(chave: string, centavos: number): Promise<'aprovada' | 'recusada'>;
  abstract estornar(chave: string): Promise<void>;
}

@Injectable()
export class MaquininhaHttp extends Maquininha {
  constructor(private readonly config: Config) {
    super();
  }

  private async pedir(caminho: string, chave: string, corpo: object) {
    const res = await fetch(this.config.maquininha + caminho, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(5_000),
    });
    await res.body?.cancel();
    if (!res.ok && res.status !== 402) throw new Error(`A maquininha respondeu ${res.status}`);
    return res.status;
  }

  async cobrar(chave: string, centavos: number) {
    return (await this.pedir('/cobrar', chave, { centavos })) === 402 ? 'recusada' : 'aprovada';
  }

  async estornar(chave: string) {
    await this.pedir('/estornar', chave, {});
  }
}
```

O detalhe importante é a **chave**: o número do pedido. Se a resposta se perder e o correio tentar de novo, a empresa do cartão reconhece a chave e não cobra outra vez.

Um `402` quer dizer “cartão recusado”. É uma resposta, e não uma falha. Qualquer outro erro vira exceção, e o correio insiste.

```ts src/pagamentos/pagamentos.module.ts
import { Injectable, Module } from '@nestjs/common';
import { Banco } from '../comum/banco.js';
import { AoReceber, Correio, type Gravar } from '../comum/correio.js';
import { Cobrar, Estornar, PagamentoAprovado, PagamentoRecusado } from './contrato.js';
import { Maquininha, MaquininhaHttp } from './maquininha.js';

@Injectable()
export class Pagamentos {
  private readonly anotar;

  constructor(banco: Banco, private readonly correio: Correio, private readonly maquininha: Maquininha) {
    banco.conexao.exec(`CREATE TABLE IF NOT EXISTS pagamentos_cobrancas (
      pedido TEXT PRIMARY KEY, situacao TEXT NOT NULL CHECK (situacao IN ('aprovada', 'recusada', 'estornada'))
    ) STRICT, WITHOUT ROWID`);
    this.anotar = banco.conexao.prepare('INSERT INTO pagamentos_cobrancas VALUES (?, ?) ON CONFLICT DO UPDATE SET situacao = excluded.situacao');
  }

  // A conversa com a maquininha vem antes, sem segurar o banco. O número do pedido é a chave: repetir não cobra de novo.
  @AoReceber(Cobrar)
  async cobrar({ pedido, centavos }: Cobrar): Promise<Gravar> {
    const situacao = await this.maquininha.cobrar(pedido, centavos);
    return () => {
      this.anotar.run(pedido, situacao);
      this.correio.postar(situacao === 'aprovada' ? new PagamentoAprovado(pedido) : new PagamentoRecusado(pedido));
    };
  }

  @AoReceber(Estornar)
  async estornar({ pedido }: Estornar): Promise<Gravar> {
    await this.maquininha.estornar(pedido);
    return () => void this.anotar.run(pedido, 'estornada');
  }
}

@Module({ providers: [Pagamentos, { provide: Maquininha, useClass: MaquininhaHttp }] })
export class PagamentosModule {}
```

Veja o formato que o correio pediu: `cobrar` conversa com a maquininha e **devolve** o que gravar.

## Cozinha

```ts src/cozinha/cozinha.module.ts
import { Injectable, Module } from '@nestjs/common';
import { Banco } from '../comum/banco.js';
import { AoReceber, Correio, type Gravar } from '../comum/correio.js';
import { PedidoSaiu } from '../pedidos/contrato.js';
import { CancelarPreparo, Preparar, PreparoAceito, PreparoRecusado } from './contrato.js';

@Injectable()
export class Cozinha {
  private readonly sql;

  constructor(banco: Banco, private readonly correio: Correio) {
    banco.conexao.exec(`
      CREATE TABLE IF NOT EXISTS cozinha_restaurantes (id TEXT PRIMARY KEY, capacidade INTEGER NOT NULL) STRICT;
      CREATE TABLE IF NOT EXISTS cozinha_preparos (pedido TEXT PRIMARY KEY, restaurante TEXT NOT NULL) STRICT, WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS cozinha_por_restaurante ON cozinha_preparos (restaurante);
    `);
    this.sql = {
      // Uma linha por panela no fogo. Pôr a panela e contar as bocas é um passo só.
      ocupar: banco.conexao.prepare(`
        INSERT INTO cozinha_preparos SELECT :pedido, id FROM cozinha_restaurantes
        WHERE id = :restaurante AND capacidade > (SELECT count(*) FROM cozinha_preparos WHERE restaurante = :restaurante)
        ON CONFLICT DO NOTHING`),
      liberar: banco.conexao.prepare('DELETE FROM cozinha_preparos WHERE pedido = ?'),
    };
  }

  @AoReceber(Preparar)
  preparar({ pedido, restaurante }: Preparar): Gravar {
    return () => {
      const coube = this.sql.ocupar.run({ pedido, restaurante }).changes === 1;
      this.correio.postar(coube ? new PreparoAceito(pedido) : new PreparoRecusado(pedido));
    };
  }

  @AoReceber(CancelarPreparo)
  cancelar({ pedido }: CancelarPreparo): Gravar {
    return () => void this.sql.liberar.run(pedido);
  }

  // Ninguém manda a cozinha fazer isto. Ela ouve a notícia e decide o que fazer.
  @AoReceber(PedidoSaiu)
  saiu({ pedido }: PedidoSaiu): Gravar {
    return () => void this.sql.liberar.run(pedido);
  }
}

@Module({ providers: [Cozinha] })
export class CozinhaModule {}
```

O comando `ocupar` conta as panelas e coloca mais uma, tudo em um `INSERT`. Se não couber, ele não insere nada, e `changes` vale zero.

O último método é diferente. Ninguém **manda** a cozinha liberar o fogão quando a comida sai. Ela ouve a notícia `PedidoSaiu` e age. Assim, amanhã outro módulo pode ouvir a mesma notícia, como um programa de pontos, sem que `pedidos` mude uma linha.

| | Ordem | Notícia |
| --- | --- | --- |
| Exemplo | `Preparar` | `PedidoSaiu` |
| Quem sabe do outro | Quem manda conhece quem cumpre | Quem ouve conhece quem conta |
| Quando usar | O próximo passo depende da resposta | Alguém pode se interessar |

## Entregadores

```ts src/entregadores/entregadores.module.ts
import { Controller, HttpCode, Injectable, Module, NotFoundException, Param, Post } from '@nestjs/common';
import { Banco } from '../comum/banco.js';
import { AoReceber, Correio, type Gravar } from '../comum/correio.js';
import { ChamarEntregador, DispensarEntregador, EntregaConcluida, EntregadorACaminho, SemEntregador } from './contrato.js';

const RODADAS = 4;
const PAUSA = 500;

@Injectable()
export class Entregadores {
  private readonly sql;

  constructor(private readonly banco: Banco, private readonly correio: Correio) {
    banco.conexao.exec(`
      CREATE TABLE IF NOT EXISTS entregadores_pessoas (
        nome TEXT PRIMARY KEY, x INTEGER NOT NULL, y INTEGER NOT NULL, pedido TEXT UNIQUE
      ) STRICT;
      CREATE INDEX IF NOT EXISTS entregadores_livres ON entregadores_pessoas (nome) WHERE pedido IS NULL;
    `);
    this.sql = {
      // O livre mais perto, contando quadras. Escolher e ocupar é um passo só.
      chamar: banco.conexao.prepare(`
        UPDATE entregadores_pessoas SET pedido = :pedido WHERE nome = (
          SELECT nome FROM entregadores_pessoas WHERE pedido IS NULL ORDER BY abs(x - :x) + abs(y - :y), nome LIMIT 1
        ) RETURNING nome`),
      soltar: banco.conexao.prepare('UPDATE entregadores_pessoas SET pedido = NULL WHERE pedido = ?'),
    };
  }

  @AoReceber(ChamarEntregador)
  chamar({ pedido, destino, rodada }: ChamarEntregador): Gravar {
    return () => {
      const achado = this.sql.chamar.get({ pedido, ...destino });
      if (achado) this.correio.postar(new EntregadorACaminho(pedido, String(achado.nome)));
      else if (rodada < RODADAS) this.correio.postar(new ChamarEntregador(pedido, destino, rodada + 1), PAUSA * rodada);
      else this.correio.postar(new SemEntregador(pedido));
    };
  }

  @AoReceber(DispensarEntregador)
  dispensar({ pedido }: DispensarEntregador): Gravar {
    return () => void this.sql.soltar.run(pedido);
  }

  concluir(pedido: string) {
    return this.banco.transacao(() => {
      if (this.sql.soltar.run(pedido).changes === 0) throw new NotFoundException('Ninguém está com este pedido');
      this.correio.postar(new EntregaConcluida(pedido));
    });
  }
}

@Controller('entregas')
export class EntregasController {
  constructor(private readonly entregadores: Entregadores) {}

  @Post(':pedido/concluida')
  @HttpCode(204)
  concluir(@Param('pedido') pedido: string) {
    return this.entregadores.concluir(pedido);
  }
}

@Module({ providers: [Entregadores], controllers: [EntregasController] })
export class EntregadoresModule {}
```

`chamar` acha a pessoa livre mais perto e já a ocupa, em um `UPDATE … RETURNING`. Dois pedidos nunca levam a mesma entregadora.

E se todas estiverem ocupadas? O módulo posta a **mesma ordem para si mesmo**, para daqui a pouco, com a rodada somada. Depois de quatro rodadas, conta a má notícia, e a saga desfaz tudo. A espera não ocupa memória nem *thread*: ela é uma linha no banco com hora marcada. Usamos meio segundo para os testes serem rápidos. Na rua, trinta segundos fazem mais sentido.

## Ver os quatro trabalhando

Com `npm run exemplo` ligado:

```bash
ID=$(node -p "crypto.randomUUID()")
curl -X PUT http://localhost:3000/pedidos/$ID -H 'content-type: application/json' \
  -d '{"cliente":"ana","restaurante":"cantina","destino":{"x":3,"y":4},"centavos":4500}'
sleep 3; curl http://localhost:3000/pedidos/$ID
```

```json
{"id":"bf6ee286-2a2d-431d-85ed-cb20c5be8c81","situacao":"a-caminho","restaurante":"cantina","centavos":4500,"historia":[{"situacao":"pagando","hora":1798428868598},{"situacao":"na-cozinha","hora":1798428871165},{"situacao":"chamando-entregador","hora":1798428871166},{"situacao":"a-caminho","hora":1798428871166}],"entregador":"Bia"}
```

Olhe as horas. O pagamento levou dois segundos e meio, porque a maquininha do exemplo caiu algumas vezes e o correio insistiu. O cliente não esperou por isso.

> [!nao] SELECT e depois UPDATE
>
> “Busca o livre, depois marca” são dois passos. Em um programa só, com SQLite, pode até funcionar. No dia em que o banco for outro e houver dois servidores, dois pedidos acharão a mesma pessoa. Escreva já em um comando.

> [!atencao] O mais perto não é o melhor
>
> Contar quadras ignora rio, ladeira e trânsito. Trocar o cálculo mexe em uma linha **deste** módulo. É para isso que serve a fronteira.
