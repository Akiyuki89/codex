> [!definicao]
>
> Os operadores de **comparação** fazem uma pergunta e respondem `true` ou `false`. Os **lógicos** juntam perguntas: **e** (`&&`), **ou** (`||`), **não** (`!`). **Curto-circuito** é parar de perguntar quando a resposta já está decidida.

> [!analogia] O porteiro da festa
>
> Na porta da festa da lavanderia há um porteiro com duas exigências: **ter convite** *e* **estar de sapato limpo**. Chega alguém sem convite. O porteiro não olha o sapato: já sabe que a resposta é não. Economizou trabalho, e ainda evitou olhar o sapato de quem talvez nem tenha vindo calçado.

```animacao
porteiro-que-nao-olha-o-sapato-cs
```

## Comparar

```csharp compara.cs
int pecas = 12;

Console.WriteLine(pecas == 12);
Console.WriteLine(pecas != 12);
Console.WriteLine(pecas > 12);
Console.WriteLine(pecas >= 12);
```

```bash
dotnet run compara.cs
```

```text saída
True
False
False
True
```

| Sinal | Pergunta |
| --- | --- |
| `==` | É igual? |
| `!=` | É diferente? |
| `<` e `>` | É menor? É maior? |
| `<=` e `>=` | É menor ou igual? Maior ou igual? |

Um `=` **guarda**. Dois `==` **perguntam**. Se você trocar, o compilador quase sempre pega:

```csharp troca.cs
int pecas = 12;
if (pecas = 10) Console.WriteLine("dez");
```

```bash
dotnet run troca.cs
```

```text saída
troca.cs(2,5): error CS0029: Cannot implicitly convert type 'int' to 'bool'
```

Ele queria um `bool` e recebeu o número 10.

## Textos

Com `string`, o `==` compara letra por letra, e maiúscula conta:

```csharp nomes.cs
string digitado = "rute";

Console.WriteLine(digitado == "Rute");
Console.WriteLine(digitado.Equals("Rute", StringComparison.OrdinalIgnoreCase));
```

```bash
dotnet run nomes.cs
```

```text saída
False
True
```

`OrdinalIgnoreCase` quer dizer "compare sem ligar para maiúsculas".

## Juntar perguntas

| A | B | `A && B` | `A \|\| B` |
| --- | --- | --- | --- |
| sim | sim | sim | sim |
| sim | não | **não** | sim |
| não | sim | **não** | sim |
| não | não | não | **não** |

Na prática:

```csharp desconto.cs
int pecas = 12;
bool clienteAntigo = false;
bool lojaFechada = false;

Console.WriteLine(pecas > 10 && clienteAntigo);
Console.WriteLine(pecas > 10 || clienteAntigo);
Console.WriteLine(!lojaFechada);
Console.WriteLine(pecas >= 10 && pecas <= 20);
```

```bash
dotnet run desconto.cs
```

```text saída
False
True
True
True
```

A última linha pergunta se o número está **entre** 10 e 20. Em português dizemos "entre 10 e 20 peças". Em C#, são duas perguntas. Escrever `10 <= pecas <= 20` não compila.

## O curto-circuito na prática

Vamos pôr uma pergunta que **avisa** quando é feita:

```csharp porteiro.cs
bool OlharSapato()
{
    Console.WriteLine("  (olhei o sapato)");
    return true;
}

Console.WriteLine("Sem convite:");
Console.WriteLine(false && OlharSapato());

Console.WriteLine("Com convite:");
Console.WriteLine(true && OlharSapato());
```

```bash
dotnet run porteiro.cs
```

```text saída
Sem convite:
False
Com convite:
  (olhei o sapato)
True
```

No primeiro caso, a frase do sapato nem aparece. Com `||` acontece o espelho: se a primeira é verdadeira, a resposta já é sim, e a segunda não é feita.

## Para que isso serve

Além de poupar trabalho, o curto-circuito **protege**. A primeira pergunta guarda a porta da segunda:

```csharp protege.cs
string? observacao = null;

if (observacao is not null && observacao.Length > 20)
{
    Console.WriteLine("Observação comprida.");
}

Console.WriteLine("Seguiu sem cair.");
```

```bash
dotnet run protege.cs
```

```text saída
Seguiu sem cair.
```

Sem a primeira parte, `observacao.Length` derrubaria o programa. Como ela deu falso, a segunda não foi tocada. A **ordem** importa: a proteção vem sempre antes.

## E antes do ou

Sem parênteses, `&&` é resolvido antes de `||`. Esta regra de frete quer dizer "cliente antigo com mais de 10 peças, ou pedido pago":

```csharp frete.cs
bool antigo = false;
bool pago = true;
int pecas = 3;

Console.WriteLine(antigo && pecas > 10 || pago);
Console.WriteLine(antigo && (pecas > 10 || pago));
```

```bash
dotnet run frete.cs
```

```text saída
True
False
```

Os mesmos pedaços com parênteses em outro lugar mudam a resposta. Com mais de dois pedaços, escreva os parênteses sempre.

> [!nao] E os sinais de um traço só?
>
> Existem também `&` e `|` sozinhos. Com `bool`, eles fazem as duas perguntas **sempre**, sem curto-circuito. Quase nunca é o que se quer. Eles são mais usados com [bits](/conceitos/operadores-de-bits-em-csharp).

> [!atencao] Não compare bool com true
>
> `if (lojaAberta == true)` funciona e sobra. `if (lojaAberta)` já é a pergunta. Para o contrário, `if (!lojaAberta)`.
