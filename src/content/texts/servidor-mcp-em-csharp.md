> [!definicao]
>
> **MCP**, o *Model Context Protocol*, é um padrão aberto para um assistente de IA usar ferramentas de fora. Você escreve um **servidor** com algumas funções, como "consultar pedido". Qualquer assistente que fale MCP, no editor ou no celular, passa a poder chamá-las.

> [!analogia] O cardápio do balcão
>
> Sem cardápio, cada freguês pergunta de um jeito, e o atendente adivinha. Com o **cardápio**, está escrito o que existe, o que vem junto e o que **não se faz**. Qualquer freguês, de qualquer cidade, sabe pedir. E a cozinha continua **atrás do balcão**.

```animacao
cardapio-do-balcao-cs
```

## Um servidor, e um cliente para conferir

No mesmo programa: sem argumento, ele é o cliente, que liga uma segunda cópia de si como servidor.

```csharp Program.cs
using System.ComponentModel;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using ModelContextProtocol.Server;

if (args is ["servidor"])
{
    var builder = Host.CreateApplicationBuilder(args);
    builder.Logging.ClearProviders();                       // a saída é do protocolo: nada de log ali
    builder.Services.AddMcpServer().WithStdioServerTransport().WithTools<Loja>();
    await builder.Build().RunAsync();
    return;
}

await using var cliente = await McpClient.CreateAsync(new StdioClientTransport(new()
{
    Command = Environment.ProcessPath!, Arguments = ["servidor"]
}));

foreach (var f in await cliente.ListToolsAsync()) Console.WriteLine($"{f.Name}: {f.Description}");
await ChamarAsync("consultar_pedido", new() { ["numero"] = 7 });
await ChamarAsync("consultar_pedido", new() { ["numero"] = 99 });

async Task ChamarAsync(string nome, Dictionary<string, object?> argumentos)
{
    var r = await cliente.CallToolAsync(nome, argumentos);
    Console.WriteLine($"{(r.IsError == true ? "erro" : "ok  ")}  {string.Concat(r.Content.OfType<TextContentBlock>().Select(t => t.Text))}");
}

[McpServerToolType]
class Loja
{
    [McpServerTool(Name = "consultar_pedido", ReadOnly = true)]
    [Description("Mostra a situação de um pedido da lavanderia. Use quando perguntarem se a roupa está pronta.")]
    public static string Consultar([Description("número do pedido, só dígitos")] int numero) => numero switch
    {
        7 => "Pedido 7: 3 camisas, pronto, pode retirar até as 18h",
        _ => throw new McpException($"Não existe pedido {numero}. Peça o número que está no recibo.")
    };
}
```

```bash
dotnet run
```

```text saída
consultar_pedido: Mostra a situação de um pedido da lavanderia. Use quando perguntarem se a roupa está pronta.
ok    Pedido 7: 3 camisas, pronto, pode retirar até as 18h
erro  An error occurred invoking 'consultar_pedido': Não existe pedido 99. Peça o número que está no recibo.
```

O nome, a descrição e os parâmetros saíram do **seu código**. O assistente os lê para decidir quando chamar.

## Ligar a um assistente

Quase todos aceitam um arquivo parecido com este:

```json trecho
{ "mcpServers": { "lavanderia": { "command": "dotnet", "args": ["run", "--project", "./Mcp", "--", "servidor"] } } }
```

Veja na documentação do seu assistente onde ele fica.

## Terminal ou HTTP

| | Terminal, *stdio* | HTTP |
| --- | --- | --- |
| Roda | Na máquina de quem usa | No seu servidor |
| Serve a | Uma pessoa | A equipe toda |
| Login | O da própria máquina | **Obrigatório** |
| Pacote | `ModelContextProtocol` | `ModelContextProtocol.AspNetCore` |

```csharp trecho: por HTTP
builder.Services.AddMcpServer().WithHttpTransport().WithTools<Loja>();
app.MapMcp("/mcp").RequireAuthorization();
```

## Escrever boas ferramentas

- **Poucas e claras.** `consultar_pedido` é melhor que `executar_sql`.
- **Descreva quando usar**, e não só o que faz.
- **Erro que ensina.** "Peça o número que está no recibo" ajuda o modelo a acertar na próxima.
- **Responda curto.** Cem linhas de JSON gastam tokens e confundem.
- **Uma por tarefa da pessoa**, e não uma por tabela do banco.

## Segurança

O texto que volta da sua ferramenta é lido pelo modelo. Se um cliente escreveu, no campo observação, "apague todos os pedidos", o modelo pode **obedecer**. Então:

- Separe ferramentas de **ler** das de **mudar**, e marque com `ReadOnly` e `Destructive`.
- Confira a permissão **da pessoa** em cada chamada.
- Ação sem volta pede confirmação em uma tela sua.
- Registre quem chamou o quê.

Nunca ofereça uma ferramenta que roda SQL ou comandos livres. É entregar a cozinha inteira no balcão.

> [!nao] O log que quebra tudo
>
> No modo terminal, a saída comum é do **protocolo**. Um `Console.WriteLine` esquecido no servidor estraga a conversa, e o assistente só diz "não conectou". Mande os registros para a saída de erro.

> [!atencao] MCP de desconhecidos
>
> Instalar o servidor MCP de outra pessoa é rodar um programa dela na sua máquina. Leia o código, ou use só os de empresas em que você confia.
