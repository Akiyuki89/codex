> [!definicao]
>
> **Idempotente** é o que pode acontecer de novo **sem mudar o resultado**. Filas entregam "pelo menos uma vez", então a mensagem "some 38 pontos" pode chegar **duas**. O consumidor precisa perceber e somar só uma.

> [!analogia] O carimbo na mão
>
> Na festa, quem paga ganha um **carimbo na mão**. Saiu e voltou? O porteiro olha a mão e não cobra de novo. Ele não confia na memória, nem pergunta "você já pagou?". Confere a marca, posta **no mesmo instante** do pagamento.

```animacao
carimbo-na-mao-cs
```

## Por que chega duas vezes

```fluxo
Recebe -> Soma os pontos -> Cai antes do ack
```

A fila não sabe que os pontos foram somados. Sem o ack, ela entrega de novo, e está **certa** em fazer isso.

## O carimbo, no banco

```csharp pontos.cs
#:package Npgsql@10.*
using Npgsql;

await using var banco = NpgsqlDataSource.Create("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
await using (var c = banco.CreateCommand("""
    CREATE TABLE clientes (id int PRIMARY KEY, pontos int NOT NULL);
    INSERT INTO clientes VALUES (1, 0);
    CREATE TABLE recebidas (
        mensagem uuid, consumidor text, quando timestamptz DEFAULT now(),
        PRIMARY KEY (mensagem, consumidor));
    """)) await c.ExecuteNonQueryAsync();

var id = Guid.CreateVersion7();

Console.WriteLine(await SomarPontos(id, 1, 38));
Console.WriteLine(await SomarPontos(id, 1, 38));     // a fila entregou de novo

var outro = Guid.CreateVersion7();                   // e agora, cinco ao mesmo tempo
var respostas = await Task.WhenAll(Enumerable.Range(0, 5).Select(_ => SomarPontos(outro, 1, 10)));
Console.WriteLine($"ao mesmo tempo: {respostas.Count(r => r == "somou")} somou, {respostas.Count(r => r != "somou")} ignoraram");

await using var total = banco.CreateCommand("SELECT pontos FROM clientes WHERE id = 1");
Console.WriteLine($"pontos: {await total.ExecuteScalarAsync()}");

async Task<string> SomarPontos(Guid mensagem, int cliente, int pontos)
{
    await using var conexao = await banco.OpenConnectionAsync();
    await using var t = await conexao.BeginTransactionAsync();

    await using var carimbar = new NpgsqlCommand(
        "INSERT INTO recebidas (mensagem, consumidor) VALUES ($1, 'pontos') ON CONFLICT DO NOTHING", conexao, t)
        { Parameters = { new() { Value = mensagem } } };
    if (await carimbar.ExecuteNonQueryAsync() == 0) return "repetida, ignorada";   // já tem o carimbo

    await using var somar = new NpgsqlCommand("UPDATE clientes SET pontos = pontos + $1 WHERE id = $2", conexao, t)
        { Parameters = { new() { Value = pontos }, new() { Value = cliente } } };
    await somar.ExecuteNonQueryAsync();

    await t.CommitAsync();   // carimbo e pontos: juntos
    return "somou";
}
```

```bash
dotnet run pontos.cs
```

```text saída
somou
repetida, ignorada
ao mesmo tempo: 1 somou, 4 ignoraram
pontos: 48
```

Essa tabela de recebidas se chama **inbox**. Com cinco entregas simultâneas, a **chave primária** fez quatro esperarem e desistirem.

Repare na chave: mensagem **e** consumidor. O mesmo fato interessa aos pontos e ao SMS, e cada um tem o seu carimbo.

## O `if` que não protege

```csharp trecho: ruim
if (!await JaRecebeu(mensagem)) { await Somar(); await Anotar(mensagem); }
```

Dois ao mesmo tempo perguntam, os dois ouvem "não", e os dois somam. Só o banco, com a chave única, decide sem empate.

## Quando o efeito não está no banco

SMS, cobrança no cartão, e-mail. Não há transação que junte os dois.

| Situação | Saída |
| --- | --- |
| O serviço aceita **chave de idempotência** | Mande o `Id` da mensagem. Ele ignora repetidas |
| Não aceita, e repetir é chato | Carimbe **depois**: às vezes vai em dobro |
| Não aceita, e repetir é grave | Carimbe **antes**: às vezes não vai, e alguém precisa conferir |

Provedores de pagamento sérios oferecem a primeira opção. Prefira-os.

## Mensagens que já nascem repetíveis

| Frágil | Firme |
| --- | --- |
| "Some 38 pontos" | "O pedido 7 vale 38 pontos", com uma linha por pedido |
| "Próxima situação" | "Situação: pronto, versão 4" |
| "Insira" | "Insira ou atualize" |

Se der para desenhar assim, nem precisa da tabela.

> [!nao] Limpeza
>
> A tabela cresce para sempre. Apague carimbos mais velhos que o maior atraso possível de uma repetição. Uma ou duas semanas costumam ser suficientes.

> [!atencao] O Id é de quem publica
>
> Ele precisa ser o **mesmo** em toda reentrega. Gerado por quem recebe, seria novo a cada vez, e não serviria para nada. Com a [outbox](/conceitos/outbox-em-csharp), é o Id da linha.
