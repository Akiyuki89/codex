> [!definicao]
>
> **sealed** quer dizer "lacrado". Uma classe `sealed` não pode servir de base: ninguém herda dela. O resto funciona igual, com `new`, métodos e interfaces.

> [!analogia] O lacre do medidor
>
> O medidor de água da lavanderia tem um **lacre** de arame e chumbo. Qualquer um lê o número. Ninguém abre e troca uma peça por dentro. A companhia pode consertar o aparelho quando quiser, porque sabe que só existe **aquele** modelo, sem adaptações de morador. Sem o lacre, cada conserto precisaria adivinhar o que cada um mudou.

```animacao
lacre-do-medidor-cs
```

## Lacrar

```csharp recibo.cs
class ReciboFalso : Recibo;

sealed class Recibo
{
    public decimal Valor { get; init; }
}
```

```bash
dotnet run recibo.cs
```

```text saída
recibo.cs(1,21): error CS0509: "ReciboFalso": não é possível derivar do tipo sealed "Recibo"
```

O `Recibo` é o que é. Quem recebe um tem a certeza de que `Valor` não foi trocado por uma versão esperta.

## Por que fechar

**Para poder mudar.** Uma classe aberta tem um segundo público: quem herda. Cada método `virtual` e cada `protected` viram promessa. Com ela fechada, você reorganiza o interior sem medo.

**Para evitar surpresa.** A [igualdade](/conceitos/igualdade-equals-gethashcode-em-csharp) de dois objetos, por exemplo, fica bem mais complicada se uma filha puder acrescentar dados.

**Para o JIT.** Sabendo que não há filhas, o .NET pode chamar o método direto, sem consultar qual versão vale. O ganho é pequeno, e em um laço quente aparece.

| | Aberta | `sealed` |
| --- | --- | --- |
| Herdar | Pode | Não pode |
| Abrir depois | Não se aplica | Pode, sem quebrar ninguém |
| Fechar depois | Quebra quem herdou | Não se aplica |

A terceira linha explica o conselho comum: **comece fechado**. Abrir é sempre possível, e fechar, não.

## Lacrar só um método

Em uma família de três andares, o do meio pode dizer "daqui para baixo, esta versão é a definitiva":

```csharp meio.cs
Maquina m = new LavadoraGrande();
m.Encerrar();

class Maquina
{
    public virtual void Encerrar() => Console.WriteLine("desliga");
}

class Lavadora : Maquina
{
    public sealed override void Encerrar() => Console.WriteLine("escoa a água e desliga");
}

class LavadoraGrande : Lavadora;
```

```bash
dotnet run meio.cs
```

```text saída
escoa a água e desliga
```

Se `LavadoraGrande` tentasse um `override Encerrar`, o compilador recusaria. A água sempre escoa.

## closed: fechado para os de fora

Entre "qualquer um herda" e "ninguém herda" há um meio-termo que o C# 15, do .NET 11, trouxe como palavra: **closed**. Só as classes do **mesmo projeto** herdam. E, como a lista de filhas é conhecida, o `switch` sabe se você tratou todas:

```csharp situacao.cs
Situacao s = new Pronta("gancho 12");

string texto = s switch
{
    Lavando l => $"faltam {l.Minutos} minutos",
    Pronta p => $"retirar no {p.Gancho}"
};

Console.WriteLine(texto);

closed record Situacao;
record Lavando(int Minutos) : Situacao;
record Pronta(string Gancho) : Situacao;
```

```bash
dotnet run situacao.cs
```

```text saída
retirar no gancho 12
```

Não há o caso `_` no fim, e o compilador não reclamou. Criou uma terceira situação? Ele avisa em cada `switch` que ficou incompleto. Uma classe `closed` também é abstrata: não aceita `new`.

No .NET 10 dá para chegar perto com uma base de construtor `private` e as filhas **dentro** dela. Ninguém de fora herda, mas o compilador não faz a conferência do `switch`.

```ramos
Qual eu escolho?
Não pensei em ninguém herdando dela -> sealed
Foi desenhada para ser base -> Aberta, ou abstrata
As filhas são poucas e todas minhas -> closed, com C# 15
```

> [!nao] Quem já vem lacrado
>
> `string`, todos os [structs](/conceitos/struct-e-quando-usar-em-csharp) e os `enum` não aceitam herança. Por isso não existe "uma string minha". Para acrescentar ações a eles, use [métodos de extensão](/conceitos/metodos-de-extensao-em-csharp).

> [!atencao] Lacrado e impossível de testar?
>
> Alguns evitam `sealed` porque certas ferramentas de teste criam um dublê **herdando** da classe. A saída não é abrir tudo. Faça o código depender de uma [interface](/conceitos/interfaces-em-csharp), e o dublê cumpre a interface. A classe continua fechada.
