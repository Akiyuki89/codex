> [!definicao]
>
> Um **gerador de código-fonte** (*source generator*) é um ajudante do compilador. Ele lê o seu projeto, **escreve arquivos C# novos** e os entrega para serem compilados junto. Ele só acrescenta: não altera o que você escreveu.

> [!analogia] O ajudante que preenche as fichas
>
> Uma professora tem quarenta alunos e precisa de quarenta **fichas** com nome, turma e foto. Ela marca um aluno na lista, e um **ajudante** senta na véspera e preenche todas, à caneta. No dia, as fichas **já estão prontas** na mesa. Sem ele, ela perguntaria o nome de cada um na hora, com a fila esperando. O ajudante não mexe no diário da professora: só põe papéis novos ao lado.

```animacao
ajudante-que-preenche-cs
```

## Um que já vem pronto

Marque um método com `GeneratedRegex` e deixe-o sem corpo, com a palavra `partial`:

```csharp ficha.cs
using System.Text.RegularExpressions;

foreach (string t in new[] { "81 99999-1234", "ligue já" })
    Console.WriteLine($"{t}: {Padroes.Telefone().IsMatch(t)}");

static partial class Padroes
{
    [GeneratedRegex(@"^\d{2} \d{5}-\d{4}$")]
    public static partial Regex Telefone();
}
```

```bash
dotnet run ficha.cs
```

```text saída
81 99999-1234: True
ligue já: False
```

Você declarou o método e não escreveu o miolo. O gerador escreveu: um leitor feito sob medida para **aquele** padrão. Com a [Regex](/conceitos/expressoes-regulares-em-csharp) comum, o programa montaria esse leitor ao abrir, a cada vez.

Outros que vêm no .NET:

| Atributo | O que escreve |
| --- | --- |
| `[GeneratedRegex]` | O leitor de uma expressão regular |
| `[JsonSerializable]` | A conversão de um tipo para [JSON](/conceitos/json-com-system-text-json-em-csharp) |
| `[LoggerMessage]` | O [registro de log](/conceitos/logs-de-alto-desempenho-com-loggermessage-no-aspnet) sem custo extra |
| `[LibraryImport]` | A ponte para [código nativo](/conceitos/codigo-unsafe-e-interoperabilidade-nativa-no-dotnet) |

## Gerador ou reflexão

| | [Reflexão](/conceitos/reflexao-em-csharp) | Gerador |
| --- | --- | --- |
| Quando trabalha | Com o programa rodando | Ao compilar |
| Custo para o usuário | A cada abertura, ou a cada chamada | Nenhum |
| Erros | Aparecem na execução | Aparecem na compilação |
| [Native AOT](/conceitos/native-aot-no-dotnet) | Não combina | Funciona |
| Escrever um | Rápido de começar | Trabalhoso |

## Fazer o seu

Vamos criar um que escreve o método `Etiqueta()` para toda classe marcada. São **dois projetos** lado a lado: o gerador e a loja que o usa.

```arvore
oficina/
├── Gerador/
│   ├── Gerador.csproj
│   └── GeradorDeEtiqueta.cs # roda dentro do compilador
└── Loja/
    ├── Loja.csproj
    └── Program.cs # usa o método que não foi escrito
```

O projeto do gerador precisa ser `netstandard2.0`, porque o compilador e os editores rodam em ambientes diferentes:

```xml Gerador/Gerador.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>netstandard2.0</TargetFramework>
    <LangVersion>latest</LangVersion>
    <EnforceExtendedAnalyzerRules>true</EnforceExtendedAnalyzerRules>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.CodeAnalysis.CSharp" Version="5.0.0" PrivateAssets="all" />
  </ItemGroup>
</Project>
```

```csharp Gerador/GeradorDeEtiqueta.cs
using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp.Syntax;

[Generator]
public class GeradorDeEtiqueta : IIncrementalGenerator
{
    public void Initialize(IncrementalGeneratorInitializationContext contexto)
    {
        contexto.RegisterPostInitializationOutput(c => c.AddSource("ComEtiqueta.g.cs",
            "[System.AttributeUsage(System.AttributeTargets.Class)] class ComEtiquetaAttribute : System.Attribute;"));

        var marcadas = contexto.SyntaxProvider.ForAttributeWithMetadataName(
            "ComEtiquetaAttribute",
            (no, _) => no is ClassDeclarationSyntax,
            (c, _) => (c.TargetSymbol.Name, Campos: string.Join(" | ",
                ((INamedTypeSymbol)c.TargetSymbol).GetMembers().OfType<IPropertySymbol>()
                    .Select(p => $"{p.Name}: {{{p.Name}}}"))));

        contexto.RegisterSourceOutput(marcadas, (c, classe) => c.AddSource(
            classe.Name + ".g.cs",
            $"partial class {classe.Name}\n{{\n    public string Etiqueta() => $\"{classe.Campos}\";\n}}\n"));
    }
}
```

São três passos: criar o atributo `[ComEtiqueta]`, achar as classes marcadas com os nomes das propriedades, e escrever um texto que **é** C#. Não faz mal se os detalhes parecerem estranhos na primeira leitura.

A loja aponta para ele com duas opções a mais, que dizem "rode no compilador, e não leve junto com o programa":

```xml Loja/Loja.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../Gerador/Gerador.csproj"
                      OutputItemType="Analyzer" ReferenceOutputAssembly="false" />
  </ItemGroup>
</Project>
```

```csharp Loja/Program.cs
Peca peca = new() { Dona = "Célia", Gramas = 300 };
Console.WriteLine(peca.Etiqueta());

[ComEtiqueta]
partial class Peca
{
    public required string Dona { get; init; }
    public int Gramas { get; init; }
}
```

```bash
dotnet run --project Loja
```

```text saída
Dona: Célia | Gramas: 300
```

Ninguém escreveu `Etiqueta` à mão. Acrescente uma propriedade à `Peca`, e ela aparece na próxima compilação.

## Ler o que foi gerado

```bash
dotnet build Loja -p:EmitCompilerGeneratedFiles=true
cat Loja/obj/Debug/net10.0/generated/Gerador/GeradorDeEtiqueta/Peca.g.cs
```

```text saída
partial class Peca
{
    public string Etiqueta() => $"Dona: {Dona} | Gramas: {Gramas}";
}
```

No editor, "ir para a definição" do método abre o mesmo arquivo.

```ramos
Escrevo um gerador?
Já existe um pronto para isso -> Use o pronto
São três classes repetidas -> Não. Copie, ou repense o desenho
São cem classes, e o código é mecânico -> Vale o esforço
Preciso alterar o código que já existe -> Gerador não faz isso. Só acrescenta
```

> [!nao] O incremental do nome
>
> O gerador roda a cada tecla digitada no editor. Se refizesse tudo, o editor travaria. O `IIncrementalGenerator` guarda cada etapa e refaz só o que mudou. Por isso a versão antiga, `ISourceGenerator`, não deve ser usada em código novo.

> [!atencao] Mudei o gerador e nada aconteceu
>
> O compilador pode estar com a versão antiga carregada. Rode `dotnet build-server shutdown` e compile de novo. No Visual Studio, às vezes é preciso reabrir a solução. Isso só incomoda quem **escreve** geradores, e não quem usa.
