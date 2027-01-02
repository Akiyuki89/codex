> [!definicao]
>
> Um **caso de uso** é uma ação completa do sistema, escrita em **uma classe**: fechar pedido, cancelar, agendar coleta. A lista de arquivos vira a lista do que o sistema **faz**.

> [!analogia] A receita no fichário
>
> No fichário da cozinha, cada **receita** é uma ficha. A ficha diz os ingredientes e os passos, em ordem. Não diz **quem** pediu o bolo, se foi pelo telefone ou no balcão. E não ensina a acender o forno: isso é do fogão. Quem abre o fichário sabe, em um minuto, tudo o que aquela cozinha prepara.

```animacao
fichario-de-receitas-cs
```

## A anatomia

```csharp agendar.cs
var agenda = new AgendaNaMemoria();
var caso = new AgendarColeta(agenda, TimeProvider.System);

var amanha = DateOnly.FromDateTime(DateTime.Today.AddDays(1));
foreach (var pedido in new AgendarColeta.Pedido[]
{
    new("Ana", amanha), new("Davi", amanha), new("Rui", amanha), new("Bia", amanha.AddDays(-5)),
})
    Console.WriteLine($"{pedido.Cliente}: {await caso.ExecutarAsync(pedido)}");

public class AgendarColeta(IAgenda agenda, TimeProvider relogio)
{
    public record Pedido(string Cliente, DateOnly Dia);   // o que entra
    public enum Resposta { Agendada, DiaCheio, DiaPassado }   // o que pode sair
    const int PorDia = 2;

    public async Task<Resposta> ExecutarAsync(Pedido pedido, CancellationToken cancelar = default)
    {
        var hoje = DateOnly.FromDateTime(relogio.GetLocalNow().Date);
        if (pedido.Dia < hoje) return Resposta.DiaPassado;

        if (await agenda.QuantasEmAsync(pedido.Dia, cancelar) >= PorDia) return Resposta.DiaCheio;

        await agenda.MarcarAsync(pedido.Cliente, pedido.Dia, cancelar);
        return Resposta.Agendada;
    }
}

public interface IAgenda
{
    Task<int> QuantasEmAsync(DateOnly dia, CancellationToken cancelar);
    Task MarcarAsync(string cliente, DateOnly dia, CancellationToken cancelar);
}

class AgendaNaMemoria : IAgenda
{
    readonly List<(string, DateOnly Dia)> marcadas = [];
    public Task<int> QuantasEmAsync(DateOnly d, CancellationToken c) => Task.FromResult(marcadas.Count(m => m.Dia == d));
    public Task MarcarAsync(string q, DateOnly d, CancellationToken c) { marcadas.Add((q, d)); return Task.CompletedTask; }
}
```

```bash
dotnet run agendar.cs
```

```text saída
Ana: Agendada
Davi: Agendada
Rui: DiaCheio
Bia: DiaPassado
```

A **entrada**, a **saída** e as **dependências** estão no alto do arquivo. Quem lê essas linhas já sabe metade.

## O que fica e o que não fica

| No caso de uso | Fora dele |
| --- | --- |
| A ordem: buscar, decidir, salvar, avisar | Ler o JSON e devolver 404 |
| Perguntar ao relógio, à agenda | SQL |
| Abrir a transação | Regra que é do próprio pedido: essa fica **no pedido** |
| Checar se a pessoa pode, quando depende do dado | Ler o cookie ou o token |

Um bom caso de uso é quase chato: dez a trinta linhas, sem contas difíceis. As contas moram no domínio.

## Várias portas, uma receita

```csharp trecho
app.MapPost("/coletas", async (AgendarColeta.Pedido p, AgendarColeta caso) => (await caso.ExecutarAsync(p)) switch { … });

public class LerFila(IServiceScopeFactory escopos) : BackgroundService { /* chama o mesmo AgendarColeta */ }

[Fact] public async Task Terceira_do_dia_e_recusada() { /* chama o mesmo AgendarColeta */ }
```

## Registrar todos de uma vez

```csharp trecho de Program.cs
foreach (var tipo in typeof(AgendarColeta).Assembly.GetTypes().Where(t => t.Namespace == "Lavanderia.Aplicacao.CasosDeUso" && !t.IsNested))
    builder.Services.AddScoped(tipo);
```

Ou uma linha para cada, à vista. Até uns vinte, prefira à vista.

## Interface para cada um?

`IAgendarColeta` com uma só implementação não ajuda ninguém. Registre a classe. Se um dia quiser embrulhar **todos** com log e validação, aí sim vale uma interface comum, como no [pipeline](/conceitos/pipeline-de-comportamentos-no-dotnet).

> [!nao] Um chamando o outro
>
> `FecharPedido` chama `EnviarAviso`, que chama `AtualizarCliente`… Logo há três transações e ninguém sabe quem salva. O que é comum aos dois desce para o domínio ou para um serviço. O que é consequência vira [evento](/conceitos/observer-e-eventos-de-dominio-em-csharp).

> [!atencao] O nome é do negócio
>
> `ProcessarDados` não diz nada. Pergunte à Rute como **ela** chama aquilo. "Dar baixa"? Então `DarBaixa`.
