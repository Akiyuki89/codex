> [!definicao]
>
> Uma **saga** é um processo com **vários passos em sistemas diferentes**: reservar a máquina, cobrar o cartão, agendar a entrega. Não dá para desfazer tudo com um `ROLLBACK`. Se o terceiro falha, a saga executa a **compensação** dos dois primeiros: estorna e libera.

> [!analogia] A viagem de férias
>
> Você reservou o **voo**, depois o **hotel**, e não achou **carro** para alugar. Sem carro, não há viagem. Não existe um botão "desfazer tudo": você **cancela** o hotel e depois o voo, um de cada vez, na ordem contrária. E com um papel na mão anotando o que já foi cancelado, caso a ligação caia.

```animacao
viagem-de-ferias-cs
```

## A máquina de estados

```csharp saga.cs
var banco = new Dictionary<int, Estado>();   // em um sistema de verdade, uma tabela

await Rodar(new SagaDoPedido(7, temEntregador: true));
await Rodar(new SagaDoPedido(8, temEntregador: false));

async Task Rodar(SagaDoPedido saga)
{
    banco.TryAdd(saga.Id, Estado.Novo);
    while (banco[saga.Id] is not (Estado.Concluida or Estado.Desfeita))
    {
        var antes = banco[saga.Id];
        banco[saga.Id] = await saga.AvancarAsync(antes);   // grava depois de cada passo
        Console.WriteLine($"pedido {saga.Id}: {antes} -> {banco[saga.Id]}");
    }
    Console.WriteLine();
}

enum Estado { Novo, MaquinaReservada, Pago, Estornando, LiberandoMaquina, Concluida, Desfeita }

class SagaDoPedido(int id, bool temEntregador)
{
    public int Id => id;

    public async Task<Estado> AvancarAsync(Estado atual) => atual switch
    {
        // o caminho de ida
        Estado.Novo             => await Maquinas.ReservarAsync() ? Estado.MaquinaReservada : Estado.Desfeita,
        Estado.MaquinaReservada => await Cartao.CobrarAsync()     ? Estado.Pago : Estado.LiberandoMaquina,
        Estado.Pago             => await Entregas.AgendarAsync(temEntregador) ? Estado.Concluida : Estado.Estornando,
        // o caminho de volta, na ordem contrária
        Estado.Estornando       => await Cartao.EstornarAsync()   ? Estado.LiberandoMaquina : Estado.Estornando,
        Estado.LiberandoMaquina => await Maquinas.LiberarAsync()  ? Estado.Desfeita : Estado.LiberandoMaquina,
        _ => throw new InvalidOperationException($"{atual} é o fim"),
    };
}

// serviços de outros times, aqui de mentira
static class Maquinas { public static Task<bool> ReservarAsync() => Task.FromResult(true); public static Task<bool> LiberarAsync() => Task.FromResult(true); }
static class Cartao { public static Task<bool> CobrarAsync() => Task.FromResult(true); public static Task<bool> EstornarAsync() => Task.FromResult(true); }
static class Entregas { public static Task<bool> AgendarAsync(bool tem) => Task.FromResult(tem); }
```

```bash
dotnet run saga.cs
```

```text saída
pedido 7: Novo -> MaquinaReservada
pedido 7: MaquinaReservada -> Pago
pedido 7: Pago -> Concluida

pedido 8: Novo -> MaquinaReservada
pedido 8: MaquinaReservada -> Pago
pedido 8: Pago -> Estornando
pedido 8: Estornando -> LiberandoMaquina
pedido 8: LiberandoMaquina -> Desfeita
```

O estado é gravado **depois de cada passo**. Se o servidor cair no meio, ao voltar ele lê "Estornando" e continua dali.

Note a diferença: a ida pode **desistir**. A volta, não. Estorno que falha é tentado de novo até dar certo, ou até chamar uma pessoa.

## Dois jeitos de conduzir

| | Orquestração | Coreografia |
| --- | --- | --- |
| Quem sabe o roteiro | Um maestro, como no exemplo | Ninguém: cada um reage ao fato do outro |
| Ver o andamento | Uma tabela | Juntar logs de quatro serviços |
| Boa para | Muitos passos, com volta | Dois ou três passos, sem volta |

A coreografia parece mais leve no começo. Com cinco passos, entender "onde parou o pedido 8?" vira investigação.

## O que a compensação não faz

Ela não apaga o passado. Por alguns segundos, o dinheiro **saiu** da conta do cliente. Ele pode ver a cobrança e o estorno no extrato. A tela deve dizer "em processamento", e não "pronto".

E há passos sem volta, como um SMS enviado. Deixe-os para o **fim**.

## Cuidados

- Cada passo precisa ser [idempotente](/conceitos/consumidor-idempotente-em-csharp): ele será repetido.
- Mude o estado e mande a próxima mensagem com [outbox](/conceitos/outbox-em-csharp).
- Ponha **prazo** em cada espera. Sem resposta em dez minutos? Comece a volta.
- Uma tela que lista sagas paradas vale mais que qualquer log.

MassTransit, NServiceBus e Wolverine têm sagas prontas, com prazo e gravação. Com poucos passos, a tabela e o `switch` dão conta.

> [!nao] Será que precisa?
>
> Se máquina, cobrança e entrega moram no **mesmo banco**, uma transação comum resolve em três linhas. Saga é o preço de ter dividido. Veja [quando microsserviços valem a pena](/conceitos/microsservicos-com-dotnet-quando-valem-a-pena).

> [!atencao] Ordem que evita voltas
>
> Ponha primeiro o que mais falha e é barato de desfazer. Reservar e conferir antes, cobrar quase no fim, avisar por último.
