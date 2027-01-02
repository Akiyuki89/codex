> [!definicao]
>
> São três nomes para três coisas. **C#** é a linguagem em que você escreve. **.NET** é a plataforma que executa o programa e oferece peças prontas. **ASP.NET Core** é o conjunto de peças do .NET para responder a pedidos da internet.

> [!analogia] Receita, cozinha e delivery
>
> O **C#** é o idioma em que a receita está escrita. O **.NET** é a cozinha: fogão, geladeira, panelas e o cozinheiro que lê a receita e executa. O **ASP.NET Core** é o balcão de entregas da cozinha: recebe pedidos da rua, entrega o pacote certo e já chama o próximo. Uma receita sem cozinha não vira comida.

```animacao
receita-cozinha-e-entrega-cs
```

## O que cada um faz

| Nome | O que é | Exemplo |
| --- | --- | --- |
| C# | Linguagem | `int camisas = 4;` |
| .NET | Plataforma: executa e traz bibliotecas | Ler arquivo, fazer conta com datas, usar a rede |
| ASP.NET Core | Parte do .NET para a web | Responder `GET /pedidos/7` |
| EF Core | Biblioteca para banco de dados | Guardar o pedido em uma tabela |
| NuGet | Loja de pacotes | Baixar peças feitas por outras pessoas |

O .NET aceita outras linguagens também, como F# e Visual Basic. C# é a mais usada, com folga.

## SDK e runtime

Você vai ver esses dois nomes na hora de instalar:

- **Runtime** é quem executa programas prontos. É o que um servidor precisa.
- **SDK** é o kit completo: o runtime, o compilador e a ferramenta `dotnet`. É o que **você** precisa para programar.

```ramos
O que eu instalo?
Vou escrever programas -> SDK
Só vou rodar um programa pronto -> Runtime
Só vou rodar uma API pronta -> ASP.NET Core Runtime
```

## Os três na mesma página

Este programa usa a linguagem (C#), a plataforma (.NET) e a parte da web (ASP.NET Core) ao mesmo tempo:

```csharp balcao.cs
#:sdk Microsoft.NET.Sdk.Web

var app = WebApplication.Create(args);

app.MapGet("/", () => "Lavanderia da Rute, às ordens!");

app.Run();
```

A primeira linha pede as peças da web. Depois de rodar `dotnet run balcao.cs`, o programa fica esperando visitas. Em outra janela do terminal, faça uma:

```bash
curl -s localhost:5000
```

```text saída
Lavanderia da Rute, às ordens!
```

Você acabou de ver um servidor inteiro em três linhas. O módulo de ASP.NET Core explica cada uma delas.

> [!nao] "Programador .NET"
>
> Nas vagas, "desenvolvedor .NET" quase sempre quer dizer quem escreve C# e usa ASP.NET Core e EF Core. Não é uma quarta tecnologia.

> [!atencao] Cuidado com nomes velhos
>
> "ASP.NET" sem o *Core*, "Web Forms" e ".NET Framework" são da geração antiga, que só roda em Windows. Um curso com esses nomes ensina outra coisa. A história completa está em [.NET Framework, .NET Core e .NET](/conceitos/dotnet-framework-dotnet-core-e-dotnet-a-historia).
