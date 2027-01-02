> [!definicao]
>
> **Alocar** é pedir um pedaço de memória para um objeto novo. O pedido é rápido. O custo vem depois, quando o **coletor de lixo** precisa parar e recolher o que sobrou. Em um trecho que roda um milhão de vezes, alocar menos costuma ser o ganho mais fácil.

> [!analogia] O copo descartável
>
> Um café, um copo descartável: ninguém liga. Mil cafés por hora, e alguém passa o dia **levando lixo para fora**, com a fila parada enquanto ele passa. A caneca que volta para a pia resolve. Mas ninguém compra canecas para uma visita por mês.

```animacao
copo-descartavel-cs
```

## Ler uma linha de arquivo

Temos um milhão de linhas como `PED-0007;camisa;3;9.90`, e queremos somar o valor.

```csharp somar.cs
using System.Diagnostics;
using System.Globalization;

const string Linha = "PED-0007;camisa;3;9.90";
Medir("Split        ", ComSplit);
Medir("Span         ", linha => ComSpan(linha));

static decimal ComSplit(string linha)
{
    var p = linha.Split(';');                                             // um vetor e quatro textos novos
    return int.Parse(p[2]) * decimal.Parse(p[3], CultureInfo.InvariantCulture);
}

static decimal ComSpan(ReadOnlySpan<char> linha)
{
    Span<Range> partes = stackalloc Range[4];                             // mora na pilha: some sozinho
    linha.Split(partes, ';');
    return int.Parse(linha[partes[2]]) * decimal.Parse(linha[partes[3]], CultureInfo.InvariantCulture);
}

static void Medir(string nome, Func<string, decimal> somar)
{
    for (var i = 0; i < 50_000; i++) somar(Linha);                        // aquecer
    Thread.Sleep(200);
    var memoria = GC.GetAllocatedBytesForCurrentThread(); var coletas = GC.CollectionCount(0);
    var relogio = Stopwatch.StartNew(); decimal total = 0;
    for (var i = 0; i < 1_000_000; i++) total += somar(Linha);
    Console.WriteLine($"{nome} {relogio.ElapsedMilliseconds,4} ms  {(GC.GetAllocatedBytesForCurrentThread() - memoria) / 1_000_000,4} MB  {GC.CollectionCount(0) - coletas,3} coletas  total {total:N2}");
}
```

O resultado:

```text saída
Split          153 ms   192 MB   16 coletas  total 29.700.000,00
Span            93 ms     0 MB    0 coletas  total 29.700.000,00
```

## As ferramentas

| Ferramenta | Troca |
| --- | --- |
| `ReadOnlySpan<char>` | Um pedaço do texto, sem copiar |
| `stackalloc` | Um vetor pequeno na pilha, de até uns mil bytes |
| `ArrayPool<T>` | Vetores grandes emprestados, e devolvidos |
| `readonly record struct` | Um objeto pequeno que não vai para a memória dividida |
| `new List<T>(quantos)` | Crescer sem ficar copiando |
| `TryFormat` e `string.Create` | Escrever direto no destino |

## Alocações escondidas

Estas linhas parecem de graça:

```csharp trecho
object n = 42;                                   // embrulho: um número vira objeto
lista.Where(x => x.Loja == loja)                 // a função guarda "loja" em um objeto
void Registrar(params string[] textos)           // um vetor a cada chamada
foreach (var c in (IEnumerable<int>)vetor)       // o enumerador vira objeto
```

O compilador do .NET 10 já evita várias dessas quando percebe que o objeto **não sai** do método. Mais um motivo para medir antes de mexer.

## O outro lado

O código com `Span` é mais comprido, e mais fácil de errar. Não ponha isso na regra de negócio. O lugar dele é **no fundo**: quem lê arquivos grandes, quem interpreta mensagens, quem roda em todo pedido.

E o próprio ASP.NET já faz isso por você. O leitor de JSON, o roteador e o servidor Kestrel quase não alocam.

## Descobrir onde se aloca

Rode o [dotnet-counters](/conceitos/diagnostico-dotnet-counters-dump-e-trace) e olhe `total_allocated`. Para saber **quem** aloca, use `dotnet-trace` com o perfil `gc-verbose`, ou a janela de alocações do Visual Studio.

> [!nao] Structs grandes
>
> Uma `struct` é **copiada** a cada passagem. Com mais de uns 16 ou 24 bytes, copiar pode sair mais caro que alocar. Passe com `in`, ou meça as duas.

> [!atencao] O coletor de servidor
>
> Em uma API, o .NET já liga o coletor para servidores, que usa mais memória e para menos. Em um container pequeno, isso pode estourar o limite. Desde o .NET 9, ele se **adapta** ao tamanho. Confira o limite de memória antes de mexer nas opções.
