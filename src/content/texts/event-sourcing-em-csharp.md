> [!definicao]
>
> No banco comum, mudar a situação **apaga** a anterior. Com **event sourcing**, você guarda **cada fato**, e o estado atual é a **soma** deles. Dá para saber como o pedido estava na terça às três, e por que mudou.

> [!analogia] O extrato do banco
>
> O banco não guarda só "saldo: 120 reais". Guarda **cada movimento**: entrou 200, saiu 50, saiu 30. O saldo é a **conta** disso tudo. Lançou errado? Ninguém apaga a linha: faz-se um **estorno**. É por isso que você consegue discutir um valor de três meses atrás.

```animacao
extrato-do-banco-cs
```

## Um extrato de pontos

```csharp extrato.cs
#:package Npgsql@10.*
#:property PublishAot=false
using System.Text.Json;
using Npgsql;

await using var banco = NpgsqlDataSource.Create("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
await using (var c = banco.CreateCommand("""
    CREATE TABLE fatos (
        conta text, versao int, tipo text NOT NULL, corpo jsonb NOT NULL, quando timestamptz DEFAULT now(),
        PRIMARY KEY (conta, versao));
    """)) await c.ExecuteNonQueryAsync();

await Gravar("ana", 0, new Ganhou(100, "pedido 7"), new Ganhou(50, "pedido 9"));

var conta = await Ler("ana");
await Gravar("ana", conta.Versao, conta.Trocar(120));
conta = await Ler("ana");
Console.WriteLine($"saldo {conta.Saldo}, versão {conta.Versao}");

var terca = await Ler("ana", ateVersao: 2);
Console.WriteLine($"antes da troca: {terca.Saldo}");

try { await Gravar("ana", 2, new Ganhou(999, "aba esquecida aberta")); }
catch (PostgresException e) when (e.SqlState == "23505") { Console.WriteLine("recusado: alguém mudou a conta antes"); }

async Task Gravar(string id, int versaoLida, params Fato[] fatos)
{
    await using var lote = banco.CreateBatch();     // um lote é uma transação
    foreach (var f in fatos)
        lote.BatchCommands.Add(new("INSERT INTO fatos (conta, versao, tipo, corpo) VALUES ($1, $2, $3, $4::jsonb)")
        {
            Parameters = { new() { Value = id }, new() { Value = ++versaoLida }, new() { Value = f.GetType().Name }, new() { Value = JsonSerializer.Serialize(f, f.GetType()) } },
        });
    await lote.ExecuteNonQueryAsync();
}

async Task<Conta> Ler(string id, int ateVersao = int.MaxValue)
{
    await using var c = banco.CreateCommand("SELECT tipo, corpo FROM fatos WHERE conta = $1 AND versao <= $2 ORDER BY versao");
    c.Parameters.Add(new() { Value = id }); c.Parameters.Add(new() { Value = ateVersao });
    await using var r = await c.ExecuteReaderAsync();
    var conta = new Conta();
    while (await r.ReadAsync())
        conta = conta.Com(r.GetString(0) switch
        {
            nameof(Ganhou) => JsonSerializer.Deserialize<Ganhou>(r.GetString(1))!,
            nameof(Trocou) => JsonSerializer.Deserialize<Trocou>(r.GetString(1))!,
            var outro => throw new NotSupportedException(outro),
        });
    return conta;
}

abstract record Fato;
record Ganhou(int Pontos, string Motivo) : Fato;
record Trocou(int Pontos) : Fato;

record Conta(int Saldo = 0, int Versao = 0)
{
    public Conta Com(Fato f) => f switch          // só aplica; nunca recusa: já aconteceu
    {
        Ganhou g => this with { Saldo = Saldo + g.Pontos, Versao = Versao + 1 },
        Trocou t => this with { Saldo = Saldo - t.Pontos, Versao = Versao + 1 },
        _ => this,
    };
    public Trocou Trocar(int pontos) =>           // decide; aqui mora a regra
        pontos <= Saldo ? new Trocou(pontos) : throw new InvalidOperationException("saldo insuficiente");
}
```

```bash
dotnet run extrato.cs
```

```text saída
saldo 30, versão 3
antes da troca: 150
recusado: alguém mudou a conta antes
```

A chave `(conta, versao)` é a guardiã: dois que leram a versão 2 tentam gravar a 3, e só um consegue.

## As telas leem outra coisa

"Os dez clientes com mais pontos" não pode somar milhões de fatos a cada clique. Uma **projeção** escuta os fatos e mantém uma tabela pronta para a tela. Está errada, ou mudou o relatório? Apague e **remonte** desde o primeiro fato. É o [CQRS](/conceitos/cqrs-em-csharp) no terceiro degrau.

## Conta com cem mil fatos

Grave uma **foto** do estado a cada mil e comece a somar dela. Só faça isso quando a leitura ficar lenta de verdade.

## O preço

| Ganha | Paga |
| --- | --- |
| História completa e confiável | Toda consulta pede uma projeção |
| Telas novas com dados antigos | Um fato gravado em 2027 precisa ser lido em 2035 |
| Explicar qualquer número | A equipe inteira precisa entender |

O segundo custo é o que mais dói. Renomear um campo exige converter, **ao ler**, os fatos antigos.

## E a LGPD?

Nada se apaga, e a pessoa pediu para ser esquecida. As duas saídas usuais: guardar os dados pessoais **fora** dos fatos, só com uma referência; ou cifrá-los com uma chave por pessoa, e destruir a chave.

## Pronto

**Marten** (licença MIT) transforma o PostgreSQL em um banco de eventos, com projeções e fotos. **KurrentDB**, antes chamado EventStoreDB, é um servidor feito só para isso.

> [!nao] Não é auditoria
>
> Se você só quer saber quem mudou o quê, uma [tabela de auditoria](/conceitos/interceptadores-e-auditoria-automatica-no-ef-core) resolve com um décimo do trabalho.

> [!atencao] Um canto de cada vez
>
> Ninguém precisa do sistema inteiro assim. Os pontos de fidelidade, a carteira, o estoque: um assunto em que **a história importa**. O resto continua em tabelas comuns.
