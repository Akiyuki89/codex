> [!definicao]
>
> **Inversão de dependência** é virar a seta. Sem ela, a regra da lavanderia depende do PostgreSQL. Com ela, a regra **declara** o que precisa, em uma interface **sua**, e o código do PostgreSQL é que **obedece**.

> [!analogia] A tomada da parede
>
> A casa não é construída em volta **daquela** geladeira. A casa define a **tomada**, e quem quiser vender geladeira se vira para ter o plugue. Trocou de marca? A casa nem percebe. Se fosse o contrário, com a casa moldada à geladeira, trocar de marca pediria **pedreiro**.

```animacao
casa-e-geladeira-cs
```

## A seta errada

**Sem inverter**

```fluxo
FecharPedido -> PedidosNoPostgres
PedidosNoPostgres -> Npgsql
```

A classe com a regra dá `new PedidosNoPostgres()`. Para compilar a **regra**, é preciso o Npgsql. Para testá-la, um banco.

## A seta virada

**Invertida**

```fluxo
FecharPedido -> IPedidos
PedidosNoPostgres -> IPedidos
```

```csharp cancelar.cs
// --- quem monta: o único lugar que conhece todo mundo
IPedidos pedidos = args.Contains("--arquivo") ? new PedidosEmArquivo("pedidos.txt") : new PedidosNaMemoria();
pedidos.Gravar(new Pedido(7, "lavando"));
pedidos.Gravar(new Pedido(8, "entregue"));

var cancelar = new CancelarPedido(pedidos);
Console.WriteLine($"usando {pedidos.GetType().Name}");
Console.WriteLine(cancelar.Executar(7));
Console.WriteLine(cancelar.Executar(8));

// --- a regra, e a interface que ELA pede
record Pedido(int Id, string Situacao);

interface IPedidos { Pedido? Achar(int id); void Gravar(Pedido p); }

class CancelarPedido(IPedidos pedidos)
{
    public string Executar(int id)
    {
        if (pedidos.Achar(id) is not { } p) return "não existe";
        if (p.Situacao == "entregue") return "tarde demais: já foi entregue";
        pedidos.Gravar(p with { Situacao = "cancelado" });
        return "cancelado";
    }
}

// --- os detalhes, que obedecem à interface
class PedidosNaMemoria : IPedidos
{
    readonly Dictionary<int, Pedido> gavetas = [];
    public Pedido? Achar(int id) => gavetas.GetValueOrDefault(id);
    public void Gravar(Pedido p) => gavetas[p.Id] = p;
}

class PedidosEmArquivo(string caminho) : IPedidos
{
    Dictionary<int, Pedido> Ler() => !File.Exists(caminho) ? [] : File.ReadLines(caminho)
        .Select(l => l.Split(';')).ToDictionary(c => int.Parse(c[0]), c => new Pedido(int.Parse(c[0]), c[1]));
    public Pedido? Achar(int id) => Ler().GetValueOrDefault(id);
    public void Gravar(Pedido p)
    {
        var tudo = Ler(); tudo[p.Id] = p;
        File.WriteAllLines(caminho, tudo.Values.Select(x => $"{x.Id};{x.Situacao}"));
    }
}
```

```bash
dotnet run cancelar.cs
dotnet run cancelar.cs -- --arquivo
cat pedidos.txt
```

```text saída
usando PedidosNaMemoria
cancelado
tarde demais: já foi entregue
usando PedidosEmArquivo
cancelado
tarde demais: já foi entregue
7;cancelado
8;entregue
```

Trocamos onde os dados moram, e a classe `CancelarPedido` **não mudou uma letra**.

## Inversão, injeção e contêiner

Três palavras parecidas, três coisas:

| Nome | O que é |
| --- | --- |
| **Inversão** de dependência | O **desenho**: a seta aponta para a regra |
| **Injeção** de dependência | A **entrega**: a peça chega pelo construtor |
| **Contêiner** | A **ferramenta** que entrega sozinha: `builder.Services` |

Dá para injetar sem inverter: receber um `NpgsqlConnection` pronto pelo construtor é injeção, e a regra continua presa ao Npgsql.

## Onde mora a interface

Junto da **regra**. Se `IPedidos` fica no projeto do banco, a regra precisa referenciar o projeto do banco, e a seta voltou a ficar errada. A dica está também no vocabulário: `Achar(int id)` fala de pedidos; `ExecuteQuery(string sql)` fala de banco, e denuncia a origem.

## O que não precisa

- `List<T>`, `string`, `Math`, `JsonSerializer`: estáveis, não vão mudar sob os seus pés.
- Uma classe sua que só faz contas.
- Relógio e log: o .NET já traz `TimeProvider` e `ILogger`.

Inverta o que é **lento, externo ou pode ser trocado**: banco, fila, e-mail, pagamento.

> [!nao] Trocar de banco é raro
>
> "E se um dia mudarmos de banco?" Quase ninguém muda. O ganho de todo dia é outro: **testar a regra** em milissegundos, e lê-la sem SQL no meio.

> [!atencao] `new` é cola
>
> Dentro da regra, todo `new` de algo externo gruda os dois. Ao revisar código, procure por `new HttpClient`, `new SmtpClient` e `new …DbContext` no meio de um serviço.
