> [!definicao]
>
> `TryParse` quer dizer "**tente** ler". Ele recebe um texto e responde `true` ou `false`: deu ou não deu. Se deu, entrega o valor convertido. Se não deu, o programa segue a vida.

> [!analogia] A máquina de fichas
>
> Na lavanderia de autoatendimento, a máquina só liga com **ficha**. Se você enfia um botão de camisa, ela não pega fogo: **devolve o botão** e espera. O `Parse` é uma máquina sem essa bandejinha. Com um botão, ela emperra, e a loja para. O `TryParse` é a máquina com a bandeja de devolução.

```animacao
maquina-que-devolve-o-botao-cs
```

## As duas máquinas

```csharp emperra.cs
int pecas = int.Parse("quatro");
Console.WriteLine("nunca chega aqui");
```

```bash
dotnet run emperra.cs
```

```text saída
Unhandled exception. System.FormatException: The input string 'quatro' was not in a correct format.
```

E agora com a bandeja:

```csharp devolve.cs
bool deu = int.TryParse("quatro", out int pecas);

Console.WriteLine(deu);
Console.WriteLine(pecas);
Console.WriteLine("segue a vida");
```

```bash
dotnet run devolve.cs
```

```text saída
False
0
segue a vida
```

## Entender a linha

```text
bool deu = int.TryParse("quatro", out int pecas);
```

Um método devolve um valor só. Aqui precisamos de dois: "deu certo?" e "qual é o número?". O primeiro sai do jeito normal. O segundo sai pela palavra **`out`**, que é uma porta de saída extra: o método preenche a variável `pecas` para você. O artigo [ref, out e in](/conceitos/ref-out-e-in-em-csharp) conta o resto.

Quando falha, `pecas` recebe **0**. Por isso não dá para olhar só o número: zero pode ser "não deu" ou pode ser um zero digitado. Olhe sempre o `bool`.

## O jeito do dia a dia

Como `TryParse` devolve um `bool`, ele cabe direto no `if`:

```csharp pedido.cs
Console.WriteLine("Quantas peças?");
string? digitado = Console.ReadLine();

if (int.TryParse(digitado, out int pecas))
{
    Console.WriteLine($"Total: R$ {pecas * 9.50m}");
}
else
{
    Console.WriteLine($"\"{digitado}\" não é um número inteiro.");
}
```

```bash
echo "4" | dotnet run pedido.cs
echo "quatro" | dotnet run pedido.cs
```

```text saída
Quantas peças?
Total: R$ 38,00
Quantas peças?
"quatro" não é um número inteiro.
```

Ele também aceita `null` sem reclamar e responde `false`.

## O que passa e o que não passa

```csharp testes.cs
string[] textos = ["12", " 12 ", "-3", "1.000", "4,5", "99999999999", ""];

foreach (string t in textos)
{
    bool deu = int.TryParse(t, out int n);
    Console.WriteLine($"{"[" + t + "]",-14} {deu,-6} {n}");
}
```

```bash
dotnet run testes.cs
```

```text saída
[12]           True   12
[ 12 ]         True   12
[-3]           True   -3
[1.000]        False  0
[4,5]          False  0
[99999999999]  False  0
[]             False  0
```

Espaços nas pontas e sinal de menos passam. Ponto de milhar, vírgula, texto vazio e número grande demais para `int` não passam.

## Dinheiro e datas: diga a cultura

Para `decimal`, `double` e datas, os costumes do lugar contam. Diga qual vale:

```csharp dinheiro.cs
using System.Globalization;

var brasil = CultureInfo.GetCultureInfo("pt-BR");

decimal.TryParse("9,50", NumberStyles.Number, brasil, out decimal preco);
Console.WriteLine(preco);

bool deu = DateOnly.TryParseExact("15/01/2027", "dd/MM/yyyy", brasil, DateTimeStyles.None, out DateOnly entrega);
Console.WriteLine($"{deu} {entrega:D}");

Console.WriteLine(DateOnly.TryParseExact("31/02/2027", "dd/MM/yyyy", brasil, DateTimeStyles.None, out _));
```

```bash
dotnet run dinheiro.cs
```

```text saída
9,50
True sexta-feira, 15 de janeiro de 2027
False
```

`TryParseExact` exige o formato exato. E ele sabe que fevereiro não tem dia 31. O `out _` quer dizer "não me interessa o valor, só se deu".

## Depois de converter, validar

Um número pode ser lido direitinho e **não fazer sentido**:

```csharp valida.cs
string digitado = "-5";

if (!int.TryParse(digitado, out int pecas))
    Console.WriteLine("Não é número.");
else if (pecas is < 1 or > 200)
    Console.WriteLine("A quantidade vai de 1 a 200.");
else
    Console.WriteLine($"{pecas} peças.");
```

```bash
dotnet run valida.cs
```

```text saída
A quantidade vai de 1 a 200.
```

São duas perguntas, nesta ordem: **é** um número? **Serve** para mim?

```ramos
Parse ou TryParse?
O texto veio de uma pessoa, arquivo ou rede -> TryParse
Eu mesmo escrevi o texto no código -> Parse
Se vier errado, o programa não tem como continuar -> Parse, e deixe cair com a mensagem
```

> [!nao] Quase todo tipo tem o seu
>
> `bool.TryParse`, `Guid.TryParse`, `TimeSpan.TryParse`, `Enum.TryParse`. Aprendeu um, aprendeu todos.

> [!atencao] Ignorar o resultado
>
> `int.TryParse(texto, out int n);` sozinho na linha compila, e `n` vira 0 em silêncio quando o texto é ruim. O pedido sai de graça, e ninguém sabe por quê. Se você não olha o `bool`, prefira o `Parse`, que ao menos grita.
