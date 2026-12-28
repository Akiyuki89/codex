> [!definicao]
>
> Um **comando** é um programa do seu projeto, rodado pelo terminal com `node ace nome`. Serve para tarefas de manutenção: limpar, importar, corrigir, gerar relatório.

> [!analogia] O truque novo do cachorro
>
> Ele já sabe “senta” e “dá a pata”. Você ensina mais um: “busca o chinelo”. Daí em diante, **qualquer pessoa da casa** diz a palavra e acontece a mesma coisa. Ninguém precisa explicar os passos de novo, e nem fazer errado com pressa.

```animacao
truque-novo-do-cachorro-adonisjs
```

## Criar

```bash
node ace make:command cancelar_reservas
```

```text Saída
DONE:    create commands/cancelar_reservas.ts
```

```ts commands/cancelar_reservas.ts
import { args, BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { DateTime } from 'luxon'
import Reserva from '#models/reserva'

export default class CancelarReservas extends BaseCommand {
  static commandName = 'reservas:cancelar'
  static description = 'Cancela as reservas de um quarto a partir de hoje'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'Id do quarto' })
  declare quarto: string

  @flags.boolean({ description: 'Mostra o que faria, sem mudar nada', alias: 's' })
  declare simular: boolean

  async run() {
    const reservas = await Reserva.query()
      .where('quartoId', this.quarto)
      .where('entrada', '>=', DateTime.now().toSQLDate())
      .whereNot('situacao', 'cancelada')

    if (reservas.length === 0) {
      this.logger.error(`Nada para cancelar no quarto ${this.quarto}`)
      this.exitCode = 1
      return
    }

    const tabela = this.ui.table().head(['Id', 'Entrada'])
    for (const r of reservas) tabela.row([String(r.id), r.entrada.toISODate()!])
    tabela.render()

    if (this.simular) return this.logger.info('Simulação: nada foi mudado')

    for (const r of reservas) await r.merge({ situacao: 'cancelada' }).save()
    this.logger.success(`${reservas.length} canceladas`)
  }
}
```

```bash
node ace reservas:cancelar 1 --simular
node ace reservas:cancelar 1
node ace reservas:cancelar 1 || echo "saiu com $?"
```

```text Primeiro simula, depois faz
┌──────┬──────────────┐
│  Id  │  Entrada     │
├──────┼──────────────┤
│  1   │  2030-01-10  │
└──────┴──────────────┘
[ info ] Simulação: nada foi mudado
┌──────┬──────────────┐
│  Id  │  Entrada     │
├──────┼──────────────┤
│  1   │  2030-01-10  │
└──────┴──────────────┘
[ success ] 1 canceladas
[ error ] Nada para cancelar no quarto 1
saiu com 1
```

## As partes

| Parte | Para quê |
| --- | --- |
| `commandName` | A palavra. Os dois-pontos agrupam na lista |
| `startApp: true` | Liga o sistema antes. **Sem isso, os models não funcionam** |
| `@args.string()` | Um valor na ordem, obrigatório |
| `@flags.boolean()` | Uma opção com nome, que pode faltar |
| `this.exitCode = 1` | Diz à máquina que falhou |

O **código de saída** parece detalhe, mas é por ele que o agendador e a integração contínua sabem se devem avisar alguém. Um erro não tratado já sai com 1.

## A ajuda vem de graça

```bash
node ace reservas:cancelar --help
```

```text Saída
Description:
  Cancela as reservas de um quarto a partir de hoje
Usage:
  node ace reservas:cancelar [options] [--] <quarto>
Arguments:
  quarto         Id do quarto
Options:
  -s, --simular  Mostra o que faria, sem mudar nada
```

## Conversar com a pessoa

Dentro do `run`, `await this.prompt.confirm('Apagar tudo mesmo?')` faz a pergunta e devolve `true` ou `false`. Há também `ask`, `secure` para senhas, `choice` e `multiple`. Um comando que vai rodar **sozinho** não pode perguntar: ninguém vai responder. Dê a ele uma flag, como `--sim`.

> [!nao] Milhares de linhas de uma vez
>
> Um comando que lê a tabela inteira para a memória funciona no teste e cai na produção. Percorra em lotes, por id, como em [paginação](/conceitos/paginacao-no-lucid).

> [!sim] Simule por padrão no que é perigoso
>
> Uma opção de simular custa três linhas, e salva o dia. Melhor ainda: mostre o que faria e só mude de verdade com `--confirmar`.

> [!atencao] Comando também se testa
>
> No Japa, `const c = await ace.create(CancelarReservas, ['1'])` cria o comando, `await c.exec()` roda, e `c.assertSucceeded()` confere. O serviço `ace` vem de `@adonisjs/core/services/ace`.
