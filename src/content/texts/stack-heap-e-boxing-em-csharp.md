> [!definicao]
>
> A memória de um programa .NET tem duas áreas principais. A **stack** (pilha) é rápida e organizada: guarda as variáveis do método que está rodando. O **heap** é o espaço grande e comum, onde moram os objetos. **Boxing** é pôr um valor, como um `int`, dentro de um objeto no heap.

> [!analogia] A moeda embrulhada para presente
>
> Você paga o café com uma moeda que estava no **bolso**. Tirou, entregou, pronto. Agora imagine uma loja que só aceita **pacotes**. Para usar a mesma moeda, você pega uma caixa, põe a moeda, embrulha e entrega. Do outro lado, alguém desembrulha para ver quanto é. A moeda vale o mesmo. Uma vez, tanto faz. Mil moedas, mil caixas, e um monte de papel para alguém **varrer** depois.

```animacao
moeda-embrulhada-cs
```

## As duas áreas

| | Stack (pilha) | Heap |
| --- | --- | --- |
| O que fica lá | Variáveis locais, e os valores dentro delas | Objetos de classes, textos, arrays |
| Quem libera | O fim do método, na hora | O [coletor de lixo](/conceitos/o-coletor-de-lixo-do-dotnet), quando quiser |
| Tamanho | Pequena, uma por thread | Grande, uma para o programa |
| Custo | Quase nenhum | Criar é barato; recolher custa |

```csharp
void Atender()
{
    int pecas = 4;                    // o 4 está na pilha
    decimal preco = 9.50m;            // também
    Pedido p = new(4);                // a referência está na pilha; o Pedido, no heap
    int[] pesos = [300, 900];         // idem: o array está no heap
}                                     // a pilha é limpa aqui
```

Uma regra de bolso ajuda: o valor mora **onde a variável mora**. Um `int` que é campo de uma classe fica dentro do objeto, no heap. Por isso "struct fica na stack" é meia verdade.

Quem decide se algo é valor ou referência você já conhece de [tipos por valor e por referência](/conceitos/tipos-por-valor-e-por-referencia-em-csharp).

## Medir o que vai para o heap

O .NET conta os bytes que cada thread criou:

```csharp medir.cs
Console.WriteLine($"um int: {Medir(() => { int n = 5; n++; })} bytes");
Console.WriteLine($"um objeto com um int: {Medir(() => GC.KeepAlive(new Caixa(5)))} bytes");
Console.WriteLine($"um array de 100 int: {Medir(() => GC.KeepAlive(new int[100]))} bytes");

static long Medir(Action acao)
{
    acao();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    acao();
    return GC.GetAllocatedBytesForCurrentThread() - antes;
}

class Caixa(int numero) { public int Numero => numero; }
```

```bash
dotnet run -c Release medir.cs
```

```text saída
um int: 0 bytes
um objeto com um int: 24 bytes
um array de 100 int: 424 bytes
```

O `int` ocupa 4 bytes. Dentro de um objeto, foram 24: todo objeto carrega um cabeçalho de 16 bytes, e o tamanho é arredondado para múltiplos de 8.

## Boxing: o embrulho

`object` aceita qualquer coisa. Para caber ali, um valor precisa virar objeto:

```csharp embrulho.cs
int moeda = 5;
object pacote = moeda;      // boxing: nasce um objeto com uma cópia
moeda = 9;

Console.WriteLine(pacote);  // a cópia não mudou

int devolta = (int)pacote;  // unboxing: abre e copia de volta
Console.WriteLine(devolta);

try { long errado = (long)pacote; }
catch (InvalidCastException) { Console.WriteLine("dentro há um int, e não um long"); }
```

```bash
dotnet run embrulho.cs
```

```text saída
5
5
dentro há um int, e não um long
```

O compilador faz o embrulho **sem avisar**. E, para abrir, é preciso dizer exatamente o tipo que está dentro.

## O preço em quantidade

```csharp pacotes.cs
Console.WriteLine($"List<object>: {Medir(() => Encher(new List<object>(1000)))} bytes");
Console.WriteLine($"List<int>:    {Medir(() => EncherInt(new List<int>(1000)))} bytes");

static void Encher(List<object> l) { for (int i = 0; i < 1000; i++) l.Add(i); }
static void EncherInt(List<int> l) { for (int i = 0; i < 1000; i++) l.Add(i); }

static long Medir(Action acao)
{
    acao();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    acao();
    return GC.GetAllocatedBytesForCurrentThread() - antes;
}
```

```bash
dotnet run -c Release pacotes.cs
```

```text saída
List<object>: 32056 bytes
List<int>:    4056 bytes
```

Oito vezes mais memória para os mesmos mil números. Na primeira, são mil objetos espalhados, e o processador precisa visitar cada um. Na segunda, os números estão lado a lado. Foi para acabar com isso que nasceram os [genéricos](/conceitos/genericos-em-csharp).

## Onde o embrulho se esconde

| Código | Embrulha? |
| --- | --- |
| `object o = 5;` | Sim |
| `IComparable c = 5;` (struct em variável de interface) | Sim |
| `string.Format("{0}", 5)` | Sim |
| `$"{5}"` | Não, desde o C# 10 |
| `ArrayList`, `Hashtable` (coleções antigas) | Sim |
| `List<int>`, `Dictionary<int, decimal>` | Não |
| `struct` sem `Equals` próprio, em um `Dictionary` | Sim, ao comparar |

O último é o mais traiçoeiro. Um [record struct](/conceitos/record-e-record-struct-em-csharp) já vem com a comparação certa e não embrulha.

## A pilha acaba

A pilha é pequena. Um método que chama a si mesmo sem parar a enche, e o programa cai com `Stack overflow`. Esse erro **não** pode ser pego com `try`. Você o encontra quase sempre em uma [recursão](/conceitos/metodos-locais-e-recursao-em-csharp) sem condição de parada, ou em uma propriedade que devolve a si mesma.

```ramos
Devo me preocupar com isso?
Código comum de API -> Não. Escreva claro
Um laço com milhões de voltas -> Evite object e interfaces sobre struct
Uso ArrayList ou Hashtable -> Troque pelos genéricos
Um medidor apontou muitas alocações -> Sim, e comece por ali
```

> [!nao] O JIT às vezes tira do heap
>
> Em versões recentes, quando o JIT consegue provar que um objeto pequeno não sai do método, ele pode criá-lo na pilha. É a análise de escape, que cresceu no .NET 10. É um bônus, e não algo com que contar.

> [!atencao] Trocar classes por struct para "evitar o heap"
>
> Um `struct` grande é **copiado** inteiro a cada chamada de método. Trocar tudo por struct costuma deixar o programa mais lento e cheio de surpresas com cópias. Siga as condições de [quando usar struct](/conceitos/struct-e-quando-usar-em-csharp) e meça.
