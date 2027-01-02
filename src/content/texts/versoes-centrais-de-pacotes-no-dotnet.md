> [!definicao]
>
> **Gerenciamento central de versões** é escrever a versão de cada [pacote](/conceitos/nuget-usar-pacotes-no-dotnet) em **um arquivo só**, o `Directory.Packages.props`, na raiz da solução. Cada projeto diz **quais** pacotes usa. Em **que versão**, quem diz é o arquivo central.

> [!analogia] A mesma tinta nos três quartos
>
> A família vai pintar três quartos de branco. Cada um compra a sua lata em uma loja, e no fim há três brancos: um puxa para o azul, outro para o amarelo. Na reforma seguinte, prendem um papel na **geladeira**: "branco é o código **B-102**". Quem vai pintar escolhe **se** usa branco. O código, todos leem no mesmo lugar. Mudou o tom? Troca-se o papel, e não três conversas.

```animacao
mesma-tinta-nos-quartos-cs
```

## O problema

A API usa um pacote na versão 3, e os testes, na 2. Os dois compilam. Ao rodar juntos, um deles recebe a versão que não esperava, e o erro aparece longe da causa. Com dez projetos, ninguém sabe de cabeça quem usa o quê.

## O papel na geladeira

```xml Directory.Packages.props
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
  </PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="Humanizer.Core" Version="3.0.1" />
    <PackageVersion Include="CsvHelper" Version="33.0.1" />
  </ItemGroup>
</Project>
```

Repare no nome: aqui é `PackageVersion`, e não `PackageReference`. Estar na lista não instala nada. É só a tabela de códigos.

Os projetos pedem o pacote **sem versão**:

```xml Balcao/Balcao.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Humanizer.Core" />
  </ItemGroup>
</Project>
```

```csharp Balcao/Program.cs
using Humanizer;

Console.WriteLine("pedido pronto para entrega".Truncate(13));
```

```bash
dotnet run --project Balcao
dotnet package list --project Balcao
```

```text saída
pedido pront…
  Determining projects to restore...
  All projects are up-to-date for restore.
Project 'Balcao' has the following package references
   [net10.0]:
   Top-level Package      Requested   Resolved
   > Humanizer.Core       3.0.1       3.0.1
```

O `CsvHelper` está na tabela e não aparece, porque nenhum projeto o pediu.

## Esqueceu e pôs a versão

Se alguém escrever a versão no projeto, do jeito antigo, o .NET recusa:

```xml Avisos/Avisos.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Humanizer.Core" Version="2.14.1" />
  </ItemGroup>
</Project>
```

```bash
dotnet build Avisos
```

```text saída
error NU1008: The following PackageReference items cannot define a value for Version: Humanizer.Core. Projects using Central Package Management must define a Version value on a PackageVersion item. For more information, visit https://aka.ms/nuget/cpm/gettingstarted
```

É isso que torna a regra de verdade: a divergência deixa de ser possível por descuido.

Quando é **de propósito**, há uma forma declarada, que se acha com uma busca:

```xml
<PackageReference Include="Humanizer.Core" VersionOverride="2.14.1" />
```

## No dia a dia

Com o arquivo no lugar, o comando de acrescentar já escreve nos **dois** lugares certos:

```bash
dotnet package add Dapper --version 2.1.66 --project Balcao
grep Dapper Balcao/Balcao.csproj Directory.Packages.props
```

```text saída
Balcao/Balcao.csproj: <PackageReference Include="Dapper" />
Directory.Packages.props: <PackageVersion Include="Dapper" Version="2.1.66" />
```

Nome no projeto, versão na tabela.

## Recursos que valem conhecer

| Linha | O que faz |
| --- | --- |
| `GlobalPackageReference` | Põe um pacote em **todos** os projetos, como um analisador |
| `CentralPackageTransitivePinningEnabled` | A tabela vale também para os pacotes que vêm de carona |
| `Condition="..."` em um `ItemGroup` | Versões diferentes para cada .NET de destino |

O segundo ajuda quando um pacote de carona tem uma [falha de segurança](/conceitos/auditar-vulnerabilidades-dos-pacotes-no-dotnet): você põe a versão corrigida na tabela, e ela passa a valer.

## Passar um projeto antigo para cá

**Converter**

```fluxo
Crie o arquivo | dotnet new packagesprops, na raiz
Junte as versões | Uma linha PackageVersion por pacote
Empate | Se dois projetos divergiam, fique com a maior e teste
Limpe os projetos | Apague Version de cada PackageReference
Confira | dotnet build. O NU1008 aponta os que faltaram
```

```ramos
Vale a pena?
Um projeto só -> Não precisa
Dois ou três, com pacotes em comum -> Sim
Uma solução grande e antiga -> Sim, e faça em um dia calmo
Um arquivo .cs solto -> Não. Nele a versão fica na linha #:package
```

> [!nao] As duas placas são coisas diferentes
>
> O [Directory.Build.props](/conceitos/directory-build-props-e-configuracao-comum-no-dotnet) guarda **configurações**. O `Directory.Packages.props` guarda **versões de pacotes**. Têm a mesma busca para cima e vivem lado a lado na raiz.

> [!atencao] Atualizar tudo de uma vez
>
> Com uma linha por pacote, dá vontade de subir vinte versões em um dia. Quando algo quebra, não se sabe qual foi. Suba as correções pequenas juntas e cada mudança de **versão maior** em separado, com os testes rodando.
