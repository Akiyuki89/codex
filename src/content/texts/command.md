## Definição

> [!definicao]
>
> O **Command** (Comando) é um padrão que transforma um pedido, uma ação ou uma requisição em um objeto independente. Em vez de mandar o sistema executar uma ação imediatamente e esquecer dela, você “empacota” essa ação com todas as informações de que ela precisa para funcionar e a guarda.
>
> Isso permite que você adie a execução, coloque vários pedidos em uma fila ou até mesmo reverta o que foi feito.

> [!analogia] A analogia do pedido no restaurante
>
> Imagine que você vai a um restaurante. Você não entra na cozinha e grita a receita para o chef. Você chama o garçom e faz o seu pedido. O garçom anota tudo em um papel (a “comanda”).
>
> Aquele pedaço de papel é o seu Comando encapsulado. Ele contém toda a instrução. O garçom leva o papel e o coloca em um trilho na cozinha. O chef vai puxando os papéis um por um e preparando os pratos na ordem em que chegaram. Se você mudar de ideia antes de a carne ir para o fogo, o garçom pode ir lá, puxar o papel da fila e cancelar a ordem.

---

Na programação, imagine os atalhos de teclado (como o Ctrl+Z para desfazer) ou os botões de um editor de texto.

> [!nao] Sem o Command
>
> O botão “Deletar” faria o apagamento diretamente.

> [!sim] Com o Command
>
> Quando você aperta “Deletar”, o sistema cria um pequeno pacote chamado `ComandoDeletarTexto`, guarda nele a palavra que foi apagada e executa a ação.

---

> [!sim] Por que ele é útil?
>
> - **A mágica do desfazer/refazer (undo/redo):** como cada ação do usuário foi transformada em um pequeno pacote com histórico, se ele apertar Ctrl+Z, o sistema simplesmente percorre a lista de pacotes executados de trás para frente e roda um método `.desfazer()` que existe dentro de cada um deles.
> - **Filas e agendamentos:** se o seu sistema está sobrecarregado (como ao tentar salvar 50 arquivos ao mesmo tempo), você transforma tudo em Comandos e os enfileira. O servidor vai executando um por um, no próprio ritmo, sem travar o aplicativo.
> - **Desacoplamento de botões:** a interface (o botão na tela) e a lógica de negócio (o banco de dados) não precisam se conhecer. O botão só precisa saber criar um Comando e jogá-lo no ar; quem vai pegá-lo e executá-lo é problema do sistema central.

## Código de exemplo

O **Command** transforma uma ação em objeto. Assim, ela pode ser executada, armazenada em histórico, enfileirada e desfeita.

- **Receiver, quem realmente executa a operação:** `wallet.ts`
- **Contrato do Command:** `command.ts`
- **Commands concretos:** `wallet.commands.ts`
- **Invoker, que executa os comandos e mantém o histórico:** `wallet-command.service.ts`
- **Cliente:** `wallet.controller.ts`
- **Módulo:** `wallet.module.ts`

```ts wallet.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class Wallet {
  private balance = 0;

  credit(value: number): void {
    this.balance += value;
  }

  debit(value: number): void {
    this.balance -= value;
  }

  getBalance(): number {
    return this.balance;
  }
}
```

```ts command.ts
export interface Command {
  execute(): void;
  undo(): void;
}
```

```ts wallet.commands.ts
import { Command } from './command';
import { Wallet } from './wallet';

export class DepositCommand implements Command {
  constructor(
    private readonly wallet: Wallet,
    private readonly value: number,
  ) {}

  execute(): void {
    this.wallet.credit(this.value);
  }

  undo(): void {
    this.wallet.debit(this.value);
  }
}

export class WithdrawCommand implements Command {
  constructor(
    private readonly wallet: Wallet,
    private readonly value: number,
  ) {}

  execute(): void {
    this.wallet.debit(this.value);
  }

  undo(): void {
    this.wallet.credit(this.value);
  }
}
```

```ts wallet-command.service.ts
import { Injectable } from '@nestjs/common';
import { Command } from './command';
import { Wallet } from './wallet';
import { DepositCommand, WithdrawCommand } from './wallet.commands';

@Injectable()
export class WalletCommandService {
  private readonly history: Command[] = [];

  constructor(private readonly wallet: Wallet) {}

  deposit(value: number): number {
    return this.execute(
      new DepositCommand(this.wallet, value),
    );
  }

  withdraw(value: number): number {
    return this.execute(
      new WithdrawCommand(this.wallet, value),
    );
  }

  undo(): number {
    const command = this.history.pop();

    command?.undo();

    return this.wallet.getBalance();
  }

  private execute(command: Command): number {
    command.execute();
    this.history.push(command);

    return this.wallet.getBalance();
  }
}
```

```ts wallet.controller.ts
import { Controller, Param, ParseFloatPipe, Post } from '@nestjs/common';
import { WalletCommandService } from './wallet-command.service';

@Controller('wallet')
export class WalletController {
  constructor(
    private readonly commands: WalletCommandService,
  ) {}

  @Post('deposit/:value')
  deposit(@Param('value', ParseFloatPipe) value: number) {
    return {
      balance: this.commands.deposit(value),
    };
  }

  @Post('withdraw/:value')
  withdraw(@Param('value', ParseFloatPipe) value: number) {
    return {
      balance: this.commands.withdraw(value),
    };
  }

  @Post('undo')
  undo() {
    return {
      balance: this.commands.undo(),
    };
  }
}
```

```ts wallet.module.ts
import { Module } from '@nestjs/common';
import { Wallet } from './wallet';
import { WalletCommandService } from './wallet-command.service';
import { WalletController } from './wallet.controller';

@Module({
  controllers: [WalletController],
  providers: [
    Wallet,
    WalletCommandService,
  ],
})
export class WalletModule {}
```


### A essência do Command

```ts
const command = new DepositCommand(wallet, 50);

command.execute();
history.push(command);

// Depois:
history.pop()?.undo();
```

O cliente não altera a `Wallet` diretamente. Ele pede a operação ao `WalletCommandService`, que cria um `Command`: um objeto que carrega a intenção, sabe executar e sabe desfazer.

> [!atencao] Em produção
>
> O saldo obviamente deveria estar em banco e usar transação, porque guardar dinheiro real numa variável em memória seria uma arquitetura corajosa demais.

## Animação de exemplo

```animacao
command
```
