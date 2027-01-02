> [!definicao]
>
> Um **dicionário de bolso**. Uma frase para cada termo, e o endereço de quem explica com calma.

> [!analogia] O caderno do estrangeiro
>
> Na primeira semana em outra cidade, você anota: "pão francês aqui é cacetinho". Na terceira, não olha mais.

## Onde o programa roda

| Termo | O que é |
| --- | --- |
| **.NET** | A plataforma: o que roda, a biblioteca e as ferramentas |
| **.NET Framework** | O antigo, só no Windows. Parou na 4.8.1 |
| **.NET Core** | O nome do novo, até a versão 3.1. Depois, só ".NET" |
| **.NET Standard** | Um acordo para uma biblioteca servir aos dois |
| **SDK** | O que você instala para **compilar** |
| **Runtime** | O que o servidor precisa para **rodar** |
| **CLR** | O motor que executa o programa |
| **BCL** | A biblioteca que já vem: textos, listas, arquivos, rede |
| **IL** | A língua intermediária que o compilador gera |
| **JIT** | Traduz o IL para a máquina, na hora |
| **AOT** | Traduz tudo **antes**, na publicação |
| **GC** | O coletor que libera a memória sem uso |
| **LTS e STS** | Suporte de três anos e de dois |
| **TFM** | O alvo do projeto: `net10.0` |
| **RID** | A máquina de destino: `linux-x64` |

## O projeto

| Termo | O que é |
| --- | --- |
| **Assembly** | O `.dll` ou `.exe` compilado |
| **Solution**, `.slnx` | O arquivo que junta projetos |
| **`.csproj`** | A receita de um projeto |
| **MSBuild** | Quem lê a receita e compila |
| **Roslyn** | O compilador do C# |
| **NuGet** | A loja de pacotes |
| **Analisador** | Regra que avisa enquanto você digita |
| **Source generator** | Código que escreve código, ao compilar |

## A linguagem

| Termo | O que é |
| --- | --- |
| **Delegate** | Uma variável que guarda uma função |
| **Lambda** | Uma função sem nome: `x => x * 2` |
| **LINQ** | Consultar coleções com frases |
| **Boxing** | Embrulhar um valor em um objeto. Custa memória |
| **Reflection** | O programa olhar para os próprios tipos |
| **Atributo** | Uma etiqueta: `[Required]` |
| **Nullable** | Pode não ter valor: `int?` |
| **POCO** | Uma classe comum, sem nada especial |

## ASP.NET Core

| Termo | O que é |
| --- | --- |
| **Kestrel** | O servidor web que vem dentro |
| **Middleware** | Uma peça da fila por onde o pedido passa |
| **Minimal API** | Rotas em poucas linhas |
| **Controller** | Rotas juntas em uma classe |
| **DI** | Receber o que precisa, em vez de criar |
| **Model binding** | Do pedido para os parâmetros |
| **Razor** | HTML com C# dentro |
| **Blazor** | Telas interativas em C# |
| **SignalR** | O servidor fala com o navegador na hora |
| **ProblemDetails** | O formato padrão de um erro |
| **Hosted service** | Trabalho de fundo dentro do programa |
| **Aspire** | Liga a API, o banco e a fila na sua máquina |
| **YARP** | Um proxy reverso escrito em .NET |

## Dados e arquitetura

| Termo | O que é |
| --- | --- |
| **ORM** | Traduz objetos em tabelas |
| **DbContext** | A conversa com o banco, no EF Core |
| **Migração** | Um passo de mudança do banco, em código |
| **DTO** | O objeto que entra ou sai da API |
| **Entidade** | Tem identidade: o pedido 7 é sempre o 7 |
| **Objeto de valor** | Vale pelo conteúdo: R$ 10 |
| **Agregado** | O grupo que muda junto |
| **CQRS** | Um caminho para ler, outro para gravar |
| **Outbox** | O aviso gravado junto com o pedido |
| **Idempotente** | Fazer duas vezes dá no mesmo que uma |

## Nomes parecidos

| Não confunda | |
| --- | --- |
| **ASP** e **ASP.NET** | O primeiro é de 1996, outra coisa |
| **EF6** e **EF Core 6** | O antigo, e o novo na versão 6 |
| **Azure Functions** e `Func<>` | Um serviço de nuvem, e um tipo |
| **Visual Studio** e **VS Code** | Dois programas diferentes |

> [!nao] Ouviu uma que não está aqui?
>
> Anote, e pergunte no mesmo dia. Ninguém acha estranho na primeira semana. No sexto mês, a vergonha é maior.

> [!atencao] Sigla não é saber
>
> Trocar "a fila" por "message broker" não deixa a explicação melhor. Fale a palavra que a outra pessoa entende.
