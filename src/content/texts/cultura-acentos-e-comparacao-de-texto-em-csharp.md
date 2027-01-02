> [!definicao]
>
> **Cultura** (`CultureInfo`) é o pacote de costumes de um idioma e de um país: se a casa decimal é vírgula ou ponto, se a data começa pelo dia ou pelo mês, qual é a moeda, e onde o `Á` entra na ordem alfabética.

> [!analogia] O bilhete do turista
>
> Um hóspede americano deixa um bilhete: "*Pick up 03/04*". Rute lê **3 de abril**. Ele quis dizer **4 de março**. Os dois leram os mesmos números, cada um com os costumes da sua terra. Ninguém errou, e a roupa ficou um mês na prateleira. Entre programas acontece igual, e por isso se combina **antes** qual é o costume.

```animacao
bilhete-do-turista-cs
```

## O mesmo valor em três lugares

```csharp turista.cs
using System.Globalization;

decimal total = 1234.5m;
var dia = new DateTime(2027, 4, 3);

foreach (string nome in new[] { "pt-BR", "en-US", "de-DE" })
{
    var cultura = CultureInfo.GetCultureInfo(nome);
    Console.WriteLine($"{nome}: {total.ToString("N2", cultura),9}  {dia.ToString("d", cultura)}");
}
```

```bash
dotnet run turista.cs
```

```text saída
pt-BR:  1.234,50  03/04/2027
en-US:  1,234.50  4/3/2027
de-DE:  1.234,50  03.04.2027
```

O código `pt-BR` é "português, do Brasil". A primeira parte é a língua, a segunda é o país.

## O perigo ao ler

Mostrar errado é feio. **Ler** errado custa dinheiro:

```csharp perigo.cs
using System.Globalization;

string doArquivo = "9.50";

Console.WriteLine(decimal.Parse(doArquivo, CultureInfo.GetCultureInfo("pt-BR")));
Console.WriteLine(decimal.Parse(doArquivo, CultureInfo.InvariantCulture));
```

```bash
dotnet run perigo.cs
```

```text saída
950
9,50
```

No Brasil, o ponto separa **milhar**. Então "9.50" foi lido como 950, sem erro nenhum. Uma camisa de nove e cinquenta virou novecentos e cinquenta.

Esse defeito adora aparecer só no servidor: no seu computador a cultura é uma, lá é outra.

```ramos
Para quem é este texto?
Para uma pessoa ler na tela -> A cultura da pessoa
Para um arquivo, um banco ou outro programa -> CultureInfo.InvariantCulture
```

`InvariantCulture` é uma cultura de mentira, combinada por todos: ponto decimal, e nunca muda.

## Comparar textos

Há dois jeitos de comparar, e eles respondem coisas diferentes.

**Ordinal**: compara os números de cada letra. É rápido, exato e igual em todo lugar. Serve para códigos, chaves, nomes de arquivo:

```csharp codigos.cs
string digitado = "ped-42";

Console.WriteLine(digitado == "PED-42");
Console.WriteLine(string.Equals(digitado, "PED-42", StringComparison.OrdinalIgnoreCase));
```

```bash
dotnet run codigos.cs
```

```text saída
False
True
```

**Por cultura**: segue o idioma. Serve para mostrar listas a pessoas:

```csharp ordem.cs
string[] nomes = ["Zeca", "Ágata", "bruno", "Carla"];

Console.WriteLine(string.Join(", ", nomes.Order(StringComparer.Ordinal)));
Console.WriteLine(string.Join(", ", nomes.Order(StringComparer.CurrentCulture)));
```

```bash
dotnet run ordem.cs
```

```text saída
Carla, Zeca, bruno, Ágata
Ágata, bruno, Carla, Zeca
```

Na ordem ordinal, as maiúsculas vêm antes das minúsculas, e letras com acento vão para o fim da tabela. Para quem lê, a segunda linha é a certa.

## Buscar sem acento

Ninguém digita acento em campo de busca. Peça para ignorá-lo:

```csharp busca.cs
using System.Globalization;

var regras = CultureInfo.GetCultureInfo("pt-BR").CompareInfo;
var ignorar = CompareOptions.IgnoreCase | CompareOptions.IgnoreNonSpace;

Console.WriteLine(regras.Compare("João", "joao", ignorar) == 0);
Console.WriteLine(regras.IndexOf("Lençol de algodão", "algodao", ignorar));
```

```bash
dotnet run busca.cs
```

```text saída
True
10
```

`Compare` devolve 0 quando são iguais. `IndexOf` diz em que posição achou, ou `-1`. O nome *NonSpace* vem de "marca que não ocupa espaço": o acento, que fica em cima da letra.

## Trocar a cultura do programa

```csharp troca.cs
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("en-US");
Console.WriteLine($"{1234.5m:C}");

CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("pt-BR");
Console.WriteLine($"{1234.5m:C}");
```

```bash
dotnet run troca.cs
```

```text saída
$1,234.50
R$ 1.234,50
```

Em um programa de terminal, resolve. Em uma API, cada requisição pode vir de um país, e o ASP.NET Core tem peças próprias para isso.

> [!nao] O i turco
>
> Em turco existem dois `i`: com ponto e sem ponto. Em um computador configurado para lá, `"TITLE".ToLower()` não vira `"title"`. Programas inteiros já quebraram na Turquia por causa disso. Para códigos, use `ToUpperInvariant()` e `OrdinalIgnoreCase`.

> [!atencao] Comparar com ToLower dos dois lados
>
> `a.ToLower() == b.ToLower()` cria dois textos novos à toa e cai no problema do `i` turco. `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` faz o mesmo, sem criar nada e sem surpresa.
