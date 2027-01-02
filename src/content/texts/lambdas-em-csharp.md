> [!definicao]
>
> Uma **lambda** é uma função **sem nome**, escrita no lugar onde será usada. `p => p.Length > 5` lê-se: "dado um `p`, responda se o tamanho dele passa de 5". A seta `=>` separa o que entra do que sai.

> [!analogia] O recado falado na hora
>
> Para uma tarefa que se repete, Rute escreve uma folha com título e prega na parede. Para uma que acontece **uma vez**, ela não escreve folha: vira para o Beto e **fala**: "essas aí, separe as que têm botão". Ninguém dá nome a esse recado, e ninguém vai procurá-lo amanhã. A lambda é o recado falado. O método com nome é a folha na parede.

```animacao
recado-falado-na-hora-cs
```

## Da folha ao recado

As três fazem a mesma coisa:

```csharp recado.cs
string[] cesto = ["camisa", "meia", "lençol"];

Console.WriteLine(cesto.Count(Comprida));
Console.WriteLine(cesto.Count((string p) => { return p.Length > 5; }));
Console.WriteLine(cesto.Count(p => p.Length > 5));

static bool Comprida(string p) => p.Length > 5;
```

```bash
dotnet run recado.cs
```

```text saída
2
2
2
```

Da segunda para a terceira, saiu tudo que o compilador consegue descobrir:

- o tipo de `p`, porque a lista é de textos;
- os parênteses, porque há um parâmetro só;
- as chaves e o `return`, porque é uma expressão só.

## As formas

| Escrita | Quando |
| --- | --- |
| `() => 42` | Nenhum parâmetro |
| `x => x * 2` | Um parâmetro |
| `(a, b) => a + b` | Dois ou mais |
| `(int a, int b) => a + b` | O compilador não descobre os tipos |
| `_ => "sempre igual"` | Recebe, e não usa |
| `x => { ...; return y; }` | Várias linhas |

```csharp formas.cs
Func<int, int, int> somar = (a, b) => a + b;
Action<string> dizer = texto => Console.WriteLine($"> {texto}");

Func<int, string> classificar = pecas =>
{
    if (pecas == 0) return "vazio";
    return pecas > 20 ? "cheio" : "normal";
};

dizer(somar(3, 4).ToString());
dizer(classificar(30));

var dobro = (int x) => x * 2;
dizer(dobro(21).ToString());
```

```bash
dotnet run formas.cs
```

```text saída
> 7
> cheio
> 42
```

No último caso o `var` funciona, porque o tipo do parâmetro foi escrito. Sem ele, `var dobro = x => x * 2` não compila: o compilador não sabe o que é `x`.

## Onde você vai usar todo dia

```csharp dia.cs
List<Pedido> pedidos = [new("Célia", 4), new("Beto", 12), new("Ana", 7)];

pedidos.Sort((a, b) => b.Pecas.CompareTo(a.Pecas));
Console.WriteLine(string.Join(", ", pedidos.Select(p => p.Cliente)));

Pedido? grande = pedidos.Find(p => p.Pecas > 10);
Console.WriteLine(grande?.Cliente);

pedidos.RemoveAll(p => p.Pecas < 5);
Console.WriteLine(pedidos.Count);

record Pedido(string Cliente, int Pecas);
```

```bash
dotnet run dia.cs
```

```text saída
Beto, Ana, Célia
Beto
2
```

`Sort` com duas entradas pergunta "quem vem antes?". Trocar `a` e `b` de lugar na comparação inverte a ordem.

Escolha um nome que lembre o item: `p` para pedido, `c` para cliente. Em lambdas de uma linha, uma letra está ótimo.

## Valor padrão e static

```csharp extras.cs
var cobrar = (int pecas, decimal preco = 9.50m) => pecas * preco;
Console.WriteLine(cobrar(2));
Console.WriteLine(cobrar(2, 12m));

Func<int, int> triplo = static x => x * 3;
Console.WriteLine(triplo(5));
```

```bash
dotnet run extras.cs
```

```text saída
19,00
24
15
```

- Desde o C# 12, uma lambda aceita parâmetro com valor padrão.
- `static` na frente é uma promessa: "não uso nenhuma variável de fora". O compilador confere. Usar as de fora é o assunto de [closures](/conceitos/closures-e-captura-de-variaveis-em-csharp).

## A seta em outros lugares

O mesmo sinal aparece em três papéis, e confunde no começo:

| Onde | Exemplo | O que é |
| --- | --- | --- |
| Lambda | `p => p.Pecas` | Função sem nome |
| Corpo curto | `public decimal Total => Pecas * 9.5m;` | Método ou propriedade em uma linha |
| `switch` | `"lã" => 20` | Caso e resultado |

```ramos
Lambda ou método com nome?
Uma expressão curta, usada aqui e pronto -> Lambda
Usada em dois lugares -> Método
Precisa de comentário para entender -> Método. O nome é o comentário
Chama a si mesma -> Método, ou método local
```

> [!nao] O nome aparece nos erros
>
> No relatório de um erro, um método aparece pelo nome, e uma lambda, como `<Main>b__0_1`. É outro motivo para dar nome às que são compridas.

> [!atencao] Lambda que faz e pergunta ao mesmo tempo
>
> `lista.Where(p => { total += p.Preco; return p.Pago; })` filtra **e** altera uma variável de fora. Quando alguém percorrer a consulta duas vezes, o total dobra. Uma lambda de filtro deve só responder. Quem soma é o [Sum](/conceitos/somar-e-resumir-sum-count-e-aggregate-em-csharp).
