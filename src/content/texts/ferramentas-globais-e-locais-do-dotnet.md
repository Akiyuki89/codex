> [!definicao]
>
> Uma **ferramenta do .NET** é um programa de terminal entregue como [pacote NuGet](/conceitos/nuget-usar-pacotes-no-dotnet). Você instala com `dotnet tool install`. Pode ser **global**, para usar em qualquer pasta, ou **local**, anotada dentro de um projeto.

> [!analogia] A furadeira de casa e a da obra
>
> Em casa, você tem uma furadeira **sua**, na gaveta, e usa quando quer. Na obra é diferente: há uma lista na parede, "**furadeira modelo 3, broca 8**". Quem chega pega exatamente aquela. Se cada pedreiro trouxesse a de casa, um furo sairia com 8 e o outro com 10. E, para um furo só na vida, ninguém compra: pede **emprestada**, usa e devolve.

```animacao
furadeira-da-obra-cs
```

## Fazer uma para ter o que instalar

Ferramentas conhecidas são o `dotnet-ef`, do [EF Core](/conceitos/migrations-no-ef-core), e as de diagnóstico. Para ver tudo por dentro, vamos criar a nossa. Ela imprime a etiqueta de um cesto:

```csharp Etiqueta/Program.cs
string nome = args.Length > 0 ? args[0] : "sem nome";
Console.WriteLine($"+{new string('-', nome.Length + 2)}+");
Console.WriteLine($"| {nome} |");
Console.WriteLine($"+{new string('-', nome.Length + 2)}+");
```

```xml Etiqueta/Etiqueta.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <PackAsTool>true</PackAsTool>
    <ToolCommandName>etiqueta</ToolCommandName>
    <PackageId>Lavanderia.Etiqueta</PackageId>
    <Version>1.0.0</Version>
  </PropertyGroup>
</Project>
```

Duas linhas fazem de um programa comum uma ferramenta: `PackAsTool` e `ToolCommandName`. O resto é como em [criar um pacote](/conceitos/criar-e-publicar-um-pacote-nuget-no-dotnet):

```bash
dotnet pack Etiqueta -o pacotes
```

## Local: a lista na parede da obra

Dentro do projeto, crie a lista e instale:

```bash
dotnet new tool-manifest
dotnet tool install Lavanderia.Etiqueta --add-source ../pacotes
dotnet etiqueta Célia
```

```text saída
You can invoke the tool from this directory using the following commands: 'dotnet tool run etiqueta' or 'dotnet etiqueta'.
Tool 'lavanderia.etiqueta' (version '1.0.0') was successfully installed. Entry is added to the manifest file dotnet-tools.json.
+-------+
| Célia |
+-------+
```

Para uma ferramenta do nuget.org, o `--add-source` não é necessário. Aqui a loja é uma pasta.

A lista ficou em um arquivo do projeto:

```bash
cat dotnet-tools.json
```

```json resposta
{
  "version": 1,
  "isRoot": true,
  "tools": {
    "lavanderia.etiqueta": {
      "version": "1.0.0",
      "commands": [
        "etiqueta"
      ],
      "rollForward": false
    }
  }
}
```

Ele vai para o Git. Quem baixar o código roda um comando só e fica com as **mesmas versões**:

```bash
dotnet tool restore
```

```text saída
Tool 'lavanderia.etiqueta' (version '1.0.0') was restored. Available commands: etiqueta

Restore was successful.
```

Em versões anteriores do SDK, o arquivo ficava em uma pasta `.config`. Os dois lugares funcionam.

## Global: a da sua gaveta

```bash
dotnet tool install --global Lavanderia.Etiqueta --add-source pacotes
etiqueta Beto
dotnet tool uninstall --global Lavanderia.Etiqueta
```

```text saída
You can invoke the tool using the following command: etiqueta
Tool 'lavanderia.etiqueta' (version '1.0.0') was successfully installed.
+------+
| Beto |
+------+
Tool 'lavanderia.etiqueta' (version '1.0.0') was successfully uninstalled.
```

A global se chama pelo nome, sem `dotnet` na frente, de qualquer pasta. Ela mora em `.dotnet/tools`, na pasta da sua conta. Se o terminal disser que não conhece o comando, essa pasta não está no `PATH`, a lista de lugares onde o sistema procura programas. Abrir um terminal novo costuma resolver.

## Emprestada: dnx

Desde o .NET 10, dá para rodar uma ferramenta **sem instalar**:

```bash
dnx Lavanderia.Etiqueta --add-source pacotes --yes Ângela
```

```text saída
+--------+
| Ângela |
+--------+
```

Ele baixa, roda e não deixa nada na lista. O `--yes` responde à pergunta "posso baixar?". Se o projeto tem aquela ferramenta na lista local, o `dnx` usa a versão dela.

## Qual dos três

| | Global | Local | `dnx` |
| --- | --- | --- | --- |
| Vale para | Sua conta | Um projeto | Uma vez |
| Versão | A que você instalou | A do arquivo, igual para todos | A mais nova, ou a que você pedir |
| Chama-se | `etiqueta` | `dotnet etiqueta` | `dnx Lavanderia.Etiqueta` |
| Vai para o Git | Não | Sim | Não |

```ramos
Onde instalo?
O projeto precisa dela para montar ou testar -> Local
O servidor de integração contínua vai usar -> Local, com dotnet tool restore
É para mim, em qualquer pasta -> Global
Quero só experimentar -> dnx
```

Alguns nomes que você vai encontrar: `dotnet-ef` (banco), `dotnet-counters`, `dotnet-trace` e `dotnet-dump` ([diagnóstico](/conceitos/diagnostico-dotnet-counters-dump-e-trace)), `dotnet-reportgenerator-globaltool` ([cobertura de testes](/conceitos/cobertura-e-testes-de-mutacao-em-dotnet)) e `dotnet-stryker` (mutação).

> [!nao] Atualizar e listar
>
> `dotnet tool list` mostra as do projeto, e `dotnet tool list -g`, as da conta. `dotnet tool update` sobe a versão. Uma ferramenta feita para um .NET que você não tem pode pedir `--allow-roll-forward` na instalação.

> [!atencao] Ferramenta é programa de estranho
>
> Ela roda com as suas permissões, e o `dnx` torna muito curto o caminho entre ler um nome em um fórum e executá-lo. Confira o nome, o dono e a página no nuget.org antes do primeiro `--yes`. Uma letra trocada pode ser outra ferramenta.
