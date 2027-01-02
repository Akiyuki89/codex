> [!definicao]
>
> Uma **biblioteca de classes** é um projeto que **não roda sozinho**. Ele produz uma [.dll](/conceitos/assemblies-e-carregamento-no-dotnet) com classes que outros projetos usam. As regras da lavanderia, usadas pela API e pelo programa do balcão, são um bom exemplo.

> [!analogia] O molho no vidro
>
> Domingo, você faz uma panela grande de **molho de tomate** e guarda em vidros. Ninguém janta um vidro de molho. Ele entra na macarronada, na pizza, no escondidinho. A receita do refogado **não está no rótulo**: lá só diz "molho de tomate, 500 g". Assim, você pode trocar o tipo de cebola na próxima leva sem avisar ninguém. Só não pode, de surpresa, entregar doce de goiaba com o mesmo rótulo.

```animacao
molho-no-vidro-cs
```

## Criar e usar

```bash
dotnet new classlib -o Regras
dotnet new console -o Balcao
dotnet reference add Regras --project Balcao
```

A ficha da biblioteca é igual à de um programa, **sem** a linha `OutputType`:

```bash
cat Regras/Regras.csproj
```

```xml resposta
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

Apague o `Class1.cs` que vem no modelo e escreva a tabela de preços:

```csharp Regras/Tabela.cs
namespace Regras;

public static class Tabela
{
    public static decimal Total(int pecas) => pecas * Desconto.Aplicar(9.50m, pecas);
}

internal static class Desconto
{
    internal static decimal Aplicar(decimal preco, int pecas) => pecas >= 10 ? preco * 0.9m : preco;
}
```

```csharp Balcao/Program.cs
using Regras;

Console.WriteLine($"{Tabela.Total(4):N2}");
Console.WriteLine($"{Tabela.Total(10):N2}");
```

```bash
dotnet run --project Balcao
```

```text saída
38,00
85,50
```

Rodar a biblioteca, em vez do programa, não funciona:

```bash
dotnet run --project Regras
```

```text saída
Unable to proceed with project 'Regras/Regras.csproj'.
Ensure you have a runnable project type.
```

## O rótulo e a receita

`Tabela` é `public`: está no rótulo. `Desconto` é `internal`: só existe dentro do vidro. Se o balcão tentar usá-lo:

```csharp Balcao/Program.cs
Console.WriteLine(Regras.Desconto.Aplicar(9.50m, 10));
```

O resultado:

```text saída
Balcao/Program.cs(1,26): error CS0122: 'Desconto' is inaccessible due to its protection level 
```

Essa parede é o valor da biblioteca. Tudo o que é `public` alguém vai usar, e mudar depois quebra o código dos outros. O que é `internal` você muda quando quiser. Veja a lista completa em [modificadores de acesso](/conceitos/modificadores-de-acesso-em-csharp).

Uma classe sem nada escrito já é `internal`. Deixe assim, e abra só o necessário.

## Uma janelinha para os testes

Os testes moram em outro projeto e às vezes precisam ver o lado de dentro. Uma linha abre só para eles:

```xml
<ItemGroup>
  <InternalsVisibleTo Include="Regras.Testes" />
</ItemGroup>
```

## Para qual .NET

Um programa escolhe **uma** versão do .NET. Uma biblioteca usada por gente diferente pode escolher **várias**. O nome da etiqueta ganha um `s`:

```xml Etiquetas/Etiquetas.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFrameworks>netstandard2.0;net10.0</TargetFrameworks>
    <LangVersion>latest</LangVersion>
  </PropertyGroup>
</Project>
```

```csharp Etiquetas/Codigo.cs
namespace Etiquetas
{
    public static class Codigo
    {
#if NET10_0_OR_GREATER
        public static string Novo() => System.Guid.CreateVersion7().ToString();
#else
        public static string Novo() => System.Guid.NewGuid().ToString();
#endif
    }
}
```

```bash
dotnet build Etiquetas
ls Etiquetas/bin/Debug
```

```text saída
net10.0
netstandard2.0
```

Saíram duas `.dll`, uma por pasta. O `#if` escolhe o trecho na compilação: quem está no .NET 10 recebe a versão nova, e o resto, a antiga.

| Alvo | Quem consegue usar |
| --- | --- |
| `net10.0` | .NET 10 e posteriores |
| `netstandard2.0` | O .NET Framework antigo, o Unity e todos os .NET |
| Os dois | Todos, e cada um recebe a melhor versão |

Biblioteca usada só dentro da sua solução? Um alvo só, igual ao do programa.

```ramos
O que eu faço com este código?
Só um projeto usa -> Deixe nele, em uma pasta
Dois projetos da mesma solução usam -> Biblioteca, com referência
Projetos de outras soluções da empresa usam -> Biblioteca, entregue como pacote
O mundo todo pode usar -> Pacote no nuget.org
```

Os dois últimos casos estão em [criar um pacote](/conceitos/criar-e-publicar-um-pacote-nuget-no-dotnet).

> [!nao] Referência que vaza
>
> Se a sua biblioteca usa um pacote, quem a referencia o recebe junto, sem pedir. Para um pacote que só serve na hora de compilar, acrescente `PrivateAssets="all"` na linha dele, e ele fica do lado de dentro.

> [!atencao] Biblioteca que lê configuração e escreve na tela
>
> `Console.WriteLine` e `appsettings.json` pertencem ao programa. Uma biblioteca com isso dentro só serve a um dono, e não dá para testar. Receba os valores por parâmetro e devolva o resultado. Quem decide o que mostrar é quem roda.
