> [!definicao]
>
> Um **método** é um pedaço de código com **nome**. Você escreve uma vez e **chama** pelo nome sempre que precisar. Ele pode receber dados, os **parâmetros**, e pode devolver um resultado, com `return`.

> [!analogia] A receita da goma
>
> Na parede dos fundos há uma folha: "**GOMA** — traga: litros de água. Ponha 20 g de amido por litro, mexa, ferva. Entregue: um balde de goma". Quando Rute grita "goma para 3 litros!", ninguém pergunta como se faz. A folha é o método. "3 litros" é o que ela entrega. O balde é o que ela recebe de volta. Se a receita melhorar, troca-se **uma** folha.

```animacao
receita-da-goma-na-parede-cs
```

## Escrever e chamar

```csharp goma.cs
int amido = CalcularAmido(3);
Console.WriteLine($"{amido} g de amido");

Console.WriteLine($"{CalcularAmido(10)} g de amido");

int CalcularAmido(int litros)
{
    int gramas = litros * 20;
    return gramas;
}
```

```bash
dotnet run goma.cs
```

```text saída
60 g de amido
200 g de amido
```

Anatomia da primeira linha do método:

| Pedaço | O que é |
| --- | --- |
| `int` | O tipo do que ele **devolve** |
| `CalcularAmido` | O nome, com verbo e maiúscula |
| `(int litros)` | O que ele **recebe** |
| `{ }` | O que ele faz |

Escrever o método não roda nada. Ele só trabalha quando é **chamado**, com o nome e os parênteses. No arquivo de instruções soltas, ele pode ficar embaixo, e o código de cima o enxerga.

## O que acontece em uma chamada

**CalcularAmido(3)**

```fluxo
A linha de cima para | E espera a resposta
litros vale 3 | O valor entrou pela porta
O corpo roda | gramas vale 60
return gramas | O 60 sai pela porta
A linha continua | amido recebe 60
```

`litros` e `gramas` só existem lá dentro. Terminou a chamada, somem. Cada chamada tem as suas.

## Sem devolver nada: void

Alguns métodos **fazem** em vez de responder. O tipo deles é `void`, "vazio":

```csharp cabecalho.cs
ImprimirTitulo("PEDIDOS");
Console.WriteLine("4 camisas");
ImprimirTitulo("ENTREGAS");

void ImprimirTitulo(string texto)
{
    Console.WriteLine($"=== {texto} ===");
}
```

```bash
dotnet run cabecalho.cs
```

```text saída
=== PEDIDOS ===
4 camisas
=== ENTREGAS ===
```

Como não devolve nada, não dá para guardar o resultado: `var x = ImprimirTitulo("A");` é erro.

## Vários parâmetros

Separados por vírgula, e entregues **na mesma ordem**:

```csharp total.cs
Console.WriteLine(CalcularTotal(4, 9.50m));

decimal CalcularTotal(int pecas, decimal preco)
{
    return pecas * preco;
}
```

```bash
dotnet run total.cs
```

```text saída
38,00
```

Duas palavras que se confundem: **parâmetro** é o nome na receita (`pecas`). **Argumento** é o valor entregue na chamada (`4`).

## A forma curta

Se o corpo é uma expressão só, troque as chaves e o `return` por uma seta:

```csharp seta.cs
Console.WriteLine(CalcularTotal(4, 9.50m));

decimal CalcularTotal(int pecas, decimal preco) => pecas * preco;
```

```bash
dotnet run seta.cs
```

```text saída
38,00
```

É a mesma coisa. Lê-se "`CalcularTotal` **é** `pecas` vezes `preco`".

## Por que separar em métodos

Compare dois jeitos de ler o mesmo programa. Solto, são quarenta linhas misturadas. Em métodos, as linhas principais viram um **índice**:

```csharp
var pedido = LerPedido();
var total = CalcularTotal(pedido.Pecas, pedido.Preco);
ImprimirRecibo(total);
```

Três vantagens:

- **Não repetir.** A regra do preço mora em um lugar só.
- **Ler melhor.** O nome conta o que acontece, e só se abre o método quando o detalhe interessa.
- **Testar.** Dá para conferir uma parte sem rodar o resto.

```ramos
Está na hora de criar um método?
Copiei e colei um trecho -> Sim
Precisei de um comentário para dizer o que o trecho faz -> Sim, e o comentário vira o nome
O método já tem nome com "E", como LerEGravar -> Divida em dois
São duas linhas óbvias usadas uma vez -> Deixe onde está
```

> [!nao] Método ou função?
>
> Em C#, tudo mora dentro de uma classe, e o nome certo é **método**. Em outras linguagens o mesmo conceito se chama função. Pode usar os dois na conversa.

> [!atencao] Nem todo caminho devolve
>
> Se um método promete `int`, **todos** os caminhos precisam de `return`. Com um `if` sem `else`, o compilador reclama com CS0161: *not all code paths return a value*. Ele achou um caminho em que o balde nunca é entregue.
