> [!definicao]
>
> O **domínio** é a parte do código que a Rute entenderia se alguém lesse em voz alta. Não há banco, nem JSON, nem internet. Só as regras da lavanderia, em classes que **não deixam** ninguém quebrá-las.

> [!analogia] A máquina que não liga aberta
>
> A lavadora tem uma trava: com a porta aberta, **não gira**. Não há aviso na parede pedindo cuidado, nem um funcionário vigiando. A regra está dentro da máquina, e vale de madrugada, com qualquer pessoa.

```animacao
trava-da-porta-cs
```

## O dinheiro

```csharp Dominio/Dinheiro.cs
public readonly record struct Dinheiro
{
    public decimal Valor { get; }

    public Dinheiro(decimal valor)
    {
        if (valor != decimal.Round(valor, 2)) throw new ArgumentException($"{valor} tem fração de centavo");
        Valor = valor;
    }

    public static Dinheiro operator +(Dinheiro a, Dinheiro b) => new(a.Valor + b.Valor);
    public static Dinheiro operator -(Dinheiro a, Dinheiro b) => new(a.Valor - b.Valor);
    public static Dinheiro operator *(Dinheiro a, int vezes) => new(a.Valor * vezes);

    // a segunda parte é o que sobrou: as duas somam o total, sempre
    public (Dinheiro Parte, Dinheiro Resto) Repartir(decimal porcento)
    {
        var parte = new Dinheiro(decimal.Round(Valor * porcento / 100, 2));
        return (parte, this - parte);
    }
}
```

O `Repartir` é a resposta ao centavo que some. Ele calcula **uma** parte, e a outra é **o que sobrou**. As duas somam o total, qualquer que seja a porcentagem.

Veja o erro comum, arredondando as duas:

```csharp centavo.cs
var total = 0.05m;
var rede = decimal.Round(total * 10 / 100, 2);
var loja = decimal.Round(total * 90 / 100, 2);
Console.WriteLine($"{total} virou {rede} + {loja} = {rede + loja}");
```

O resultado:

```text saída
0,05 virou 0,00 + 0,04 = 0,04
```

Um centavo evaporou. Em trezentos mil pedidos, a Rute liga perguntando.

## Falha que se espera

Horário cheio não é um acidente: acontece todo sábado. Por isso ele volta como **resposta**, e a exceção fica para o que ninguém esperava.

```csharp Dominio/Resultado.cs
public sealed record Falha(string Codigo, string Texto);

public readonly struct Resultado<T> where T : class
{
    readonly T? _valor;
    public Falha? Falha { get; }

    Resultado(T? valor, Falha? falha) => (_valor, Falha) = (valor, falha);

    public T Valor => _valor ?? throw new InvalidOperationException($"não deu certo: {Falha?.Codigo}");

    public static implicit operator Resultado<T>(T valor) => new(valor, null);
    public static implicit operator Resultado<T>(Falha falha) => new(null, falha);
}
```

Os dois `implicit operator` deixam escrever `return pedido;` ou `return new Falha(…);`, sem cerimônia.

## O pedido

Ninguém de fora cria um `Pedido` com `new`, nem muda o `Estado`. Só há três portas: reservar, avançar e cancelar.

```csharp Dominio/Pedido.cs (parte)
public static Resultado<Pedido> Reservar(
    int unidade, string cliente, string chave, DateTimeOffset janela, IReadOnlyList<Peca> pecas, DateTimeOffset agora)
{
    var quantas = pecas.Sum(p => p.Quantas);
    if (quantas is < 1 or > MaximoDePecas) return new Falha("quantidade", $"de 1 a {MaximoDePecas} peças por pedido");
    if (janela < agora.AddMinutes(30)) return new Falha("janela-fechada", "escolha um horário com meia hora de folga");
    if (janela > agora.AddDays(14)) return new Falha("longe-demais", "a agenda abre com 14 dias");

    var total = pecas.Aggregate(new Dinheiro(0), (soma, p) => soma + p.Cada * p.Quantas);
    var (rede, loja) = total.Repartir(PorcentoDaRede);
    var pedido = new Pedido
    {
        Id = Guid.CreateVersion7(agora), Unidade = unidade, Cliente = cliente, Chave = chave, Janela = janela,
        Total = total, ParteDaRede = rede, ParteDaLoja = loja
    };
    pedido._pecas.AddRange(pecas);
    pedido._fatos.Add(new PedidoReservado(pedido.Id, cliente, unidade, janela));
    return pedido;
}
```

```csharp Dominio/Pedido.cs (continuação)
public Resultado<Pedido> Avancar()
{
    if (Estado is Estado.Entregue or Estado.Cancelado) return new Falha("terminado", $"o pedido já está {Estado}");
    Estado++;
    if (Estado is Estado.Pronto) _fatos.Add(new PedidoPronto(Id, Cliente, Unidade));
    return this;
}
```

O construtor é privado. Se você tem um `Pedido` na mão, ele **passou** por todas as regras.

## Os estados

**A vida de um pedido**

```fluxo
Reservado -> Lavando -> Pronto -> Entregue
```

`Cancelado` só se alcança a partir de `Reservado`, e até duas horas antes.

## Anotar o que aconteceu

Quando a roupa fica pronta, alguém precisa avisar a Ana. O pedido não manda mensagem: ele **anota o fato**, e segue a vida.

```csharp Dominio/Fatos.cs
public interface IFato;
public sealed record PedidoReservado(Guid Pedido, string Cliente, int Unidade, DateTimeOffset Janela) : IFato;
public sealed record PedidoPronto(Guid Pedido, string Cliente, int Unidade) : IFato;
public sealed record PedidoCancelado(Guid Pedido, string Cliente, int Unidade, DateTimeOffset Janela) : IFato;
```

Quem recolhe e entrega é assunto da [página da fila](/conceitos/lavanderia-em-rede-outbox-fila-e-avisos). O nome está no passado, porque um fato não se recusa.

## Testar sem ligar nada

Como não há banco, estes testes rodam em milésimos de segundo:

```csharp Testes/DominioTestes.cs (parte)
public void Entregue_e_o_fim()
{
    var p = Reservar(Agora.AddHours(3), Camisa).Valor;
    for (var i = 0; i < 3; i++) Assert.Null(p.Avancar().Falha);
    Assert.Equal(Estado.Entregue, p.Estado);
    Assert.Equal("terminado", p.Avancar().Falha?.Codigo);
}
```

> [!nao] O teste que não via
>
> A primeira versão do teste do centavo usava só os 6,5% da rede. Estragamos o `Repartir` de propósito, e ele **passou**: com essa porcentagem, os dois arredondamentos se compensam por coincidência. Com 10%, não. Hoje ele testa três porcentagens. Um teste só prova algo depois que você o viu falhar.

> [!atencao] Regra que precisa do banco
>
> "Há vaga às dez?" não mora aqui. O domínio não sabe o que os outros estão fazendo agora. Quem sabe, com certeza, é o banco, e é a [próxima página](/conceitos/lavanderia-em-rede-banco-concorrencia-e-dinheiro).
