> [!definicao]
>
> **Roslyn** é o nome do compilador do C#. Ele é aberto: outros programas podem pedir a ele o código já **entendido**, com tipos e nomes. Um **analisador** é um desses programas. Ele roda junto com a compilação, procura um problema e emite um **aviso**, igual aos do próprio compilador.

> [!analogia] O revisor do jornal
>
> Antes de ir para a gráfica, o texto passa pelo **revisor**. Ele não escreve a matéria. Conhece as regras do português e também o **manual da casa**: "aqui se escreve *Recife*, e não *o Recife*". Nenhum dicionário saberia disso. Ele marca na margem, com o número da regra, e devolve. O repórter decide. E o revisor trabalha **antes** de o jornal sair, quando ainda dá para arrumar.

```animacao
revisor-do-jornal-cs
```

## Os que já vêm

O SDK traz uma coleção de regras, com códigos que começam com `CA`. Muitas vêm desligadas ou discretas. Esta liga um nível mais rigoroso:

```csharp pronto.cs
#:property AnalysisLevel=latest-recommended

string nome = "Célia";
if (nome.ToUpper() == "CÉLIA") Console.WriteLine("achei");
```

```bash
dotnet build pronto.cs
```

```text saída
warning CA1304: The behavior of 'string.ToUpper()' could vary based on the current user's locale settings. Replace this call in '<top-level-statements-entry-point>' with a call to 'string.ToUpper(CultureInfo)'.
warning CA1311: Specify a culture or use an invariant version to avoid implicit dependency on current culture
warning CA1862: Prefer using 'string.Equals(string, StringComparison)' to perform a case-insensitive comparison, but keep in mind that this might cause subtle changes in behavior, so make sure to conduct thorough testing after applying the suggestion, or if culturally sensitive comparison is not required, consider using 'StringComparison.OrdinalIgnoreCase'
```

O programa funciona. Os dois primeiros avisos dizem que `ToUpper` muda conforme o idioma da máquina. O terceiro sugere uma comparação que já ignora maiúsculas. É assunto de [cultura e comparação](/conceitos/cultura-acentos-e-comparacao-de-texto-em-csharp).

Como escolher o nível, calar uma regra ou transformá-la em erro está em [analisadores e avisos como erros](/conceitos/analisadores-e-avisos-como-erros-no-dotnet). Aqui, vamos **criar** uma.

## A regra da casa

Na lavanderia, dinheiro é sempre `decimal`. Ninguém no mundo avisa se alguém escrever `double`. Vamos avisar.

```arvore
oficina/
├── Regras/
│   ├── Regras.csproj
│   └── DinheiroEmDecimal.cs # o fiscal
└── Loja/
    ├── Loja.csproj
    └── Program.cs # o código fiscalizado
```

O projeto é igual ao de um [gerador](/conceitos/geradores-de-codigo-fonte-no-dotnet), em `netstandard2.0`:

```xml Regras/Regras.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>netstandard2.0</TargetFramework>
    <LangVersion>latest</LangVersion>
    <EnforceExtendedAnalyzerRules>true</EnforceExtendedAnalyzerRules>
    <NoWarn>RS2008</NoWarn>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.CodeAnalysis.CSharp" Version="5.0.0" PrivateAssets="all" />
  </ItemGroup>
</Project>
```

O `NoWarn` cala uma cobrança que só interessa a quem publica regras para o mundo.

```csharp Regras/DinheiroEmDecimal.cs
using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.Diagnostics;

[DiagnosticAnalyzer(LanguageNames.CSharp)]
public class DinheiroEmDecimal : DiagnosticAnalyzer
{
    private static readonly DiagnosticDescriptor Regra = new(
        "RUTE001", "Dinheiro em decimal", "'{0}' parece dinheiro: use decimal, e não {1}",
        "Dinheiro", DiagnosticSeverity.Warning, isEnabledByDefault: true);

    public override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics => [Regra];

    public override void Initialize(AnalysisContext contexto)
    {
        contexto.EnableConcurrentExecution();
        contexto.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        contexto.RegisterSymbolAction(Olhar, SymbolKind.Property);
    }

    private static void Olhar(SymbolAnalysisContext c)
    {
        IPropertySymbol p = (IPropertySymbol)c.Symbol;

        if (p.Type.SpecialType is not (SpecialType.System_Double or SpecialType.System_Single)) return;
        if (!p.Name.Contains("Preco") && !p.Name.Contains("Total")) return;

        c.ReportDiagnostic(Diagnostic.Create(Regra, p.Locations[0], p.Name, p.Type));
    }
}
```

Leia em três partes:

1. A **ficha** da regra: código, título, mensagem e gravidade.
2. O **Initialize**: "me chame para cada propriedade do projeto".
3. O **Olhar**: se o tipo é `double` ou `float` e o nome fala de preço ou total, marque na margem.

Repare que ele compara o **tipo de verdade**, e não o texto. Isso funcionaria até com `var` ou com um apelido.

## Pôr para trabalhar

```xml Loja/Loja.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../Regras/Regras.csproj"
                      OutputItemType="Analyzer" ReferenceOutputAssembly="false" />
  </ItemGroup>
</Project>
```

```csharp Loja/Program.cs
Pedido p = new() { Gramas = 300, Total = 38 };
Console.WriteLine(p.Total);

class Pedido
{
    public double Gramas { get; set; }
    public double Total { get; set; }
}
```

```bash
dotnet build Loja
```

```text saída
Program.cs(7,19): warning RUTE001: 'Total' parece dinheiro: use decimal, e não double 
```

`Gramas` passou, porque peso pode ser `double`. `Total` foi marcado, com linha e coluna. No editor, aparece o sublinhado ondulado enquanto se digita.

A partir daqui, a regra não depende da memória de ninguém. Com `dotnet_diagnostic.RUTE001.severity = error` no [.editorconfig](/conceitos/editorconfig-e-dotnet-format), ela **impede** a compilação.

## Antes de escrever o seu

```ramos
Como garanto esta regra?
Já existe um pacote que faz -> Use o pacote
É sobre quem depende de quem -> Teste de arquitetura, mais curto de escrever
É proibir o uso de certo método -> O pacote BannedApiAnalyzers, com uma lista em texto
É específica da casa e se repete em toda revisão -> Um analisador seu
Aconteceu uma vez -> Uma conversa
```

Os [testes de arquitetura](/conceitos/testes-de-arquitetura-em-csharp) resolvem muitos casos com três linhas.

> [!nao] Code fix: a lâmpada que conserta
>
> Junto do aviso, dá para oferecer o **conserto** automático: aquela lâmpada do editor com "trocar por decimal". É outra classe, um `CodeFixProvider`, em um projeto à parte. Comece só pelo aviso.

> [!atencao] Regra barulhenta
>
> Um analisador que erra muito ensina a equipe a **ignorar avisos**, os dele e os bons. Aqui, uma propriedade `TotalDeGiros` em `double` seria marcada por engano. Comece como aviso, veja o que ele aponta em um projeto real e só então pense em torná-lo um erro.
