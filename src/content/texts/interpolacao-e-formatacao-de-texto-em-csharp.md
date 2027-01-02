> [!definicao]
>
> **Interpolar** é encaixar valores no meio de um texto. Ponha um `$` antes das aspas e escreva a variável entre chaves: `$"Olá, {nome}"`. **Formatar** é dizer como o valor deve aparecer: com duas casas, com R$, com zeros na frente.

> [!analogia] O recibo de talão
>
> No talão da lavanderia já vem impresso: "Recebi de ______ a quantia de R$ ______ no dia ___/___/___". Rute só preenche as **lacunas**, e cada lacuna tem um jeito próprio: na do dinheiro cabem duas casas, na do dia cabem barras. O texto com `$` é o talão. As chaves são as lacunas.

```animacao
lacunas-do-talao-cs
```

## Preencher as lacunas

```csharp talao.cs
string cliente = "Célia";
int pecas = 3;
decimal preco = 9.50m;

Console.WriteLine($"{cliente} deixou {pecas} peças.");
Console.WriteLine($"Total: R$ {pecas * preco}");
```

```bash
dotnet run talao.cs
```

```text saída
Célia deixou 3 peças.
Total: R$ 28,50
```

Dentro das chaves cabe uma variável, uma conta ou a chamada de um método. Sem o `$`, as chaves apareceriam como estão escritas.

O jeito antigo era emendar com `+`: `cliente + " deixou " + pecas + " peças."`. Funciona, mas é fácil esquecer um espaço.

## Dizer o formato

Depois do valor, ponha **dois-pontos** e um código:

```csharp formatos.cs
decimal total = 1234.5m;
double ocupacao = 0.256;
int pedido = 42;

Console.WriteLine($"{total:C}");
Console.WriteLine($"{total:N2}");
Console.WriteLine($"{total:F2}");
Console.WriteLine($"{ocupacao:P1}");
Console.WriteLine($"{pedido:D6}");
```

```bash
dotnet run formatos.cs
```

```text saída
R$ 1.234,50
1.234,50
1234,50
25,6%
000042
```

| Código | Nome | O que faz |
| --- | --- | --- |
| `C` | Moeda (*currency*) | Símbolo, milhar e duas casas |
| `N2` | Número | Milhar e 2 casas |
| `F2` | Fixo | 2 casas, sem milhar |
| `P1` | Porcentagem | Multiplica por 100 e põe `%` |
| `D6` | Inteiro | Completa com zeros até 6 dígitos |

O formato só muda o que **aparece**. A variável `total` continua valendo `1234.5`.

Dá para montar um desenho próprio: `0` é uma casa obrigatória, e `#` uma casa opcional. `{total:#,##0.00}` mostra milhar e duas casas.

## Datas

```csharp datas.cs
var entrega = new DateTime(2027, 1, 15, 14, 30, 0);

Console.WriteLine($"{entrega:d}");
Console.WriteLine($"{entrega:D}");
Console.WriteLine($"{entrega:dd/MM 'às' HH:mm}");
Console.WriteLine($"{entrega:yyyy-MM-dd}");
```

```bash
dotnet run datas.cs
```

```text saída
15/01/2027
sexta-feira, 15 de janeiro de 2027
15/01 às 14:30
2027-01-15
```

| Letras | Querem dizer |
| --- | --- |
| `dd` | Dia com dois dígitos |
| `MM` | Mês. Maiúsculo! |
| `mm` | Minutos. Minúsculo! |
| `yyyy` | Ano |
| `HH` | Hora de 0 a 23 |
| `hh` | Hora de 1 a 12 |

Trocar `MM` por `mm` mostra os minutos no lugar do mês, e ninguém percebe até o primeiro cliente reclamar.

## Alinhar em colunas

Uma **vírgula** dentro da chave define a largura. Positiva, encosta à direita. Negativa, à esquerda:

```csharp tabela.cs
Console.WriteLine($"{"Peça",-10}{"Preço",10}");
Console.WriteLine($"{"Camisa",-10}{9.50m,10:C}");
Console.WriteLine($"{"Edredom",-10}{45m,10:C}");
```

```bash
dotnet run tabela.cs
```

```text saída
Peça           Preço
Camisa       R$ 9,50
Edredom     R$ 45,00
```

Primeiro a largura, depois o formato: `{valor,10:C}`.

## Escolher o idioma

O `R$` saiu porque o computador está em português do Brasil. Um servidor costuma estar em inglês, e o mesmo programa mostraria outra coisa. Para não depender da sorte, diga a **cultura**:

```csharp cultura.cs
using System.Globalization;

var brasil = CultureInfo.GetCultureInfo("pt-BR");
var japao = CultureInfo.GetCultureInfo("ja-JP");
decimal total = 1234.5m;

Console.WriteLine(total.ToString("C", brasil));
Console.WriteLine(total.ToString("C", japao));
Console.WriteLine(total.ToString(CultureInfo.InvariantCulture));
```

```bash
dotnet run cultura.cs
```

```text saída
R$ 1.234,50
￥1,235
1234.5
```

O iene não tem centavos, então o valor foi arredondado. A `InvariantCulture` é uma cultura neutra, com ponto: use para gravar arquivos e trocar dados entre programas. Mais em [cultura, acentos e comparação](/conceitos/cultura-acentos-e-comparacao-de-texto-em-csharp).

> [!nao] Como escrever uma chave de verdade
>
> Dobre: `$"{{{pedido}}}"` mostra `{42}`. As chaves dobradas viram uma chave, e a do meio é a lacuna.

> [!atencao] Interpolação não é lugar de SQL
>
> Nunca monte um comando de banco encaixando o que a pessoa digitou no texto. É assim que acontece a injeção de SQL, uma falha de segurança grave. Use os parâmetros do banco, como mostra [Dapper](/conceitos/dapper-no-aspnet).
