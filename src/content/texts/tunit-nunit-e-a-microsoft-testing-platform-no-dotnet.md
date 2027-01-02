> [!definicao]
>
> São duas camadas. A **biblioteca** é o que você escreve: `[Fact]`, `Assert`. O **motor** é quem acha e roda os testes. As bibliotecas são quatro. O motor está mudando: sai o **VSTest**, entra a **Microsoft.Testing.Platform**.

> [!analogia] O carro e a estrada
>
> Há quatro marcas de carro, com painéis parecidos: quem dirige uma se acha nas outras. E há a **estrada**, que foi refeita. A antiga pedia um caminhão-guincho para levar cada carro. Na nova, **cada carro anda sozinho**.

```animacao
carro-e-estrada-cs
```

## As quatro, lado a lado

| | xUnit | NUnit | MSTest | TUnit |
| --- | --- | --- | --- | --- |
| Teste | `[Fact]` | `[Test]` | `[TestMethod]` | `[Test]` |
| Com dados | `[Theory]`, `[InlineData]` | `[TestCase]` | `[DataRow]` | `[Arguments]` |
| Antes de cada um | Construtor | `[SetUp]` | `[TestInitialize]` | `[Before(Test)]` |
| Objeto por teste | Um novo | Um só, dividido | Um novo | Um novo |
| Paralelo por padrão | Entre classes | Não | Não | Tudo |
| Conferir | `Assert.Equal` | `Assert.That(x, Is.EqualTo(y))` | `Assert.AreEqual` | `await Assert.That(x).IsEqualTo(y)` |

A quarta linha pega quem muda do xUnit para o NUnit: no NUnit, um campo sujo por um teste aparece no outro, a menos que você peça `FixtureLifeCycle(LifeCycle.InstancePerTestCase)`.

## TUnit, a mais nova

Ela descobre os testes **ao compilar**, com geradores de código, em vez de procurar ao rodar:

```xml Testes.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="TUnit" Version="1.*" />
  </ItemGroup>
</Project>
```

```csharp PrecoTestes.cs
public class PrecoTestes
{
    static decimal Preco(decimal quilos) => Math.Max(quilos * 7m, 15m);

    [Test]
    [Arguments(1, 15)]
    [Arguments(4, 28)]
    public async Task Preco_por_peso(int quilos, int esperado) =>
        await Assert.That(Preco(quilos)).IsEqualTo(esperado);

    [Test]
    public async Task Abre() => await Task.Delay(1);

    [Test, DependsOn(nameof(Abre))]
    public async Task So_roda_depois_de_abrir() => await Assert.That(Preco(10)).IsGreaterThan(60m);
}
```

```bash
dotnet run
```

```text fim da saída
  total: 4
  failed: 0
  succeeded: 4
  skipped: 0
```

Repare no comando: foi um `dotnet run`. O projeto de testes é um **programa comum**. Esse é o efeito do motor novo.

O `DependsOn` é uma exceção às regras do artigo anterior, e serve para testes longos de ponta a ponta. Nos de unidade, evite.

## O motor novo

| | VSTest | Microsoft.Testing.Platform |
| --- | --- | --- |
| Quem roda | Um programa de fora carrega a sua DLL | A sua DLL é o programa |
| Extras | Pacotes próprios dele | Extensões: cobertura, relatórios, repetir falhas |
| Native AOT | Não | Sim |
| No `dotnet test` do SDK 10 | Padrão | Ligado no `global.json` |

```json global.json
{
  "test": { "runner": "Microsoft.Testing.Platform" }
}
```

No SDK 10 em diante, misturar os dois na mesma solução dá erro. Ou todos os projetos usam um, ou todos usam o outro.

## Qual escolher

```ramos
Estou começando ou já tenho testes?
Já tenho, em qualquer uma -> Fique nela
Projeto novo, sem preferência -> xUnit, pela quantidade de exemplos
Quer tudo paralelo e Native AOT -> TUnit
Empresa padronizada em Microsoft -> MSTest, que hoje está muito melhor
```

> [!nao] Migrar por moda
>
> Trocar duas mil linhas de `Assert` não conserta nenhum defeito. Se quiser experimentar a TUnit, comece por um projeto **novo**, e deixe os antigos em paz.

> [!atencao] Ao atualizar o xUnit
>
> Do 2 para o 3, o pacote muda de nome, para `xunit.v3`, e o projeto precisa de `<OutputType>Exe</OutputType>`. Os testes, quase sempre, ficam iguais.
