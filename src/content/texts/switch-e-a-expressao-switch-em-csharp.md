> [!definicao]
>
> O **switch** pega um valor e procura, em uma lista de **casos**, qual combina. Há duas formas: a **instrução** `switch`, antiga, que executa comandos; e a **expressão** `switch`, mais nova, que **devolve um valor**.

> [!analogia] O botão giratório
>
> Na frente da lavadora há um **botão giratório**: algodão, sintético, lã, jeans. Você gira, ele para em **uma** posição, e a máquina já sabe a temperatura. Ninguém faz um interrogatório: "é algodão? não? é sintético? não?". O botão vai direto. E há uma posição "outros", para o que não está escrito.

```animacao
botao-giratorio-da-lavadora-cs
```

## A expressão switch

```csharp botao.cs
string tecido = "lã";

int graus = tecido switch
{
    "algodão" => 60,
    "sintético" => 40,
    "lã" => 20,
    _ => 30
};

Console.WriteLine($"{tecido}: {graus} graus");
```

```bash
dotnet run botao.cs
```

```text saída
lã: 20 graus
```

Leia assim: "`graus` recebe, conforme o `tecido`: se for algodão, 60; se for sintético, 40…". As peças:

- o valor vem **antes** da palavra `switch`;
- cada linha é `caso => resultado`, separada por vírgula;
- `_` é "qualquer outra coisa", a posição *outros* do botão;
- no fim das chaves vai `;`, porque tudo aquilo é uma atribuição.

## Casos mais espertos

Um caso pode ser uma faixa, ou vários valores juntos:

```csharp faixas.cs
int pecas = 12;
string dia = "sábado";

decimal desconto = pecas switch
{
    >= 30 => 0.15m,
    >= 10 => 0.05m,
    _ => 0m
};

string horario = dia switch
{
    "sábado" or "domingo" => "das 9h às 13h",
    _ => "das 8h às 18h"
};

Console.WriteLine($"{desconto:P0}, {horario}");
```

```bash
dotnet run faixas.cs
```

```text saída
5%, das 9h às 13h
```

Vale a mesma regra do `if`: de cima para baixo, e o primeiro que servir ganha. Aqui o compilador ajuda. Se você puser um caso que nunca seria alcançado, ele recusa:

```csharp inalcancavel.cs
int pecas = 40;

string faixa = pecas switch
{
    >= 10 => "médio",
    >= 30 => "grande",
    _ => "pequeno"
};
```

```bash
dotnet run inalcancavel.cs
```

```text saída
inalcancavel.cs(6,5): error CS8510: The pattern is unreachable. It has already been handled by a previous arm of the switch expression or it is impossible to match.
```

*Already been handled*: um caso de cima já cobre este. Com `if`, o mesmo engano passaria calado.

## Esqueci um caso

```csharp falta.cs
string tecido = "seda";

int graus = tecido switch
{
    "algodão" => 60,
    "lã" => 20
};
```

```bash
dotnet run falta.cs
```

```text saída
falta.cs(3,20): warning CS8509: The switch expression does not handle all possible values of its input type (it is not exhaustive). For example, the pattern '""' is not covered.
Unhandled exception. System.Runtime.CompilerServices.SwitchExpressionException: Non-exhaustive switch expression failed to match its input.
```

O compilador avisou que a lista não cobre tudo, e em uso o programa caiu. O `_` evita os dois. Mas pense no que pôr ali: às vezes o certo é mesmo parar, com uma mensagem clara.

## A instrução switch

A forma clássica serve quando cada caso precisa **fazer** coisas, e não devolver um valor:

```csharp classico.cs
string acao = "secar";

switch (acao)
{
    case "lavar":
        Console.WriteLine("Abrindo a água");
        break;
    case "secar":
    case "centrifugar":
        Console.WriteLine("Girando o tambor");
        break;
    default:
        Console.WriteLine("Não conheço essa ação");
        break;
}
```

```bash
dotnet run classico.cs
```

```text saída
Girando o tambor
```

- `case` é cada opção, e `default` é o "outros".
- `break` encerra o caso. Em C# ele é **obrigatório**: esquecer dá erro de compilação.
- Dois `case` seguidos, sem nada no meio, dividem o mesmo bloco.

| | Instrução | Expressão |
| --- | --- | --- |
| Resultado | Executa comandos | Devolve um valor |
| Escrita | `case x:` e `break;` | `x =>` |
| Outros | `default:` | `_` |
| Faltou um caso | Não faz nada | Derruba o programa |

```ramos
Qual eu uso?
Cada caso dá um valor -> Expressão switch
Cada caso faz várias coisas -> Instrução switch, ou um método para cada caso
São só dois caminhos -> if e else
```

> [!nao] Muito além de valores
>
> Os casos podem olhar dentro de objetos, combinar condições com `when` e reconhecer tipos. Isso é [pattern matching](/conceitos/pattern-matching-is-e-switch-em-csharp), um dos recursos mais usados do C# moderno.

> [!atencao] O texto precisa bater letra por letra
>
> `"Lã"` com maiúscula não combina com o caso `"lã"` e cai no `_` sem avisar. Padronize antes: `tecido.Trim().ToLowerInvariant() switch`. Ou use um [enum](/conceitos/enum-e-flags-em-csharp), em que o compilador confere a escrita.
