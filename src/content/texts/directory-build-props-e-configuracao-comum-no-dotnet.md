> [!definicao]
>
> **Directory.Build.props** é um arquivo que o .NET procura sozinho, da pasta do projeto **para cima**. O que estiver nele vale para todos os projetos dali para baixo. Serve para não repetir as mesmas linhas em cada [.csproj](/conceitos/projeto-solucao-e-o-arquivo-csproj-em-csharp).

> [!analogia] A regra na porta da escola
>
> Na entrada da escola há uma placa: "**uniforme obrigatório, aula às 7h**". Ela vale para todas as salas, e nenhum professor precisa colar de novo na sua porta. Chegou uma turma nova? Já está valendo. A sala de educação física pode pôr **na sua porta** "aqui, tênis", e para ela vale essa. Mas, se alguém colocar uma placa no corredor, as salas daquele corredor leem **só a do corredor** e nem chegam à da entrada.

```animacao
regra-na-porta-da-escola-cs
```

## O problema

Três projetos, e em cada ficha as mesmas quatro linhas. Trocar a versão do .NET exige abrir todos. Sempre fica um para trás.

## Uma placa na entrada

```xml Directory.Build.props
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>
</Project>
```

As fichas ficam só com o que é **próprio** de cada projeto:

```xml src/Balcao/Balcao.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
  </PropertyGroup>
</Project>
```

```xml src/Regras/Regras.csproj
<Project Sdk="Microsoft.NET.Sdk">
</Project>
```

```csharp src/Balcao/Program.cs
Console.WriteLine($"rodando no .NET {Environment.Version.Major}");
```

```bash
dotnet run --project src/Balcao
```

```text saída
rodando no .NET 10
```

Nenhuma ficha falou em `net10.0`, e os dois projetos sabem.

## Perguntar qual valor valeu

Com regras em mais de um lugar, a pergunta passa a ser "de onde veio isto?". O próprio .NET responde:

```bash
dotnet build src/Regras -getProperty:TargetFramework -getProperty:Nullable
```

```json resposta
{
  "Properties": {
    "TargetFramework": "net10.0",
    "Nullable": "enable"
  }
}
```

Isso mostra o valor **final**, depois de somadas todas as placas.

## A ordem de leitura

**Ao montar um projeto**

```fluxo
Directory.Build.props | A placa da entrada
Padrões do SDK | O que o .NET decide se ninguém falar
O .csproj | O projeto muda o que quiser
Directory.Build.targets | A última palavra
```

Um projeto que foge à regra escreve na própria ficha, e ganha:

```xml src/Antigo/Antigo.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <Nullable>disable</Nullable>
  </PropertyGroup>
</Project>
```

```bash
dotnet build src/Antigo -getProperty:Nullable
```

```text saída
disable
```

| Arquivo | Quando é lido | Use para |
| --- | --- | --- |
| `Directory.Build.props` | Antes | Valores que o projeto pode trocar |
| `Directory.Build.targets` | Depois | O que depende do que a ficha disse, e passos extras |

Um exemplo de `targets`: "se o projeto for um executável, faça tal coisa". No `props`, ainda não se sabe se ele é.

## A placa do corredor esconde a da entrada

O .NET para no **primeiro** arquivo que encontrar subindo. Ponha um em `ferramentas/`, e aqueles projetos deixam de ver o da raiz:

```xml ferramentas/Directory.Build.props
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
  </PropertyGroup>
</Project>
```

```xml ferramentas/Limpar/Limpar.csproj
<Project Sdk="Microsoft.NET.Sdk">
</Project>
```

```bash
dotnet build ferramentas/Limpar -getProperty:TreatWarningsAsErrors
```

```text saída
false
```

Veio `false`: a regra de tratar avisos como erros sumiu. Para **somar** as duas placas, a de baixo chama a de cima, na primeira linha:

```xml ferramentas/Directory.Build.props
<Project>
  <Import Project="$([MSBuild]::GetPathOfFileAbove('Directory.Build.props', '$(MSBuildThisFileDirectory)../'))" />
  <PropertyGroup>
    <IsPackable>false</IsPackable>
  </PropertyGroup>
</Project>
```

```bash
dotnet build ferramentas/Limpar -getProperty:TreatWarningsAsErrors
```

```text saída
true
```

É um texto feio, que se copia uma vez e se esquece.

## O que pôr na raiz

| Linha | Para quê |
| --- | --- |
| `TargetFramework` | Subir de versão em um lugar só |
| `Nullable`, `ImplicitUsings` | O mesmo C# em todos os projetos |
| `TreatWarningsAsErrors` | [Avisos como erros](/conceitos/analisadores-e-avisos-como-erros-no-dotnet) |
| `UseArtifactsOutput` | Junta todos os `bin` e `obj` em uma pasta `artifacts` |
| `Version`, `Authors` | Os dados dos [pacotes](/conceitos/criar-e-publicar-um-pacote-nuget-no-dotnet) |

Não ponha referências a pacotes que só um projeto usa. Para as **versões** dos pacotes há um arquivo próprio, o [Directory.Packages.props](/conceitos/versoes-centrais-de-pacotes-no-dotnet).

```ramos
Onde escrevo esta linha?
Vale para todos -> Directory.Build.props da raiz
Vale para todos os testes -> Directory.Build.props em tests, chamando o de cima
Vale para um projeto -> No .csproj dele
É a versão de um pacote -> Directory.Packages.props
```

> [!nao] Arquivo único também lê
>
> Um `programa.cs` rodado com `dotnet run` respeita o `Directory.Build.props` que houver nas pastas acima. Se um arquivo solto se comporta de modo estranho, olhe se não há um deles por perto.

> [!atencao] O nome tem de ser exato
>
> No Linux, `directory.build.props`, com minúsculas, é **ignorado** sem aviso. No Windows funciona, e o problema só aparece no servidor de integração contínua. Use `dotnet new buildprops`, que cria o arquivo com o nome certo.
