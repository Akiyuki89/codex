> [!definicao]
>
> O Mau cria os serviços que a API usa: **banco** para guardar, **fila** para organizar trabalho e **worker** para executar sem pressa.

> [!analogia] A lanchonete cheia
>
> O caixa anota o pedido e pendura no **varal**. A chapa pega o próximo papel. O caixa nunca para, mesmo com dez lanches na frente. O varal é a fila; a chapa é o worker.

```animacao
varal-da-lanchonete-mau
```

## Criar o Postgres

1. No painel, crie um banco **PostgreSQL** no mesmo projeto e na mesma região da API.
2. Escolha o menor tamanho.
3. Copie o endereço de conexão para a variável `DATABASE_URL` da API.

## Trocar a memória pelo banco

```ts src/recados/recados.service.ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import pg from 'pg';

export interface Recado {
  id: number;
  texto: string;
}

@Injectable()
export class RecadosService implements OnModuleInit, OnModuleDestroy {
  private readonly banco = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

  async onModuleInit() {
    await this.banco.query(`
      CREATE TABLE IF NOT EXISTS recados (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        texto text NOT NULL
      )
    `);
  }

  async onModuleDestroy() {
    await this.banco.end();
  }

  async listar(): Promise<Recado[]> {
    const { rows } = await this.banco.query<Recado>('SELECT id, texto FROM recados ORDER BY id');
    return rows;
  }

  async criar(texto: string): Promise<Recado> {
    const { rows } = await this.banco.query<Recado>(
      'INSERT INTO recados (texto) VALUES ($1) RETURNING id, texto',
      [texto],
    );
    return rows[0];
  }
}
```

No laboratório, com Postgres 17, criei um recado, desliguei a API e liguei de novo. Ele continuava lá.

Criar a tabela ao ligar serve para começar. Com várias cópias e mudanças de tabela, passe para uma ferramenta de migração.

## Preciso de fila?

```ramos
O pedido demora?
Menos de um segundo -> responda na hora, sem fila
Manda e-mail, gera PDF, chama serviço lento -> fila com worker
Roda todo dia no mesmo horário -> tarefa agendada
Muitos sistemas ouvindo o mesmo aviso -> Kafka ou NATS
```

No Nest, a combinação mais comum é **Redis + BullMQ**. Veja [BullMQ com NestJS](/conceitos/bullmq-com-nestjs).

> [!sim] Comece só com o Postgres
>
> Cada serviço a mais cobra por hora na AWS, com ou sem uso.

> [!nao] Pôr o worker dentro da API
>
> Um PDF pesado deixa todas as respostas lentas. Separe em duas aplicações.

> [!atencao] Banco apagado é banco perdido
>
> Os bancos gerenciados têm backup automático. Confira por quantos dias, e baixe uma cópia antes de apagar qualquer coisa.
