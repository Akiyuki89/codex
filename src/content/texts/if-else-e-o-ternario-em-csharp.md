> [!definicao]
>
> **if** quer dizer "se". Ele faz uma pergunta de sim ou não e só executa o bloco entre chaves quando a resposta é sim. **else** quer dizer "senão" e guarda o outro caminho.

> [!analogia] A bifurcação da esteira
>
> A roupa suja desce por uma esteira e chega a uma **bifurcação**. Uma pessoa olha cada peça: "é branca?". Se for, empurra para a esquerda, para a água quente. Senão, empurra para a direita. Uma peça nunca vai para os **dois** lados, e nunca fica parada no meio. O `if` com `else` é essa bifurcação.

```animacao
bifurcacao-da-esteira-cs
```

## Se e senão

```csharp esteira.cs
bool branca = true;

if (branca)
{
    Console.WriteLine("Água quente");
}
else
{
    Console.WriteLine("Água fria");
}

Console.WriteLine("Fim da esteira");
```

```bash
dotnet run esteira.cs
```

```text saída
Água quente
Fim da esteira
```

A última linha está **fora** das chaves. Ela roda nos dois casos. Troque `true` por `false` e veja mudar só a primeira.

O `else` é opcional. Sem ele, quando a resposta é não, o programa apenas segue adiante.

## Mais de dois caminhos

```csharp faixas.cs
int pecas = 12;
decimal desconto;

if (pecas >= 30)
{
    desconto = 0.15m;
}
else if (pecas >= 10)
{
    desconto = 0.05m;
}
else
{
    desconto = 0m;
}

Console.WriteLine($"Desconto: {desconto:P0}");
```

```bash
dotnet run faixas.cs
```

```text saída
Desconto: 5%
```

O programa testa **de cima para baixo** e para no primeiro que servir. Com 40 peças, as duas primeiras condições seriam verdadeiras, mas só a de cima conta.

Veja o que acontece se a ordem for trocada:

```csharp trocada.cs
int pecas = 40;

if (pecas >= 10)
    Console.WriteLine("5%");
else if (pecas >= 30)
    Console.WriteLine("15%");
```

```bash
dotnet run trocada.cs
```

```text saída
5%
```

Quem trouxe 40 peças recebeu o desconto menor. A condição mais **exigente** vem primeiro.

Repare em uma proteção: `desconto` foi criada sem valor, e o compilador conferiu que **todos** os caminhos a preenchem. Apague o último `else`, e ele recusa o programa.

## O ternário

Quando é só escolher entre **dois valores**, há uma forma curta:

```csharp ternario.cs
int pecas = 1;

string palavra = pecas == 1 ? "peça" : "peças";

Console.WriteLine($"{pecas} {palavra}");
```

```bash
dotnet run ternario.cs
```

```text saída
1 peça
```

Lê-se: "`pecas` é igual a 1? Se sim, `peça`; senão, `peças`". A interrogação vem depois da pergunta, e os dois-pontos separam as respostas.

| | `if` e `else` | Ternário |
| --- | --- | --- |
| Serve para | Fazer coisas | Escolher **um valor** |
| Quantas linhas cabem | Quantas quiser | Uma expressão de cada lado |
| Dá para pôr dentro de outro | Dá | Dá, e vira um nó |

## Sair cedo em vez de afundar

Conferências uma dentro da outra empurram o código para a direita até ninguém entender:

```csharp funda.cs
string? cliente = "Célia";
int pecas = 3;

if (cliente is not null)
{
    if (pecas > 0)
    {
        Console.WriteLine("Pedido aceito");
    }
}
```

A mesma regra, resolvendo os problemas **primeiro**:

```csharp rasa.cs
string? cliente = "Célia";
int pecas = 0;

if (cliente is null)
{
    Console.WriteLine("Falta o nome");
    return;
}

if (pecas <= 0)
{
    Console.WriteLine("Falta dizer quantas peças");
    return;
}

Console.WriteLine("Pedido aceito");
```

```bash
dotnet run rasa.cs
```

```text saída
Falta dizer quantas peças
```

O `return` encerra ali mesmo. O caminho feliz fica no fim, sem recuo. Esse estilo se chama **cláusula de guarda**.

> [!nao] Muitos else if sobre o mesmo valor?
>
> Quando todas as perguntas são sobre a mesma variável, a [expressão switch](/conceitos/switch-e-a-expressao-switch-em-csharp) costuma ficar mais curta e mais clara.

> [!atencao] As chaves que faltaram
>
> Sem chaves, o `if` vale só para **uma** linha. Quem acrescenta uma segunda, com o mesmo recuo, acha que ela está protegida, e ela roda sempre. O C# ignora recuo. Ponha as chaves.
