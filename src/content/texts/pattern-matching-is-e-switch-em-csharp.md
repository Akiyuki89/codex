> [!definicao]
>
> **Pattern matching** (casamento de padrões) é perguntar se um valor **tem certa forma**: é deste tipo? é nulo? está nesta faixa? Quando a resposta é sim, você já recebe os dados separados em variáveis.

> [!analogia] O separador de moedas
>
> No caixa há um aparelho de plástico com **fendas de tamanhos diferentes**. Joga-se um punhado de moedas em cima, e cada uma cai no tubo que combina com ela. Ninguém lê o número na moeda: a **forma** decide. E, ao cair, ela já está no lugar certo, pronta para contar. O `switch` com padrões é esse aparelho, e cada caso é uma fenda.

```animacao
separador-de-moedas-cs
```

## is: conferir e receber

```csharp confere.cs
object chegou = "camisa";

if (chegou is string texto)
{
    Console.WriteLine($"um texto com {texto.Length} letras");
}

object outra = 42;
Console.WriteLine(outra is string);
Console.WriteLine(outra is int n && n > 40);
```

```bash
dotnet run confere.cs
```

```text saída
um texto com 6 letras
False
True
```

`chegou is string texto` faz duas coisas: confere se é texto **e** cria a variável `texto`, já com o tipo certo. Ela só vale onde a resposta foi sim.

Antes, eram dois passos, conferir e converter, e quem esquecia o primeiro derrubava o programa.

## Perguntar por vazio

```csharp vazio.cs
string? recado = null;

if (recado is null) Console.WriteLine("sem recado");
if (recado is not null) Console.WriteLine(recado.Length);

int? pecas = 4;
if (pecas is int quantas) Console.WriteLine(quantas * 2);
```

```bash
dotnet run vazio.cs
```

```text saída
sem recado
8
```

O padrão `is int quantas` em um [anulável](/conceitos/null-e-tipos-anulaveis-em-csharp) quer dizer "tem valor?". Se tem, `quantas` é um `int` comum.

## switch por tipo

```csharp avisos.cs
Aviso[] fila =
[
    new PorEmail("Célia", "celia@exemplo.com"),
    new PorTelefone("Beto", "5555-0102"),
    new PorTelefone("Ana", "")
];

foreach (Aviso a in fila) Console.WriteLine(Descrever(a));

static string Descrever(Aviso aviso) => aviso switch
{
    PorEmail e => $"e-mail para {e.Endereco}",
    PorTelefone t when t.Numero == "" => $"{t.Cliente} não deixou telefone",
    PorTelefone t => $"ligar para {t.Numero}",
    _ => "não sei avisar"
};

abstract record Aviso(string Cliente);
record PorEmail(string Cliente, string Endereco) : Aviso(Cliente);
record PorTelefone(string Cliente, string Numero) : Aviso(Cliente);
```

```bash
dotnet run avisos.cs
```

```text saída
e-mail para celia@exemplo.com
ligar para 5555-0102
Ana não deixou telefone
```

- Cada caso é um **tipo**, com um nome para a variável.
- **when** acrescenta uma condição. O caso só vale se ela for verdadeira.
- A ordem importa: o mais específico vem antes. O telefone vazio precisa vir antes do telefone qualquer.

O `_` no fim pega o que sobrar. Com uma [união ou hierarquia fechada](/conceitos/unioes-um-tipo-ou-outro-em-csharp), ele deixa de ser necessário.

## Os padrões que existem

| Padrão | Exemplo | Combina quando |
| --- | --- | --- |
| Tipo | `is PorEmail e` | É desse tipo, ou de um filho |
| Constante | `is "pronto"`, `is null` | É igual a este valor |
| Relação | `is > 10` | Está na faixa |
| Propriedade | `is { Pecas: 0 }` | O dado de dentro combina |
| Posição | `is ("Célia", _)` | As partes, na ordem, combinam |
| Lista | `is [1, .., 9]` | A sequência tem essa forma |
| Combinação | `and`, `or`, `not` | Junta ou nega os outros |
| Qualquer | `_` ou `var x` | Sempre |

Os de propriedade, lista e relação têm [artigo próprio](/conceitos/padroes-de-propriedade-lista-e-relacao-em-csharp).

## Dois valores de uma vez

Ponha os dois entre parênteses, e cada caso olha para a dupla:

```csharp dupla.cs
Console.WriteLine(Programa("branco", true));
Console.WriteLine(Programa("vermelho", true));
Console.WriteLine(Programa("branco", false));

static string Programa(string cor, bool encardida) => (cor, encardida) switch
{
    ("branco", true) => "quente, com molho",
    ("branco", false) => "morna",
    (_, true) => "fria, duas vezes",
    _ => "fria"
};
```

```bash
dotnet run dupla.cs
```

```text saída
quente, com molho
fria, duas vezes
morna
```

Compare com a escada de `if` que isso evita. Aqui dá para ler a tabela inteira de relance.

```ramos
Padrão ou método na classe?
As classes são minhas, e o comportamento é delas -> Método virtual, ou interface
As classes não são minhas -> Pattern matching
Quero decidir pelo formato dos dados -> Pattern matching
O mesmo switch por tipo aparece em cinco lugares -> Leve o comportamento para as classes
```

> [!nao] E o as?
>
> `chegou as string` tenta converter e devolve `null` se não der. Ainda existe, mas `is string texto` é mais seguro: junta a conferência com a variável.

> [!atencao] Variável que parece constante
>
> Em um padrão, o valor comparado tem de ser **constante**. `case limite:`, com uma variável, não compila. E `case var limite:` compila e pega **tudo**, porque cria uma variável nova. Para comparar com uma variável, use `when`: `var n when n == limite`.
