> [!definicao]
>
> **Cobertura** responde "por quais linhas os testes **passaram**?". **Teste de mutação** responde a pergunta melhor: "se eu **estragar** esta linha, algum teste reclama?". A primeira é rápida. A segunda é honesta.

> [!analogia] O vigia e o ladrão de mentira
>
> O relatório mostra que o vigia **passou** por todos os corredores. Ótimo. Ele olhou, ou estava no celular? Para saber, o dono manda um **ladrão de mentira** mexer em um quadro. Se ninguém percebe, o vigia passou e não viu. Cobertura é o relatório. Mutação é o ladrão de mentira.

```animacao
vigia-e-ladrao-cs
```

## Cem por cento, e mesmo assim

```csharp Tabela.cs
public static class Tabela
{
    public static decimal Preco(decimal quilos, bool expresso)
    {
        var preco = quilos * 7m;
        if (quilos > 10) preco *= 0.9m;
        if (expresso) preco += 20m;
        return preco;
    }
}
```

```csharp TabelaTestes.cs
public class TabelaTestes
{
    [Fact] public void Normal() => Assert.Equal(28m, Tabela.Preco(4m, expresso: false));
    [Fact] public void Grande_e_expresso() => Assert.True(Tabela.Preco(12m, expresso: true) > 0);
}
```

O código fica em um projeto, e os testes, em outro. No dos testes:

```bash
dotnet add package Microsoft.Testing.Extensions.CodeCoverage
dotnet test --coverage --coverage-output-format cobertura
```

```text linhas da Tabela visitadas
100%
```

Cobertura total. Agora olhe o segundo teste: ele só confere que o preço é **maior que zero**. Passou por todas as linhas sem olhar para nada.

## O ladrão de mentira

O **Stryker** troca `>` por `>=`, `+` por `-`, apaga linhas, uma mudança por vez, e roda os testes. Mudança percebida: **morta**. Mudança que passou: **sobreviveu**, e mostra um buraco.

```bash
dotnet tool install dotnet-stryker
dotnet stryker --test-runner mtp
```

```text sobreviventes
mudanças: 8, sobreviveram: 3
  linha 6: quilos > 10  ->  quilos >= 10
  linha 6: preco *= 0.9m  ->  preco /= 0.9m
  linha 7: preco += 20m  ->  preco -= 20m
```

Cada linha dessas é um defeito que **entraria em produção com todos os testes verdes**. Trocar a asserção frouxa pelo valor exato, `Assert.Equal(95.60m, …)`, mata várias. A do `>=` pede um teste com exatos dez quilos.

## Como usar cada um

| | Cobertura | Mutação |
| --- | --- | --- |
| Tempo | Quase nada a mais | Muitas vezes o da rodada |
| Quando | Todo *pull request* | À noite, ou só nos arquivos mudados |
| Onde | Tudo | Regras de negócio e contas |
| Serve para | Achar o que ninguém testou | Achar teste que não confere |

Para mutar só o que mudou em relação à `main`, há a opção `--since:main`.

O relatório de cobertura em HTML, com as linhas pintadas, sai com a ferramenta `dotnet-reportgenerator-globaltool`.

## Sobre metas

"Mínimo de 80%" soa bem e produz testes como o `> 0` lá em cima, feitos para o número. Uma regra mais útil: **o código novo de cada *pull request* precisa estar coberto**, e ninguém discute o total.

> [!nao] Cem por cento
>
> Os últimos dez por cento são propriedades e código de configuração. O tempo gasto ali rende mais em um teste de integração.

> [!atencao] Olhe a coluna dos ramos
>
> A cobertura de **ramos** conta os dois lados de cada `if`. Uma linha com `a && b` pode estar "coberta" tendo testado um caminho só.
