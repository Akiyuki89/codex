> [!definicao]
>
> **null** é o valor que quer dizer "**não há nada aqui**". Um tipo **anulável** é aquele que aceita `null`, e ele se escreve com uma interrogação: `string?`, `int?`. A interrogação é um aviso para quem for usar: confira antes.

> [!analogia] O cabide vazio
>
> Há uma diferença entre uma **camisa sem nada no bolso** e um **cabide sem camisa**. No primeiro caso, você enfia a mão no bolso e não acha nada. Tudo bem. No segundo, você estende a mão para o bolso de uma camisa que **não existe** e agarra o ar. Texto vazio é a camisa de bolso vazio. `null` é o cabide sem camisa.

```animacao
cabide-sem-camisa-cs
```

## Zero, vazio e null

| Valor | O que diz |
| --- | --- |
| `0` | Sei a quantidade, e é zero |
| `""` | Sei o texto, e ele está vazio |
| `null` | **Não sei** ou **não há** |

O cliente não tem telefone: `null`. O cliente deve zero reais: `0`. Trocar um pelo outro estraga relatório.

## O erro mais famoso do C#

```csharp cabide.cs
string? observacao = null;

Console.WriteLine(observacao.Length);
```

```bash
dotnet run cabide.cs
```

```text saída
cabide.cs(3,19): warning CS8602: Dereference of a possibly null reference.
Unhandled exception. System.NullReferenceException: Object reference not set to an instance of an object.
   at Program.<Main>$(String[] args) in cabide.cs:line 3
```

São dois recados. O primeiro é um **aviso do compilador**: você está mexendo em algo que pode ser nulo. Ele avisou antes! O segundo é o tombo: `NullReferenceException`, com a frase *Object reference not set to an instance of an object*. Em português: "pediu o bolso de uma camisa que não existe".

## Conferir antes

Pergunte com `is null` ou `is not null`:

```csharp confere.cs
string? observacao = null;

if (observacao is null)
{
    Console.WriteLine("Sem observação.");
}
else
{
    Console.WriteLine($"Observação com {observacao.Length} letras.");
}
```

```bash
dotnet run confere.cs
```

```text saída
Sem observação.
```

Desta vez não houve aviso. Dentro do `else`, o compilador sabe que já foi conferido.

## A interrogação muda a promessa

| Você escreve | Você promete |
| --- | --- |
| `string nome` | Sempre vai haver um nome |
| `string? apelido` | Pode não haver |

Se você quebrar a promessa, o compilador avisa:

```csharp promessa.cs
string nome = null;
Console.WriteLine("Seguiu mesmo assim");
```

```bash
dotnet run promessa.cs
```

```text saída
promessa.cs(1,15): warning CS8600: Converting null literal or possible null value to non-nullable type.
Seguiu mesmo assim
```

Repare que é um **aviso**, e o programa rodou. Com `string`, a interrogação é um combinado que o compilador fiscaliza, mas não impõe. Por isso, leve esses avisos a sério.

## Números que podem faltar

Um `int` comum **não aceita** `null` de jeito nenhum. Para permitir, ponha a interrogação:

```csharp prazo.cs
int? diasDeAtraso = null;
Console.WriteLine(diasDeAtraso.HasValue);

diasDeAtraso = 3;
Console.WriteLine(diasDeAtraso.HasValue);
Console.WriteLine(diasDeAtraso.Value + 1);
```

```bash
dotnet run prazo.cs
```

```text saída
False
True
4
```

`HasValue` pergunta se há valor, e `Value` pega o valor. Pegar o `Value` de um que está vazio também derruba o programa.

## Um plano B em uma linha

O operador `??` quer dizer "se for nulo, use isto":

```csharp planob.cs
string? telefone = null;

Console.WriteLine(telefone ?? "não informado");
```

```bash
dotnet run planob.cs
```

```text saída
não informado
```

Há outros atalhos da mesma família, como `?.` e `??=`. Eles estão em [null seguro](/conceitos/null-seguro-em-csharp).

```ramos
Este dado pode faltar?
Nunca, sem ele não há pedido -> Tipo sem interrogação
Às vezes, e tudo bem -> Tipo com interrogação, e confira antes de usar
Falta, mas existe um padrão bom -> Use o padrão no lugar de null
```

> [!nao] Por que isso existe?
>
> O `null` nasceu em 1965, em outra linguagem, e o próprio inventor, Tony Hoare, o chamou de "erro de um bilhão de dólares". A interrogação nas referências chegou no C# 8, em 2019, para que o compilador ajude a encontrar os cabides vazios.

> [!atencao] O ponto de exclamação não conserta nada
>
> Escrever `observacao!.Length` cala o aviso. Ele diz ao compilador "confie em mim". Se você estiver errado, o programa cai do mesmo jeito, e agora sem aviso. Prefira conferir com `if`.
