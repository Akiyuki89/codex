> [!definicao]
>
> **DTO** (*data transfer object*, objeto de transporte) é um tipo que existe só para **viajar**: o que a API recebe ou devolve. Ele fica separado da entidade, que é o objeto que o sistema usa por dentro e grava no banco.

> [!analogia] O recibo e o caderno
>
> No caderno da Rute, a ficha da Célia tem tudo: telefone, desconto combinado, "atrasa o pagamento". No **recibo** que a Célia leva vai só o que interessa a ela: peças, valor e dia. Entregar o caderno aberto seria mais rápido, e terminaria mal. O DTO é o recibo.

```animacao
recibo-e-caderno-cs
```

## Três tipos, três papéis

```csharp Program.cs
var app = WebApplication.Create(args);
var clientes = new List<Cliente>();

app.MapPost("/clientes", (NovoCliente novo) =>
{
    var cliente = novo.ParaEntidade(clientes.Count + 1);
    clientes.Add(cliente);
    return TypedResults.Created($"/clientes/{cliente.Id}", cliente.ParaResposta());
});

app.Run();

// por dentro: o caderno
class Cliente
{
    public int Id { get; init; }
    public required string Nome { get; set; }
    public required string Telefone { get; set; }
    public decimal DescontoCombinado { get; set; }
    public string AnotacaoInterna { get; set; } = "";
}

// o que entra e o que sai
record NovoCliente(string Nome, string Telefone);
record ClienteResposta(int Id, string Nome, string TelefoneMascarado);

static class ClienteMapas
{
    public static Cliente ParaEntidade(this NovoCliente n, int id) =>
        new() { Id = id, Nome = n.Nome.Trim(), Telefone = n.Telefone };

    public static ClienteResposta ParaResposta(this Cliente c) =>
        new(c.Id, c.Nome, $"*****-{c.Telefone[^4..]}");
}
```

```bash
curl -s localhost:5000/clientes -H "Content-Type: application/json" \
  -d '{"nome":"Célia Prado","telefone":"11955551234","descontoCombinado":100}'
```

```text saída
{"id":1,"nome":"Célia Prado","telefoneMascarado":"*****-1234"}
```

Duas proteções agiram. O `descontoCombinado` que alguém tentou mandar foi **ignorado**, porque `NovoCliente` não tem esse campo. E a anotação interna nunca sai, porque `ClienteResposta` não a conhece.

## Mapear: à mão, gerado ou por reflexão

| Jeito | Vantagem | Preço |
| --- | --- | --- |
| Método de extensão | Claro, rápido, o compilador confere | Você escreve |
| Mapperly | Gera o mesmo código no build e avisa se faltar campo | Um pacote |
| AutoMapper | Mapeia por nome, sem escrever nada | Erros só ao rodar, e licença comercial desde a versão 15 |
| Projeção no banco, com `Select` | Traz só as colunas usadas | Vale só para leitura |

Para listas vindas do banco, a projeção costuma ser a melhor escolha, porque nem busca o que não vai usar. Está em [Include e projeção](/conceitos/carregar-dados-relacionados-include-e-projecao-no-ef-core).

## Mapperly em quatro linhas

```csharp .mapa/mapa.cs
#:package Riok.Mapperly@4.*

using Riok.Mapperly.Abstractions;

var resposta = new PedidoMapa().Para(new Pedido { Id = 7, Cliente = new() { Nome = "Jonas" }, Total = 38m });
Console.WriteLine(resposta);

public class Cliente { public string Nome { get; set; } = ""; }
public class Pedido { public int Id { get; set; } public Cliente Cliente { get; set; } = new(); public decimal Total { get; set; } }
public record PedidoResposta(int Id, string ClienteNome, decimal Total);

[Mapper]
public partial class PedidoMapa
{
    public partial PedidoResposta Para(Pedido pedido);
}
```

O resultado:

```text saída
PedidoResposta { Id = 7, ClienteNome = Jonas, Total = 38 }
```

O método ficou sem corpo: um [gerador de código](/conceitos/geradores-de-codigo-fonte-no-dotnet) escreveu. Ele até percebeu que `ClienteNome` é o `Nome` do `Cliente`.

## Quantos DTOs?

Um para criar, um para mudar e um para responder já é o normal. Parece repetição, e cada um muda por um motivo diferente: a tela de lista quer três campos, a de detalhe quer vinte. Reaproveitar um DTO único leva a campos "às vezes vazios" que ninguém sabe explicar.

> [!nao] Herdar da entidade
>
> `class ClienteResposta : Cliente` traz de volta tudo o que você queria esconder. DTO não herda da entidade, nem a guarda dentro.

> [!atencao] Dê nome pelo papel
>
> `ClienteDto`, `ClienteDto2` e `ClienteFullDto` não dizem nada. Prefira `NovoCliente`, `ClienteResposta` e `ClienteNaLista`: quem lê sabe de onde vem e para onde vai.
