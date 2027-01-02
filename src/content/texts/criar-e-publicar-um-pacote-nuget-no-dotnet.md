> [!definicao]
>
> Um **pacote NuGet** é um arquivo `.nupkg`: uma caixa com a `.dll`, o leia-me e uma ficha com nome, versão e dependências. O comando **dotnet pack** monta a caixa. Publicar é mandá-la a uma **loja**, pública ou da empresa.

> [!analogia] O livro e as edições
>
> Você escreveu um livro de receitas. Enquanto está no seu caderno, muda uma quantidade quando quiser. Depois de **impresso e vendido**, não dá para entrar na casa das pessoas e corrigir a página 40. Achou um erro? Sai a **2ª edição**, com outro número na capa, e quem quiser troca. Por isso se revisa tanto antes da gráfica. E na capa vão o título, o autor e a edição, senão ninguém sabe o que tem na mão.

```animacao
livro-e-edicoes-cs
```

## A ficha do pacote

Partimos de uma [biblioteca](/conceitos/bibliotecas-de-classes-no-dotnet) comum. O que vai na capa fica no projeto:

```xml Precos/Precos.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <PackageId>Lavanderia.Precos</PackageId>
    <Version>1.0.0</Version>
    <Authors>Lavanderia da Rute</Authors>
    <Description>Tabela de preços da lavanderia.</Description>
    <PackageLicenseExpression>MIT</PackageLicenseExpression>
    <PackageReadmeFile>README.md</PackageReadmeFile>
    <GenerateDocumentationFile>true</GenerateDocumentationFile>
  </PropertyGroup>
  <ItemGroup>
    <None Include="README.md" Pack="true" PackagePath="/" />
  </ItemGroup>
</Project>
```

```csharp Precos/Tabela.cs
namespace Lavanderia.Precos;

/// <summary>Preços por peça.</summary>
public static class Tabela
{
    /// <summary>Total de um pedido, em reais.</summary>
    public static decimal Total(int pecas) => pecas * 9.50m;
}
```

| Linha | O que é |
| --- | --- |
| `PackageId` | O nome na loja. Único no mundo, se for pública |
| `Version` | A edição |
| `PackageLicenseExpression` | O que os outros podem fazer com ele |
| `PackageReadmeFile` | O texto que aparece na página |
| `GenerateDocumentationFile` | Leva os comentários `///` para o editor de quem usa |

## Embrulhar

```bash
dotnet pack Precos -o pacotes
```

Nasceu `pacotes/Lavanderia.Precos.1.0.0.nupkg`. Abrindo a caixa com um descompactador qualquer, aparece isto:

```text dentro
Lavanderia.Precos.nuspec
README.md
lib/net10.0/Precos.dll
lib/net10.0/Precos.xml
```

Um `.nupkg` é um zip com outro nome. Estão ali a ficha `.nuspec`, o leia-me, a `.dll` e a documentação, na pasta do .NET a que serve. Deixamos de fora da lista alguns arquivos internos do formato.

## Experimentar antes da gráfica

Uma **pasta** do seu computador serve de loja. Um `nuget.config` a apresenta:

```xml nuget.config
<configuration>
  <packageSources>
    <clear />
    <add key="local" value="pacotes" />
  </packageSources>
</configuration>
```

```csharp Loja/Program.cs
using Lavanderia.Precos;

Console.WriteLine($"R$ {Tabela.Total(4):N2}");
```

```bash
dotnet new console -o Loja
dotnet package add Lavanderia.Precos --project Loja
dotnet run --project Loja
```

```text saída
Adding PackageReference for package 'Lavanderia.Precos' into project 'Loja/Loja.csproj'.
PackageReference for package 'Lavanderia.Precos' version '1.0.0' added to file 'Loja/Loja.csproj'.
R$ 38,00
```

A loja instalou pelo **pacote**, como um estranho faria. É o teste que pega o arquivo esquecido fora da caixa.

## O número da edição

O combinado entre quem publica e quem usa se chama **versionamento semântico**:

| Mudou | Exemplo | Quando |
| --- | --- | --- |
| Correção | 1.0.0 → 1.0.1 | Arrumou um defeito, e nada mais |
| Menor | 1.0.1 → 1.1.0 | Algo novo, e o antigo continua igual |
| Maior | 1.1.0 → 2.0.0 | Quem usa pode precisar mudar o código |
| Prévia | 2.0.0-beta.1 | Para quem quer testar. Não é oferecida por padrão |

Tirar um parâmetro, renomear um método público ou mudar o que ele devolve é mudança **maior**, mesmo que pareça pequena.

## Publicar

Para o nuget.org, é preciso uma conta. O envio à mão usa uma chave, criada no site:

```bash
dotnet nuget push pacotes/Lavanderia.Precos.1.0.0.nupkg \
  --source https://api.nuget.org/v3/index.json --api-key SUA_CHAVE
```

Não rodamos esse comando aqui, porque ele publica de verdade.

Uma chave guardada pode vazar. O caminho recomendado hoje é o **Trusted Publishing**: você cadastra no nuget.org qual repositório e qual arquivo de fluxo do GitHub podem publicar. Na hora, o GitHub prova quem é e recebe uma chave que vale **uma hora**.

```yaml
permissions:
  id-token: write
steps:
  - uses: actions/checkout@v6
  - run: dotnet pack Precos -c Release -o pacotes
  - uses: NuGet/login@v1
    id: login
    with:
      user: ${{ secrets.NUGET_USER }}
  - run: dotnet nuget push pacotes/*.nupkg --source https://api.nuget.org/v3/index.json --api-key ${{ steps.login.outputs.NUGET_API_KEY }}
```

O fluxo vem da documentação, lida em janeiro de 2027. O resto da montagem está em [integração contínua](/conceitos/integracao-e-entrega-continuas-com-github-actions-no-dotnet).

```ramos
Onde publico?
Só a minha equipe usa -> Loja privada: GitHub Packages, Azure Artifacts ou uma pasta de rede
É útil a qualquer um, e eu vou manter -> nuget.org
Só um repositório usa -> Não publique. Uma referência de projeto resolve
```

> [!nao] Depurar dentro do pacote
>
> Com o código em um repositório público, o .NET já grava no pacote de qual versão do código ele saiu, recurso chamado Source Link. Quem usa consegue entrar no seu método com o depurador. Acrescente `<IncludeSymbols>true</IncludeSymbols>` e `<SymbolPackageFormat>snupkg</SymbolPackageFormat>` para mandar o mapa junto.

> [!atencao] Mesma versão, conteúdo novo
>
> No nuget.org uma versão publicada não pode ser trocada nem apagada, só **escondida** da busca. Na pasta local o engano é outro: você refaz a 1.0.0, e o projeto continua usando a antiga, guardada em `.nuget/packages`. Mudou qualquer coisa? Mude o número.
