> [!definicao]
>
> O seu serviço manda mensagem para o celular do cliente. No teste, você **não quer mandar** uma mensagem de verdade. Um **dublê** entra no lugar: tem a mesma forma, responde o que você combinou e anota o que pediram a ele.

> [!analogia] O dublê do filme
>
> O ator não pula do prédio. Entra um **dublê** com a mesma roupa. Para a câmera, é igual. Você decide se ele cai bem ou mal, e pode perguntar depois: "quantas vezes pulou?". Mas ninguém troca o **elenco inteiro** por dublês: aí já não é o filme.

```animacao
duble-do-filme-cs
```

## Um aviso sem mandar mensagem

```csharp Entregas.cs
public interface IMensageiro { Task EnviarAsync(string telefone, string texto); }
public interface IPedidos { Task<Pedido?> AcharAsync(int id); }
public record Pedido(int Id, string Telefone, bool Pronto);

public class AvisarRetirada(IPedidos pedidos, IMensageiro mensageiro)
{
    public async Task<bool> ExecutarAsync(int id)
    {
        if (await pedidos.AcharAsync(id) is not { Pronto: true } pedido) return false;

        await mensageiro.EnviarAsync(pedido.Telefone, $"Seu pedido {pedido.Id} está pronto.");
        return true;
    }
}
```

```csharp AvisarRetiradaTestes.cs
using NSubstitute;
using NSubstitute.ExceptionExtensions;

public class AvisarRetiradaTestes
{
    readonly IPedidos pedidos = Substitute.For<IPedidos>();
    readonly IMensageiro mensageiro = Substitute.For<IMensageiro>();
    AvisarRetirada Caso => new(pedidos, mensageiro);

    [Fact]
    public async Task Avisa_quando_esta_pronto()
    {
        pedidos.AcharAsync(7).Returns(new Pedido(7, "1111", Pronto: true));

        Assert.True(await Caso.ExecutarAsync(7));
        await mensageiro.Received(1).EnviarAsync("1111", Arg.Is<string>(t => t.Contains("7")));
    }

    [Fact]
    public async Task Nao_incomoda_quando_ainda_lava()
    {
        pedidos.AcharAsync(7).Returns(new Pedido(7, "1111", Pronto: false));

        Assert.False(await Caso.ExecutarAsync(7));
        await mensageiro.DidNotReceiveWithAnyArgs().EnviarAsync(default!, default!);
    }

    [Fact]
    public async Task Deixa_passar_a_falha_do_mensageiro()
    {
        pedidos.AcharAsync(7).Returns(new Pedido(7, "1111", Pronto: true));
        mensageiro.EnviarAsync(default!, default!).ThrowsAsyncForAnyArgs(new TimeoutException());

        await Assert.ThrowsAsync<TimeoutException>(() => Caso.ExecutarAsync(7));
    }
}
```

O resultado:

```text saída
passed AvisarRetiradaTestes.Avisa_quando_esta_pronto
passed AvisarRetiradaTestes.Deixa_passar_a_falha_do_mensageiro
passed AvisarRetiradaTestes.Nao_incomoda_quando_ainda_lava
Test run summary: Passed!
  total: 3
  failed: 0
  succeeded: 3
```

O terceiro caso, a operadora fora do ar, seria muito difícil de provocar com o serviço de verdade.

## O mesmo no Moq

```csharp trecho
var pedidos = new Mock<IPedidos>();
pedidos.Setup(p => p.AcharAsync(7)).ReturnsAsync(new Pedido(7, "1111", true));

var caso = new AvisarRetirada(pedidos.Object, mensageiro.Object);   // repare no .Object
mensageiro.Verify(m => m.EnviarAsync("1111", It.IsAny<string>()), Times.Once);
```

O Moq é mais antigo, e você o encontrará em muitos projetos. Os dois fazem o mesmo. Em 2023, uma versão dele coletou dados de quem compilava, o que foi removido logo depois e levou várias equipes ao NSubstitute.

## Os tipos, com nome

| Nome | Faz |
| --- | --- |
| *Stub* | Responde o que você combinou |
| *Mock* | Além disso, anota as chamadas, para conferir |
| *Fake* | Funciona de verdade, de um jeito simplificado, como uma lista no lugar do banco |

## Um fake à mão

```csharp trecho
class MensageiroDeMentira : IMensageiro
{
    public List<(string Telefone, string Texto)> Enviadas { get; } = [];
    public Task EnviarAsync(string telefone, string texto) { Enviadas.Add((telefone, texto)); return Task.CompletedTask; }
}
```

Cinco linhas, serve para todos os testes, e a conferência fica natural: `Assert.Single(mensageiro.Enviadas)`. Quando o mesmo dublê aparece em dez arquivos, essa forma ganha.

## O que substituir

```ramos
Esta dependência merece um dublê?
Rede, e-mail, pagamento -> Sim
Relógio e sorteio -> Sim, com as peças próprias do .NET
Banco de dados -> Melhor testar com um de verdade
Uma classe sua, só de contas -> Não. Use a própria
DbContext do EF Core -> Não. O dublê não traduz LINQ nem conhece as regras do banco
```

> [!nao] Teste que copia o código
>
> Se o teste diz "chame A, depois B, depois C com estes valores", ele repete a implementação. Qualquer melhoria o quebra, e nenhum erro de verdade é pego. Confira **o que mudou no mundo**, e não cada passo.

> [!atencao] Difícil de montar é um recado
>
> Precisou de sete dublês para testar uma classe? O teste está dizendo que ela faz coisas demais. Veja [responsabilidade única](/conceitos/responsabilidade-unica-em-csharp).
