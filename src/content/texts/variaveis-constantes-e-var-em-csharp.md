> [!definicao]
>
> Uma **variável** é um nome que você dá a um valor para poder usá-lo depois. O valor pode ser trocado. Uma **constante** é igual, só que travada: recebe o valor uma vez e nunca mais muda.

> [!analogia] O gancho na parede
>
> Na lavanderia, cada gancho tem uma plaquinha: "**camisas de hoje**". Ali se pendura uma ficha com o número 4. Chegou mais roupa? Troca-se a **ficha**. O gancho e a plaquinha ficam. Já o horário de abertura está **pintado na parede**: ninguém troca de um dia para o outro. O gancho é a variável. A pintura é a constante.

```animacao
gancho-e-pintura-na-parede-cs
```

## Criar, usar, trocar

```csharp gancho.cs
int camisas = 4;
Console.WriteLine(camisas);

camisas = 6;
Console.WriteLine(camisas);

camisas = camisas + 1;
Console.WriteLine(camisas);
```

```bash
dotnet run gancho.cs
```

```text saída
4
6
7
```

Leia a primeira linha em pedaços:

| Pedaço | O que é |
| --- | --- |
| `int` | O **tipo**: aqui só cabe número inteiro |
| `camisas` | O **nome** |
| `=` | "Recebe". Não é o igual da matemática |
| `4` | O **valor** |

O tipo aparece só na criação. Depois, usa-se o nome sozinho.

A linha `camisas = camisas + 1` seria um absurdo na matemática. Aqui ela quer dizer: pegue o valor atual, some 1 e **guarde de volta**. O lado direito é calculado primeiro.

## O tipo não muda

O valor troca à vontade, desde que seja do mesmo tipo:

```csharp tipo.cs
int camisas = 4;
camisas = "quatro";
```

```bash
dotnet run tipo.cs
```

```text saída
tipo.cs(2,11): error CS0029: Cannot implicitly convert type 'string' to 'int'
```

No gancho das fichas de número, não se pendura um texto. Essa rigidez é boa: o engano aparece agora, e não com o cliente esperando.

## var: o compilador lê a ficha

Escrever o tipo às vezes é repetir o óbvio. Com `var`, o compilador olha o valor e preenche o tipo por você:

```csharp comvar.cs
var cliente = "Célia";
var camisas = 4;
var preco = 9.50m;

Console.WriteLine(cliente.GetType());
Console.WriteLine(camisas.GetType());
Console.WriteLine(preco.GetType());
```

```bash
dotnet run comvar.cs
```

```text saída
System.String
System.Int32
System.Decimal
```

`GetType()` pergunta o tipo. `System.Int32` é o nome completo de `int`.

O tipo foi decidido **na hora** e está fixo. `var` não quer dizer "aceita qualquer coisa". Por isso ele precisa de um valor logo de saída: `var total;`, sozinho, dá erro, porque não há o que olhar.

```ramos
Escrevo o tipo ou var?
O valor deixa o tipo claro, como "Célia" -> var
O valor vem de um método e não dá para adivinhar -> Escreva o tipo
Ainda não tenho o valor -> Escreva o tipo
A equipe tem um costume -> Siga o costume
```

## Constantes

```csharp horario.cs
const int HoraDeAbrir = 8;
const decimal PrecoPorPeca = 9.50m;

Console.WriteLine($"Abrimos às {HoraDeAbrir}h. Cada peça: R$ {PrecoPorPeca}");
```

```bash
dotnet run horario.cs
```

```text saída
Abrimos às 8h. Cada peça: R$ 9,50
```

Tentar trocar é erro de compilação:

```csharp travado.cs
const int HoraDeAbrir = 8;
HoraDeAbrir = 9;
```

```bash
dotnet run travado.cs
```

```text saída
travado.cs(2,1): error CS0131: The left-hand side of an assignment must be a variable, property or indexer
```

Use constante para todo número que tem significado. `total * 0.05m` faz quem lê perguntar "que 5% é esse?". `total * TaxaDoCartao` já responde.

O valor de uma `const` precisa ser conhecido **antes de rodar**. Uma data de hoje ou algo lido de um arquivo não serve. Para isso existe `readonly`, que aparece com as [classes](/conceitos/classes-e-objetos-em-csharp).

## Onde a variável vive

Uma variável nasce na linha em que é criada e morre no fim das chaves `{ }` em volta. Esse território se chama **escopo**:

```csharp escopo.cs
int pecas = 12;

if (pecas > 10)
{
    decimal desconto = 5.00m;
    Console.WriteLine($"Desconto de R$ {desconto}");
}

Console.WriteLine(desconto);
```

```bash
dotnet run escopo.cs
```

```text saída
escopo.cs(9,19): error CS0103: The name 'desconto' does not exist in the current context
```

`desconto` só existia dentro do `if`. Do lado de fora, o nome não quer dizer nada. Se você precisa dele depois, crie a variável **antes** do bloco.

> [!nao] Várias de uma vez
>
> `int lavar = 3, passar = 2;` cria duas do mesmo tipo em uma linha. Funciona, mas uma por linha é mais fácil de ler e de comentar.

> [!atencao] Variável sem valor
>
> `int total;` cria o gancho sem ficha. Se você tentar ler antes de pendurar algo, o compilador recusa com o erro CS0165, *use of unassigned local variable*. Em outras linguagens sairia um número qualquer. Aqui você é avisado.
