> [!definicao]
>
> Uma **expressão regular**, ou **regex**, é um desenho de como um texto deve ser. `\d{5}-\d{3}` quer dizer "cinco dígitos, um traço, três dígitos": o formato de um CEP. Com o desenho na mão, o C# confere, procura e troca.

> [!analogia] O molde de papelão
>
> Para saber se uma etiqueta é válida, Rute tem um **molde de papelão** com janelinhas: três quadradas para letras, um risco, quatro redondas para números. Ela põe o molde em cima da etiqueta. **Encaixou? Vale.** O molde não diz qual é o pedido. Ele só diz se o formato está certo. Pelas janelinhas, ainda dá para copiar só os números.

```animacao
molde-de-papelao-cs
```

## As peças do molde

| Peça | Combina com |
| --- | --- |
| `\d` | Um dígito |
| `\w` | Letra, dígito ou `_` |
| `\s` | Um espaço em branco |
| `.` | Qualquer caractere |
| `[abc]` | Um destes |
| `[A-Z]` | Uma maiúscula de A a Z |
| `[^0-9]` | Qualquer um, **menos** dígito |
| `{4}` | Exatamente 4 do anterior |
| `{2,5}` | De 2 a 5 |
| `+` | Um ou mais |
| `*` | Zero ou mais |
| `?` | Zero ou um |
| `^` e `$` | Começo e fim do texto |
| `a\|b` | Um ou outro |

Não precisa decorar. Todo mundo consulta.

## Conferir um formato

```csharp confere.cs
using System.Text.RegularExpressions;

string molde = @"^PED-\d{4}$";

Console.WriteLine(Regex.IsMatch("PED-0042", molde));
Console.WriteLine(Regex.IsMatch("PED-42", molde));
Console.WriteLine(Regex.IsMatch("xPED-0042x", molde));
Console.WriteLine(Regex.IsMatch("xPED-0042x", @"PED-\d{4}"));
```

```bash
dotnet run confere.cs
```

```text saída
True
False
False
True
```

O `@` antes das aspas evita ter que dobrar as barras.

Compare as duas últimas. Sem `^` e `$`, serve um pedaço qualquer do texto, mesmo com lixo em volta. Para **validar** um campo, use sempre os dois.

## Procurar e copiar partes

Parênteses marcam uma **janelinha** que será copiada. Com `?<nome>`, ela ganha um nome:

```csharp achar.cs
using System.Text.RegularExpressions;

string recado = "Trocar PED-0042 por PED-0043 até as 18h.";

foreach (Match m in Regex.Matches(recado, @"PED-(?<numero>\d{4})"))
{
    Console.WriteLine($"{m.Value} na posição {m.Index}, número {m.Groups["numero"].Value}");
}
```

```bash
dotnet run achar.cs
```

```text saída
PED-0042 na posição 7, número 0042
PED-0043 na posição 20, número 0043
```

`Matches` traz todos os achados. `Match`, no singular, traz só o primeiro, e a propriedade `Success` diz se achou.

## Trocar

```csharp trocar.cs
using System.Text.RegularExpressions;

Console.WriteLine(Regex.Replace("(11) 99999-0000", @"\D", ""));
Console.WriteLine(Regex.Replace("camisa    branca", @"\s+", " "));
Console.WriteLine(Regex.Replace("2027-01-15", @"(\d+)-(\d+)-(\d+)", "$3/$2/$1"));
```

```bash
dotnet run trocar.cs
```

```text saída
11999990000
camisa branca
15/01/2027
```

- `\D` é o contrário de `\d`: tudo o que **não** é dígito. Trocado por nada, sobra o telefone limpo.
- `\s+` pega uma fila de espaços e deixa um.
- `$1`, `$2` e `$3` são as janelinhas, na ordem. A data foi remontada.

## O jeito recomendado: GeneratedRegex

O .NET precisa interpretar o molde antes de usar. Com o atributo `[GeneratedRegex]`, esse trabalho é feito **na compilação**: o compilador escreve, por você, o código C# que faz a busca.

```csharp gerado.cs
using System.Text.RegularExpressions;

Console.WriteLine(Moldes.Cep().IsMatch("01310-100"));
Console.WriteLine(Moldes.Cep().IsMatch("1310-100"));

static partial class Moldes
{
    [GeneratedRegex(@"^\d{5}-\d{3}$")]
    public static partial Regex Cep();
}
```

```bash
dotnet run gerado.cs
```

```text saída
True
False
```

É mais rápido, e um molde mal escrito vira **erro de compilação** em vez de falha em uso. A palavra `partial` diz que a outra metade do método é escrita pelo [gerador de código](/conceitos/geradores-de-codigo-fonte-no-dotnet).

## Quando não usar

```ramos
O que eu preciso fazer?
Saber se contém uma palavra -> Contains
Cortar por um separador -> Split
Conferir ou extrair um formato -> Regex
Ler HTML, JSON ou e-mail com todas as regras -> Uma biblioteca própria para isso
```

O formato certo também não prova que o dado existe. `99999-999` encaixa no molde do CEP e não é endereço de ninguém.

> [!nao] Testar o molde
>
> O site `regex101.com` colore cada parte e explica em inglês o que ela faz. Escolha o sabor **.NET** na lateral. Não cole ali dados reais de clientes.

> [!atencao] O molde que trava o servidor
>
> Certos desenhos, como `^(a+)+$`, levam um tempo absurdo com textos maldosos. É um ataque conhecido, o ReDoS. Quando o texto vem de fora, ponha um limite de tempo: `Regex.IsMatch(texto, molde, RegexOptions.None, TimeSpan.FromMilliseconds(200))`. Ou use `RegexOptions.NonBacktracking`, que não sofre disso.
