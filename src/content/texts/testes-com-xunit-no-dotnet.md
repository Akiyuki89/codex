> [!definicao]
>
> Um **teste automático** é um método seu que **chama o seu código e confere a resposta**. Em vez de abrir a tela e clicar, você roda um comando, e ele diz o que quebrou. O **xUnit** é a biblioteca de testes mais usada no .NET.

> [!analogia] O fiscal incansável
>
> A Rute confere a balança colocando um peso de **um quilo**, conhecido. Marcou um quilo? A balança está boa. Agora imagine um fiscal que faz isso com **quinhentas** coisas da loja, em três segundos, a cada mudança, sem cansar nem pular nenhuma. E que aponta o dedo para a que falhou.

```animacao
fiscal-incansavel-cs
```

## Criar

```bash terminal
dotnet new install xunit.v3.templates
dotnet new xunit3 -o Lavanderia.Testes
dotnet add Lavanderia.Testes reference Lavanderia
```

O projeto de testes fica **ao lado** do projeto de verdade e aponta para ele. O contrário nunca acontece.

Para o `dotnet test` usar o motor novo, ponha isto na raiz:

```json trecho de global.json
{ "test": { "runner": "Microsoft.Testing.Platform" } }
```

## O primeiro teste

O código a testar calcula o preço de uma lavagem:

```csharp Tabela.cs
public static class Tabela
{
    /// <summary>Sete reais o quilo, com mínimo de quinze. Acima de dez quilos, 10% de desconto.</summary>
    public static decimal Preco(decimal quilos)
    {
        if (quilos <= 0) throw new ArgumentOutOfRangeException(nameof(quilos));

        var preco = quilos * 7m;
        if (quilos > 10) preco *= 0.9m;
        return Math.Max(preco, 15m);
    }
}
```

```csharp TabelaTestes.cs
public class TabelaTestes
{
    [Fact]
    public void Cobra_sete_reais_por_quilo()
    {
        var quilos = 4m;                       // preparar
        var preco = Tabela.Preco(quilos);      // agir
        Assert.Equal(28m, preco);              // conferir
    }

    [Fact]
    public void Nunca_cobra_menos_que_o_minimo() => Assert.Equal(15m, Tabela.Preco(0.5m));

    [Fact]
    public void Da_desconto_acima_de_dez_quilos() => Assert.Equal(75.60m, Tabela.Preco(12m));

    [Fact]
    public void Recusa_peso_zero() => Assert.Throws<ArgumentOutOfRangeException>(() => Tabela.Preco(0));
}
```

```bash
dotnet test --output Detailed
```

```text saída, sem os caminhos
passed TabelaTestes.Da_desconto_acima_de_dez_quilos
passed TabelaTestes.Recusa_peso_zero
passed TabelaTestes.Nunca_cobra_menos_que_o_minimo
passed TabelaTestes.Cobra_sete_reais_por_quilo
Test run summary: Passed!
  total: 4
  failed: 0
  succeeded: 4
```

Três partes em cada um: **preparar, agir, conferir**. E o nome do método conta a **regra**, em português. Quando falhar, a lista de nomes já diz o que quebrou.

## Ver falhar

Alguém trocou o `>` por `>=` no desconto, sem querer, e mudou o mínimo para 12:

```bash
sed -i 's/quilos > 10/quilos >= 10/; s/15m/12m/' Tabela.cs
dotnet test
```

```text saída
failed TabelaTestes.Nunca_cobra_menos_que_o_minimo
  Assert.Equal() Failure: Values differ
  Expected: 15
  Actual:   12
    at TabelaTestes.Nunca_cobra_menos_que_o_minimo() in TabelaTestes.cs:12
Test run summary: Failed!
  total: 4
  failed: 1
  succeeded: 3
```

O teste mostrou o esperado, o obtido e a linha. Mas olhe de novo: **duas** mudanças, e só **uma** foi pega. O caso de exatos dez quilos ninguém testou. As bordas são onde os erros moram, e o próximo artigo trata delas.

## Cada teste, uma folha limpa

O xUnit cria um **objeto novo** da classe para cada método. O que um teste guarda em um campo não aparece no outro. Preparação comum vai no construtor; limpeza, no `Dispose`.

Algo caro de criar, como um banco, pode ser dividido com `IClassFixture<T>`: um para a classe toda.

## Rodar só alguns

| Quero | Comando |
| --- | --- |
| Uma classe | `dotnet test --filter-class TabelaTestes` |
| Um método | `dotnet test --filter-method "*desconto*"` |
| Ver os nomes | `dotnet test --list-tests` |
| Repetir ao salvar | `dotnet watch test` |

Os dois filtros são do xUnit 3. Projetos com o motor antigo usam `--filter "FullyQualifiedName~desconto"`.

> [!nao] Teste que depende do outro
>
> "Primeiro roda o que cadastra, depois o que busca." O xUnit não garante ordem, e roda classes **em paralelo**. Cada teste prepara o que precisa.

> [!atencao] Desconfie do verde
>
> Escreveu o teste e ele passou de primeira? Estrague o código de propósito, como fizemos, e veja ficar vermelho. Há testes que passam porque não conferem nada.
