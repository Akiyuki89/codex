> [!definicao]
>
> **Span<T>** é uma **janela** sobre um trecho de memória: parte de um array, de um texto ou da pilha. Ele guarda onde começa e quantos itens tem. Olhar por ela não copia nada. **Memory<T>** é a versão que pode ser guardada e usada com `await`.

> [!analogia] O cartão com recorte
>
> Uma criança aprende a ler com um **cartão recortado**: uma janelinha que se apoia na página e mostra uma palavra por vez. Ninguém copiou a palavra para outra folha. A página é a mesma, e o cartão só diz **onde olhar**. Escorregar o cartão custa nada. Se alguém riscar a palavra pela janela, riscou **o livro**. E, quando o livro volta para a biblioteca, o cartão sozinho não mostra coisa nenhuma.

```animacao
cartao-com-recorte-cs
```

## Recortar sem copiar

Uma linha de relatório tem a data, a peça e o preço. `Substring` cria um texto novo para cada pedaço. `AsSpan` só aponta:

```csharp recorte.cs
using System.Globalization;

string linha = "2027-01-20;camisa;9.50";

Console.WriteLine($"Substring: {Medir(() => ComCopia(linha))} bytes");
Console.WriteLine($"Span:      {Medir(() => ComJanela(linha))} bytes");
Console.WriteLine(ComJanela(linha));

static decimal ComCopia(string linha)
{
    string preco = linha.Substring(linha.LastIndexOf(';') + 1);
    return decimal.Parse(preco, CultureInfo.InvariantCulture);
}

static decimal ComJanela(string linha)
{
    ReadOnlySpan<char> preco = linha.AsSpan(linha.LastIndexOf(';') + 1);
    return decimal.Parse(preco, CultureInfo.InvariantCulture);
}

static long Medir(Func<decimal> acao)
{
    acao();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    acao();
    return GC.GetAllocatedBytesForCurrentThread() - antes;
}
```

```bash
dotnet run -c Release recorte.cs
```

```text saída
Substring: 32 bytes
Span:      0 bytes
9,50
```

O preço é o mesmo. Em um arquivo com dez milhões de linhas, a diferença são dez milhões de objetos a menos para o [coletor](/conceitos/o-coletor-de-lixo-do-dotnet).

O `decimal.Parse` aceita um `ReadOnlySpan<char>`. Quase tudo no .NET que lê texto tem uma versão assim.

## Uma janela que também escreve

```csharp janela.cs
int[] pesos = [300, 900, 200, 1200, 5000];

Span<int> meio = pesos.AsSpan(1, 3);

Console.WriteLine(string.Join(", ", meio.ToArray()));

meio[0] = 777;
meio.Sort();

Console.WriteLine(string.Join(", ", pesos));
```

```bash
dotnet run janela.cs
```

```text saída
900, 200, 1200
300, 200, 777, 1200, 5000
```

`AsSpan(1, 3)` quer dizer "a partir da posição 1, três itens". Mudar e ordenar pela janela mexeu **no array original**, só naquele trecho. O 300 e o 5000 ficaram onde estavam.

Os [intervalos](/conceitos/indices-e-intervalos-em-csharp) também servem: `meio[1..]`. Aqui está uma diferença importante: `pesos[1..3]` em um **array** faz uma cópia, e em um **Span**, não.

## Um pedacinho da pilha

Com `stackalloc`, você pega um espaço pequeno na [pilha](/conceitos/stack-heap-e-boxing-em-csharp), que some sozinho no fim do método:

```csharp pilha.cs
Console.WriteLine(Etiqueta(812));

static string Etiqueta(int pedido)
{
    Span<char> espaco = stackalloc char[8];

    pedido.TryFormat(espaco, out int escritas, "D6");
    espaco[..escritas].Reverse();

    return new string(espaco[..escritas]);
}
```

```bash
dotnet run pilha.cs
```

```text saída
218000
```

Use só para tamanhos pequenos e **fixos**, até umas centenas de bytes. A pilha é curta, e um tamanho que vem do usuário pode derrubar o programa.

## O que o Span não pode

Uma janela para a pilha não pode sobreviver ao método. Para garantir isso, o C# proíbe guardar um `Span` em qualquer lugar que dure mais:

```csharp .erro/guardar.cs
class Relatorio
{
    private Span<char> _trecho;
}
```

```bash
dotnet build guardar.cs
```

```text saída
guardar.cs(3,13): error CS8345: Field or auto-implemented property cannot be of type 'Span<char>' unless it is an instance member of a ref struct.
```

| Não pode | Por quê |
| --- | --- |
| Ser campo de uma classe | O objeto dura mais do que o método |
| Ser guardado em uma `List` | Idem |
| Continuar vivo depois de um `await` | O método muda de lugar |
| Ser usado em uma lambda que o captura | Idem |

O termo técnico para um tipo assim é `ref struct`.

## Memory: a janela que se guarda

Quando há `await` no meio, use `Memory<T>`. Ela se guarda e se passa adiante, e vira `Span` na hora de usar:

```csharp memoria.cs
byte[] dados = new byte[10];

int lidos = await LerAsync(dados.AsMemory(2, 4));

Console.WriteLine($"{lidos} bytes: {string.Join(" ", dados)}");

static async Task<int> LerAsync(Memory<byte> destino)
{
    await Task.Delay(10);
    destino.Span.Fill(7);
    return destino.Length;
}
```

```bash
dotnet run memoria.cs
```

```text saída
4 bytes: 0 0 7 7 7 7 0 0 0 0
```

Os métodos assíncronos de arquivo e rede, como `stream.ReadAsync`, recebem `Memory<byte>`.

```ramos
Qual eu uso no parâmetro?
Só leio um texto ou uma lista, sem await -> ReadOnlySpan
Leio e altero, sem await -> Span
Há await no método -> Memory ou ReadOnlyMemory
É um método comum do sistema, sem pressa -> string ou uma interface de coleção. Mais claro
```

> [!nao] Você já usa sem ver
>
> `string`, `File`, `Regex` e o próprio Kestrel trabalham com Span por dentro. Boa parte do ganho de velocidade do .NET nos últimos anos veio daí, e chegou a quem nunca escreveu a palavra. Desde o C# 14, um array ou um texto se converte sozinho quando o método pede um `ReadOnlySpan`.

> [!atencao] Span em todo lugar
>
> Em código comum, ele troca clareza por um ganho que ninguém nota. Um `Substring` por requisição não aparece em medida nenhuma. Guarde-o para laços quentes e leitura de arquivos grandes, depois de [medir](/conceitos/medir-com-benchmarkdotnet).
