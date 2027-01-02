> [!definicao]
>
> Um **projeto** é uma pasta com arquivos de C# e uma ficha chamada `.csproj`, que explica como montar tudo. Uma **solução** é uma lista de projetos que trabalham juntos.

> [!analogia] O cesto e o carrinho
>
> Cada cesto da lavanderia leva uma **ficha presa na alça**: de quem é, lavar a quantos graus, entregar dobrado ou no cabide. As roupas soltas não dizem nada disso. Quando o hotel da esquina manda seis cestos, eles vão juntos em um **carrinho** com o nome do hotel. O cesto com a ficha é o projeto. O carrinho é a solução.

```animacao
cesto-ficha-e-carrinho-cs
```

## Criar um projeto

```bash
dotnet new console -o Balcao
ls Balcao
```

```text saída
Balcao.csproj
Program.cs
obj
```

`Program.cs` é o código. `Balcao.csproj` é a ficha. `obj` é rascunho do compilador.

## Ler a ficha

```bash
cat Balcao/Balcao.csproj
```

```xml resposta
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

É **XML**: um formato de texto com etiquetas que abrem, `<Nome>`, e fecham, `</Nome>`. O que cada uma diz:

| Etiqueta | O que quer dizer |
| --- | --- |
| `Sdk="Microsoft.NET.Sdk"` | Que conjunto de regras usar. Para web é `Microsoft.NET.Sdk.Web` |
| `OutputType` `Exe` | O resultado é um programa que se executa |
| `TargetFramework` `net10.0` | A versão do .NET em que ele vai rodar |
| `ImplicitUsings` | Já deixa à mão as ferramentas mais comuns, como `Console` |
| `Nullable` | Liga os avisos sobre valores que podem faltar |

Repare no que **não** está ali: a lista de arquivos. Todo `.cs` dentro da pasta entra sozinho.

## Dois arquivos no mesmo projeto

Crie um segundo arquivo, com uma ferramenta nossa:

```csharp Balcao/Tabela.cs
static class Tabela
{
    public static decimal Lavar(int pecas) => pecas * 9.50m;
}
```

E use em `Program.cs`, sem avisar em lugar nenhum que o outro existe:

```csharp Balcao/Program.cs
Console.WriteLine($"3 peças: R$ {Tabela.Lavar(3)}");
```

```bash
dotnet run --project Balcao
```

```text saída
3 peças: R$ 28,50
```

Não se prenda às palavras `static class` ainda. O que interessa é que os dois arquivos se enxergam porque estão na mesma pasta de projeto.

## Juntar projetos em uma solução

Sistemas de verdade têm vários projetos: a API, as regras, os testes. Vamos criar um projeto de regras. O modelo `classlib` faz uma **biblioteca**, que não roda sozinha e serve aos outros:

```bash
dotnet new classlib -o Regras
dotnet new sln -n Rute
dotnet sln add Balcao Regras
```

```text saída
Project `Balcao/Balcao.csproj` added to the solution.
Project `Regras/Regras.csproj` added to the solution.
```

O carrinho ficou assim:

```bash
cat Rute.slnx
```

```xml resposta
<Solution>
  <Project Path="Balcao/Balcao.csproj" />
  <Project Path="Regras/Regras.csproj" />
</Solution>
```

O `.slnx` é o formato novo, curto e legível. O antigo, `.sln`, tem o mesmo papel e ainda aparece em muitos projetos.

Com a solução na pasta, um `dotnet build` monta tudo de uma vez.

## Um projeto usar o outro

Estar no mesmo carrinho não basta para um cesto usar o que há no outro. É preciso uma **referência**:

```bash
dotnet reference add Regras --project Balcao
```

```text saída
Reference `../Regras/Regras.csproj` added to the project.
```

Agora o `Balcao` enxerga o que for público em `Regras`.

## Do arquivo único ao projeto

Um `ola.cs` solto também pode virar projeto:

```csharp ola.cs
Console.WriteLine("Olá!");
```

```bash
dotnet project convert ola.cs -o Ola
ls Ola
```

```text saída
ola.cs
ola.csproj
```

O arquivo original fica onde está, e a pasta nova leva uma cópia e a ficha.

```ramos
Preciso de quê?
Um teste ou um estudo -> Um arquivo .cs
Um programa com vários arquivos -> Um projeto
Programa, regras e testes separados -> Uma solução com vários projetos
```

> [!atencao] Um projeto dentro da pasta de outro
>
> Como todo `.cs` da pasta entra no projeto, pôr `Regras/` dentro de `Balcao/` faz o `Balcao` engolir os arquivos dos dois, e aparecem erros de "já definido". Deixe os projetos **lado a lado**.
