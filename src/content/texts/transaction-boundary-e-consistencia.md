> [!definicao]
>
> **Transaction boundary** é a linha que define **o que precisa valer junto**. Dentro dela, ou tudo acontece, ou nada acontece. Fora dela, as partes se acertam depois.

> [!analogia] A compra do apartamento
>
> No cartório, assinatura e escritura saem na mesma hora: uma não existe sem a outra.
>
> A mudança, a luz e a internet vêm depois, cada uma no seu tempo. Ninguém segura a escritura esperando o técnico da internet.

## ACID ou eventual?

| | ACID | Consistência eventual |
| --- | --- | --- |
| **Onde funciona** | Dentro de **um** banco | Entre bancos, serviços e APIs |
| **Quem lê vê** | Sempre o estado certo | Às vezes o estado anterior |
| **Se falhar no meio** | O banco desfaz | **Você** desfaz ou tenta de novo |
| **Use para** | Saldo e extrato, estoque e reserva | E-mail, relatório, busca, outro serviço |

As quatro letras, em uma frase cada:

- **Atomicidade:** tudo ou nada.
- **Consistência:** as regras do banco valem antes e depois.
- **Isolamento:** duas transações ao mesmo tempo não se atrapalham.
- **Durabilidade:** depois do commit, nem uma queda apaga.

## Onde traçar a linha

Pergunte: **se isto valer e aquilo não, o dado está errado ou só atrasado?**

> [!nao] Errado: a mesma transação
>
> Tirou o dinheiro de uma conta e não pôs na outra.

> [!sim] Atrasado: pode ser depois
>
> A conta foi paga, e o e-mail chega em dois minutos.

A linha pertence ao **caso de uso**. É ele quem sabe o que precisa valer junto. O repositório só recebe a transação aberta:

```ts transfer.use-case.ts
import { ConflictException, Injectable } from '@nestjs/common';
import { DataSource, MoreThanOrEqual } from 'typeorm';
import { Account } from './account.entity';
import { Transfer } from './transfer.entity';

@Injectable()
export class TransferUseCase {
  constructor(private readonly dataSource: DataSource) {}

  async execute(from: string, to: string, cents: number) {
    await this.dataSource.transaction(async (manager) => {
      // A condição vai no próprio UPDATE: duas transferências juntas não furam o saldo
      const debit = await manager.decrement(
        Account,
        { id: from, balance: MoreThanOrEqual(cents) },
        'balance',
        cents,
      );
      if (!debit.affected) throw new ConflictException('Saldo insuficiente');

      const credit = await manager.increment(Account, { id: to }, 'balance', cents);
      if (!credit.affected) throw new ConflictException('A conta de destino não existe');

      await manager.insert(Transfer, { from, to, cents });
    });
  }
}
```

## O que não cabe na transação

O `ROLLBACK` desfaz o **seu banco**. Ele não desfaz uma cobrança no cartão nem um e-mail enviado:

```animacao
transacao-com-chamada-externa
```

Divida em três passos, e deixe um **estado intermediário** gravado:

```ts pay-order.use-case.ts
import { ConflictException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Order } from './order.entity';
import { PaymentGateway } from './payment.gateway';

@Injectable()
export class PayOrderUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly payments: PaymentGateway,
  ) {}

  async execute(orderId: string) {
    const orders = this.dataSource.getRepository(Order);

    // 1. Reserva: só uma requisição consegue passar daqui
    const claim = await orders.update(
      { id: orderId, status: 'placed' },
      { status: 'paying' },
    );
    if (!claim.affected) throw new ConflictException('Este pedido já está em pagamento');

    // 2. Chama o provedor, sem transação aberta
    const { total } = await orders.findOneByOrFail({ id: orderId });
    const charge = await this.payments.charge(total, `order-${orderId}`);

    // 3. Confirma
    await orders.update(
      { id: orderId, status: 'paying' },
      charge.approved
        ? { status: 'paid', chargeId: charge.id }
        : { status: 'placed' },
    );
  }
}
```

Se o processo cair no passo 2, o pedido fica em `paying`. Uma [tarefa agendada](/conceitos/agendamento-no-nestjs) procura os que estão parados há alguns minutos e chama o provedor **com a mesma chave**: ele devolve a cobrança que já existe.

## Quando um caso de uso mexe em vários agregados

Um **agregado** é um grupo de dados que muda junto, como o pedido e seus itens. Se a operação toca dois, há três saídas:

- **Uma transação maior:** simples, se tudo está no mesmo banco.
- **Uma [saga](/conceitos/sagas):** quando cada parte está em um serviço.
- **Redesenhar a fronteira:** se os dois **sempre** mudam juntos, talvez sejam um só.

## Erros comuns

### 1. Transação longa

Ela segura linhas e uma conexão do pool. Abra tarde e feche cedo.

### 2. `Promise.all` dentro dela

Uma transação usa **uma** conexão, e as consultas entram em fila. Não fica mais rápido, e o erro fica mais difícil de tratar.

### 3. Esquecer o manager

Um repositório injetado, usado lá dentro, roda **fora** da transação. Passe o `manager` adiante.

### 4. Ler, calcular e gravar

Duas requisições leem o mesmo saldo e gravam por cima uma da outra. Ponha a condição no `UPDATE`, ou use uma trava.
