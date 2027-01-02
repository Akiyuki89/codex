> [!definicao]
>
> A equipe combina: "o domínio não conhece o banco". Seis meses depois, alguém com pressa põe um `using` do EF Core lá dentro, e ninguém nota. Um **teste de arquitetura** lê o seu programa compilado e **falha** quando a combinação é quebrada.

> [!analogia] O inspetor da obra
>
> A planta diz: nenhum cano de gás passa pelo quarto. Confiar na memória de trinta pedreiros, por dois anos, não funciona. Um **inspetor** passa toda noite com a planta na mão e aponta: "parede 4, cano fora do lugar". Mover um cano no dia seguinte é barato. Com a casa pintada, não é.

```animacao
inspetor-da-obra-cs
```

## A regra como teste

```csharp Lavanderia.cs
namespace Lavanderia.Dominio
{
    public class Pedido { public int Id { get; init; } }

    public class Comprovante   // alguém com pressa passou por aqui
    {
        public void Salvar(Pedido p) => new Infra.Arquivos().Gravar($"pedido-{p.Id}.txt");
    }
}

namespace Lavanderia.Aplicacao
{
    public class CancelarPedido { public void Executar(Dominio.Pedido p) { } }
}

namespace Lavanderia.Infra
{
    public class Arquivos { public void Gravar(string nome) => File.WriteAllText(nome, ""); }
}
```

```csharp ArquiteturaTestes.cs
using NetArchTest.Rules;

public class ArquiteturaTestes
{
    static readonly Types Codigo = Types.InAssembly(typeof(Lavanderia.Dominio.Pedido).Assembly);

    [Fact]
    public void Dominio_nao_conhece_a_infraestrutura() => Conferir(Codigo
        .That().ResideInNamespace("Lavanderia.Dominio")
        .ShouldNot().HaveDependencyOnAny("Lavanderia.Infra", "Lavanderia.Aplicacao", "Microsoft.EntityFrameworkCore"));

    [Fact]
    public void Aplicacao_nao_conhece_a_infraestrutura() => Conferir(Codigo
        .That().ResideInNamespace("Lavanderia.Aplicacao")
        .ShouldNot().HaveDependencyOn("Lavanderia.Infra"));

    static void Conferir(ConditionList regra)
    {
        var r = regra.GetResult();
        Assert.True(r.IsSuccessful, $"fora do lugar: {string.Join(", ", r.FailingTypeNames ?? [])}");
    }
}
```

O resultado:

```text saída
passed ArquiteturaTestes.Aplicacao_nao_conhece_a_infraestrutura
failed ArquiteturaTestes.Dominio_nao_conhece_a_infraestrutura
  fora do lugar: Lavanderia.Dominio.Comprovante
    at ArquiteturaTestes.Conferir(ConditionList regra) in ArquiteturaTestes.cs:20
    at ArquiteturaTestes.Dominio_nao_conhece_a_infraestrutura() in ArquiteturaTestes.cs:8
Test run summary: Failed!
  total: 2
  failed: 1
  succeeded: 1
```

Ele deu o nome da classe. Quem vê isso no *pull request* conserta em um minuto.

## Primeiro, o compilador

A barreira mais barata vem antes: **separar em projetos**. Se `Lavanderia.Dominio.csproj` não faz referência à infraestrutura, o `using` nem compila. O teste cuida do que o compilador não vê:

- regras **dentro** de um projeto, entre pastas;
- um pacote que não devia estar ali;
- módulos que só podem conversar pela porta pública.

## Regras que valem a pena

| Regra | Protege |
| --- | --- |
| Domínio não depende de mais nada | O coração do sistema |
| Módulo A só usa `B.Contratos` | O [monólito modular](/conceitos/monolito-modular-em-dotnet) |
| Nenhum `DateTime.Now` fora da infraestrutura | Testes estáveis |
| Classes internas de um módulo são `internal` | O encapsulamento |

E as que costumam dar mais trabalho do que retorno: nome terminando em `Service`, toda classe com interface, pasta com tal nome.

## As bibliotecas

**NetArchTest** tem a escrita mais direta, e recebe poucas mudanças há anos. **ArchUnitNET** é mais completa e segue ativa, com extensão para o xUnit 3. Para impedir o uso de um método, como `DateTime.Now`, nem precisa de teste: o pacote `Microsoft.CodeAnalysis.BannedApiAnalyzers` acusa **enquanto você digita**.

> [!nao] Regra sem motivo
>
> "Não pode" sem explicação vira inimigo, e alguém apaga o teste. Escreva na mensagem **por que** a regra existe e o que fazer em vez disso.

> [!atencao] Começar em projeto antigo
>
> Já há quarenta violações? Guarde a lista atual em um arquivo e faça o teste falhar só para as **novas**. A dívida para de crescer hoje, e vai sendo paga aos poucos.
