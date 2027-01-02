> [!definicao]
>
> O C# tem vários tipos de número porque nenhum serve para tudo. Os **inteiros** (`int`, `long`) contam coisas. O **double** mede com muita rapidez e uma pequena imprecisão. O **decimal** guarda casas decimais **exatas**, como o dinheiro pede.

> [!analogia] A balança e a caixa registradora
>
> A balança que pesa o saco de roupa mostra 7,3 quilos. Se o certo for 7,2998, ninguém reclama. A **caixa registradora** não tem essa folga: se faltar um centavo, o caixa não fecha. Cada aparelho tem o seu rigor. `double` é a balança. `decimal` é a caixa registradora.

```animacao
balanca-e-caixa-registradora-cs
```

## Os tipos

| Tipo | Guarda | Use para |
| --- | --- | --- |
| `int` | Inteiros até cerca de 2 bilhões | Contar peças, idades, quantidades |
| `long` | Inteiros até cerca de 9 quintilhões | Números de registro, bytes, contagens enormes |
| `double` | Com vírgula, aproximado | Peso, distância, temperatura |
| `decimal` | Com vírgula, exato, até 28 dígitos | Dinheiro, impostos |
| `float` | Com vírgula, menos precisão | Jogos e gráficos |
| `byte`, `short` | Inteiros pequenos | Arquivos e casos especiais |

Na dúvida entre os inteiros, use `int`. Cada tipo sabe dizer os próprios limites:

```csharp limites.cs
Console.WriteLine($"int vai até  {int.MaxValue:N0}");
Console.WriteLine($"long vai até {long.MaxValue:N0}");
```

```bash
dotnet run limites.cs
```

```text saída
int vai até  2.147.483.647
long vai até 9.223.372.036.854.775.807
```

## A letra no fim

O compilador precisa saber que tipo de número você escreveu. Ele olha o final:

```csharp letras.cs
int pecas = 12;
long etiqueta = 7_891_000_123_456;
double quilos = 7.3;
decimal preco = 9.50m;
float escala = 1.5f;

Console.WriteLine($"{pecas} {etiqueta} {quilos} {preco} {escala}");
```

```bash
dotnet run letras.cs
```

```text saída
12 7891000123456 7,3 9,50 1,5
```

- Com ponto e sem letra, é `double`.
- Com `m` é `decimal`. Lembre de *money*, dinheiro em inglês.
- Com `f` é `float`.
- O `_` no meio é só para enxergar melhor. Ele não muda o valor.

No código se escreve **ponto**, sempre. Na tela saiu **vírgula** porque o programa usa o idioma do computador, e este está em português.

## Por que não dinheiro em double

Veja a mesma conta nos dois tipos:

```csharp centavos.cs
Console.WriteLine(0.1 + 0.2);
Console.WriteLine(0.1m + 0.2m);
```

```bash
dotnet run centavos.cs
```

```text saída
0,30000000000000004
0,3
```

A primeira linha não é defeito do C#. O `double` guarda os números em **base 2**, e nela 0,1 vira uma dízima que não acaba, como 1/3 na base 10. Ele corta em algum ponto, e sobra um farelo.

Um farelo não incomoda. Mil farelos, sim:

```csharp soma.cs
double balanca = 0;
decimal caixa = 0;

for (int i = 0; i < 1000; i++)
{
    balanca += 0.1;
    caixa += 0.1m;
}

Console.WriteLine($"double:  {balanca}");
Console.WriteLine($"decimal: {caixa}");
```

```bash
dotnet run soma.cs
```

```text saída
double:  99,9999999999986
decimal: 100,0
```

O `for` ali repete mil vezes o que está nas chaves, e `+=` quer dizer "some e guarde". Somar dez centavos mil vezes deveria dar cem. O `double` perdeu um pedacinho. Em um sistema de cobrança, isso vira ligação de cliente.

## Arredondar dinheiro

Dividir dá casas demais. `Math.Round` corta para quantas você pedir:

```csharp metade.cs
decimal total = 25.25m;

Console.WriteLine(total / 2);
Console.WriteLine(Math.Round(total / 2, 2));
Console.WriteLine(Math.Round(total / 2, 2, MidpointRounding.AwayFromZero));
```

```bash
dotnet run metade.cs
```

```text saída
12,625
12,62
12,63
```

A segunda linha surpreende: 12,625 virou 12,62, e não 12,63. O .NET usa por padrão o **arredondamento bancário**: quando está exatamente no meio, ele vai para o número **par** mais próximo. Assim os erros para cima e para baixo se equilibram em muitas contas. Se a regra do seu negócio é "meio sempre sobe", peça `AwayFromZero`, como na terceira linha.

```ramos
Que número eu tenho?
Conto unidades -> int
Conto unidades e passa de 2 bilhões -> long
É dinheiro -> decimal
É medida física ou ciência -> double
```

> [!nao] decimal é mais lento
>
> É mesmo, porque o processador não tem ordem pronta para ele. Em uma API que soma pedidos, ninguém percebe a diferença. Troque por `double` só em cálculo científico pesado, nunca em dinheiro.

> [!atencao] Misturar não compila
>
> `decimal preco = 9.50;` dá erro, porque faltou o `m`, e `preco * 1.1` também, porque um lado é `decimal` e o outro é `double`. É de propósito: o C# não quer que a imprecisão entre escondida na sua conta. Escreva `1.1m`.
