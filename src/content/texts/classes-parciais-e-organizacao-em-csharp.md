> [!definicao]
>
> Uma classe **partial** (parcial) tem o código repartido em dois ou mais arquivos. Na compilação, as partes viram uma classe só. Já o **namespace** é o "sobrenome" dos tipos: separa em grupos e evita confusão entre nomes iguais.

> [!analogia] O livro em dois volumes
>
> Um romance grande sai em **dois volumes**. São dois objetos na estante, e a história é uma: a personagem do volume 1 continua viva no volume 2. Um detalhe útil: a editora pode reimprimir o volume 2 sem tocar no 1. É assim que uma classe parcial convive com uma ferramenta. Ela **reescreve** o volume dela, e o seu fica intacto.

```animacao
livro-em-dois-volumes-cs
```

## Duas partes, uma classe

Agora precisamos de mais de um arquivo, então vamos de projeto. Crie uma pasta com o `Loja.csproj`:

```xml Loja.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
```

O primeiro volume:

```csharp Pedido.cs
namespace Lavanderia.Pedidos;

public partial class Pedido
{
    public required string Cliente { get; init; }
    public int Pecas { get; set; }
}
```

O segundo:

```csharp Pedido.Contas.cs
namespace Lavanderia.Pedidos;

public partial class Pedido
{
    public decimal Total => Pecas * 9.50m;
}
```

E quem usa nem percebe a divisão:

```csharp Program.cs
using Lavanderia.Pedidos;

Pedido p = new() { Cliente = "Célia", Pecas = 4 };
Console.WriteLine($"{p.Cliente}: {p.Total}");
```

```bash
dotnet run
```

```text saída
Célia: 38,00
```

`Total`, em um arquivo, usa `Pecas`, que está no outro. As partes têm de estar no **mesmo projeto**, no mesmo namespace e com a palavra `partial` em todas.

## Para que serve de verdade

```ramos
Vale dividir a classe?
Uma ferramenta gera uma das partes -> Sim. É o motivo principal
A classe ficou grande demais -> Não. Ela quer virar duas classes
Duas pessoas editam o mesmo arquivo -> Não. O Git resolve, e a classe talvez esteja grande
```

Ferramentas que geram código aparecem bastante no .NET: [expressões regulares](/conceitos/expressoes-regulares-em-csharp) com `[GeneratedRegex]`, [JSON sem reflexão](/conceitos/json-sem-reflexao-geradores-de-codigo-em-csharp) e telas. Você escreve `partial` e a assinatura, e a ferramenta escreve o resto.

## Namespace: o sobrenome

`namespace Lavanderia.Pedidos;` no alto do arquivo põe tudo o que vem abaixo nesse grupo. O nome completo da classe é `Lavanderia.Pedidos.Pedido`.

Quem está em outro grupo tem duas opções: escrever o nome completo, ou abrir o grupo com `using`, como fez o `Program.cs`.

E `Console`, que nunca pediu `using`? Ele mora em `System`, que o projeto abre sozinho por causa do `ImplicitUsings`. Para abrir um grupo seu em **todos** os arquivos, há o `global using`:

```csharp
global using Lavanderia.Pedidos;
```

Costuma ficar em um arquivo à parte, `Usings.cs`.

## Arrumar os arquivos

O costume no C# é **um tipo por arquivo**, com o nome do tipo, e pastas que repetem o namespace:

```arvore
Lavanderia/
├── Lavanderia.csproj
├── Program.cs
├── Pedidos/
│   ├── Pedido.cs
│   └── Peca.cs
├── Clientes/
│   └── Cliente.cs
└── Maquinas/
    └── Lavadora.cs
```

| Pasta | Namespace |
| --- | --- |
| `Pedidos/` | `Lavanderia.Pedidos` |
| `Clientes/` | `Lavanderia.Clientes` |

Separe por **assunto** (pedidos, clientes), e não por espécie (classes, interfaces, enums). Quem vai mexer em pedidos encontra tudo junto.

Uma exceção aceita: tipos pequenos que só existem por causa de outro podem morar no mesmo arquivo.

## Nomes iguais

Se dois grupos têm um `Pedido`, dê um apelido a um deles:

```csharp
using PedidoAntigo = Sistema2010.Pedido;
```

> [!nao] Classe dentro de classe
>
> Dá para declarar uma classe **dentro** de outra. Serve para um detalhe que ninguém de fora deve usar, geralmente com `private`. Para todo o resto, arquivo próprio.

> [!atencao] Partes com regiões
>
> Alguns sistemas antigos repartem uma classe de cinco mil linhas em `Pedido.1.cs`, `Pedido.2.cs`, `Pedido.3.cs`. Repartir o arquivo não reparte o problema: ela continua fazendo coisas demais, e agora é preciso abrir três abas para entender. Separe a **responsabilidade**, com [composição](/conceitos/composicao-em-vez-de-heranca-em-csharp).
