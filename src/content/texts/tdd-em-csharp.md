> [!definicao]
>
> **TDD** é escrever o teste **antes** do código. São voltas curtas, de minutos: um teste que falha, o mínimo para passar, uma arrumada. O teste deixa de ser a conferência do fim e vira a **descrição** do que falta fazer.

> [!analogia] O gabarito do marceneiro
>
> Antes de cortar a gaveta, o marceneiro faz um **gabarito** do vão. Corta, encaixa, lixa um pouco, encaixa de novo. Nunca corta as vinte peças para descobrir no fim que nenhuma entra. O gabarito veio primeiro, e diz na hora se está bom.

```animacao
gabarito-do-marceneiro-cs
```

## Uma regra, três voltas

A regra: o cartão fidelidade ganha um carimbo a cada lavagem, e a **décima é de graça**.

### Volta 1: vermelho

```csharp CartaoTestes.cs
public class CartaoTestes
{
    [Fact]
    public void A_primeira_lavagem_e_cobrada() => Assert.Equal(30m, new Cartao().Cobrar(30m));
}
```

O resultado:

```text saída
CartaoTestes.cs(4,73): error CS0246: The type or namespace name 'Cartao' could not be found (are you missing a using directive or an assembly reference?)
```

Não compila: a classe nem existe. **Isso já é o vermelho.** Agora o mínimo:

```csharp Cartao.cs
public class Cartao
{
    public decimal Cobrar(decimal valor) => valor;
}
```

Verde. Parece bobo, e já decidiu duas coisas: o nome do método e o que ele recebe.

### Volta 2: a regra de verdade

```csharp CartaoTestes.cs
public class CartaoTestes
{
    readonly Cartao cartao = new();

    [Fact]
    public void A_primeira_lavagem_e_cobrada() => Assert.Equal(30m, cartao.Cobrar(30m));

    [Fact]
    public void A_decima_e_de_graca()
    {
        for (var i = 1; i <= 9; i++) cartao.Cobrar(30m);
        Assert.Equal(0m, cartao.Cobrar(30m));
    }

    [Fact]
    public void Depois_da_gratis_comeca_de_novo()
    {
        for (var i = 1; i <= 10; i++) cartao.Cobrar(30m);
        Assert.Equal(30m, cartao.Cobrar(30m));
    }
}
```

O resultado:

```text saída
failed CartaoTestes.A_decima_e_de_graca
  Assert.Equal() Failure: Values differ
  Expected: 0
  Actual:   30
    at CartaoTestes.A_decima_e_de_graca() in CartaoTestes.cs:12
Test run summary: Failed!
  total: 3
  failed: 1
  succeeded: 2
```

Um falhou, e pelo motivo **certo**: cobrou 30 em vez de zero. Agora o código:

```csharp Cartao.cs
public class Cartao
{
    int carimbos;

    public decimal Cobrar(decimal valor)
    {
        carimbos++;
        if (carimbos == 10) { carimbos = 0; return 0m; }
        return valor;
    }
}
```

O resultado:

```text saída
Test run summary: Passed!
  total: 3
  failed: 0
  succeeded: 3
```

### Volta 3: arrumar

Com tudo verde, dá para mexer sem medo. O 10 solto ganha nome:

```csharp Cartao.cs
public class Cartao
{
    const int Gratis = 10;
    int lavagens;

    public decimal Cobrar(decimal valor) => ++lavagens % Gratis == 0 ? 0m : valor;
}
```

O resultado:

```text saída
Test run summary: Passed!
  total: 3
  failed: 0
  succeeded: 3
```

O comportamento é o mesmo, e a prova levou um segundo.

## Por que a ordem importa

- Você **viu o teste falhar**. Sabe que ele confere alguma coisa.
- Você usou a classe **antes** de fazê-la. Nome ruim e parâmetro a mais aparecem na hora.
- Você parou quando acabou. Sem "já que estou aqui, e se um dia…".

## Quando usar

```ramos
O que vou escrever?
Regra com casos: preço, prazo, permissão -> TDD brilha
Um defeito relatado -> Teste que o reproduz primeiro, sempre
Endpoint que só guarda e busca -> Teste de integração, antes ou depois
Não sei ainda como resolver -> Explore sem testes, jogue fora e recomece com eles
Ajuste de cor na tela -> Não
```

O segundo caso é o melhor lugar para começar, mesmo para quem não gosta do resto. Um defeito com teste **não volta**.

> [!nao] Passos grandes
>
> Escrever dez testes e depois o código inteiro é outra coisa, e perde a graça. Uma volta que passa de dez minutos estava grande demais: apague e faça menor.

> [!atencao] Repetir o arquivo ao salvar
>
> Deixe `dotnet watch test` rodando em um canto da tela. O ciclo vira: salvar, olhar a cor, continuar.
