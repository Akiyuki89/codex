> [!definicao]
>
> Um **struct** se escreve quase como uma classe, com campos, propriedades e métodos. A diferença está na cópia: uma variável de struct **contém** os dados, e uma de classe contém o caminho até eles. Passar um struct adiante é passar uma cópia.

> [!analogia] O número anotado na mão
>
> Rute dita a temperatura: "quarenta graus". Beto anota **na mão**. Ana anota na dela. Cada um leva o seu número e vai trabalhar. Se Beto borrar o dele, o da Ana continua lá. Ninguém precisa voltar à parede para conferir. Dá certo porque é **um número**. Ninguém copiaria na mão o contrato de aluguel.

```animacao
numero-anotado-na-mao-cs
```

## A mesma conta, com class e com struct

```csharp copia.cs
MedidaS s1 = new() { Graus = 40 };
MedidaS s2 = s1;
s2.Graus = 90;
Console.WriteLine($"struct: {s1.Graus} e {s2.Graus}");

MedidaC c1 = new() { Graus = 40 };
MedidaC c2 = c1;
c2.Graus = 90;
Console.WriteLine($"class:  {c1.Graus} e {c2.Graus}");

struct MedidaS { public int Graus; }
class MedidaC { public int Graus; }
```

```bash
dotnet run copia.cs
```

```text saída
struct: 40 e 90
class:  90 e 90
```

Com `struct`, o `=` copiou o número para outra mão. Com `class`, as duas variáveis olham para a mesma parede. A base disso está em [valor e referência](/conceitos/tipos-por-valor-e-por-referencia-em-csharp).

Você usa structs desde o primeiro dia: `int`, `decimal`, `bool`, `DateTime` e `TimeSpan` são todos.

## O formato recomendado

```csharp peso.cs
Peso cesto = new(4200);
Peso maior = cesto.Mais(800);

Console.WriteLine($"{cesto.EmQuilos} kg");
Console.WriteLine($"{maior.EmQuilos} kg");

readonly struct Peso(int gramas)
{
    public int Gramas { get; } = gramas;
    public decimal EmQuilos => Gramas / 1000m;

    public Peso Mais(int gramas) => new(Gramas + gramas);
}
```

```bash
dotnet run peso.cs
```

```text saída
4,2 kg
5 kg
```

A palavra **readonly** faz o compilador recusar qualquer campo que mude depois da criação. Para "mudar", devolve-se outro. É assim com os números: `3 + 1` não altera o 3.

## Por que um struct que muda engana

```csharp engana.cs
List<Medida> medidas = [new() { Graus = 40 }];
medidas[0].Graus = 90;

struct Medida { public int Graus { get; set; } }
```

```bash
dotnet run engana.cs
```

```text saída
engana.cs(2,1): error CS1612: Cannot modify the return value of 'List<Medida>.this[int]' because it is not a variable
```

`medidas[0]` entrega uma **cópia**. Mudar a cópia não mudaria a lista, então o compilador barra. Em outros lugares ele não consegue perceber, e a mudança se perde em silêncio. Com `readonly struct`, o problema nem aparece.

## O valor que ninguém criou

```csharp padrao.cs
Peso p = default;
Console.WriteLine(p.Gramas);

Peso[] tres = new Peso[3];
Console.WriteLine(tres[2].Gramas);

readonly struct Peso
{
    public int Gramas { get; }

    public Peso(int gramas)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(gramas);
        Gramas = gramas;
    }
}
```

```bash
dotnet run padrao.cs
```

```text saída
0
0
```

O construtor proíbe peso zero, e há quatro pesos zero no programa. Um array de structs já nasce com todos os lugares **zerados**, sem passar pelo construtor. Regra prática: o valor "tudo zero" do seu struct precisa fazer algum sentido.

## O que se ganha: memória

Cada objeto de classe é uma caixa separada, com um cabeçalho, e a variável guarda o endereço dela. Structs em um array ficam lado a lado, sem caixa:

```csharp memoria.cs
long antes = GC.GetAllocatedBytesForCurrentThread();
PontoS[] a = new PontoS[1000];
long comStruct = GC.GetAllocatedBytesForCurrentThread() - antes;

antes = GC.GetAllocatedBytesForCurrentThread();
PontoC[] b = new PontoC[1000];
for (int i = 0; i < b.Length; i++) b[i] = new PontoC();
long comClass = GC.GetAllocatedBytesForCurrentThread() - antes;

Console.WriteLine($"struct: {comStruct:N0} bytes");
Console.WriteLine($"class:  {comClass:N0} bytes");

struct PontoS { public int X { get; set; } public int Y { get; set; } }
class PontoC { public int X { get; set; } public int Y { get; set; } }
```

```bash
dotnet run memoria.cs
```

```text saída
struct: 8.024 bytes
class:  32.024 bytes
```

São os mesmos mil pontos. A diferença é cabeçalho e endereço. Com mil itens, tanto faz. Com dez milhões, ou em um jogo, faz muita falta.

Em troca, um struct **grande** sai caro: cada vez que ele passa por um método, tudo é copiado. A recomendação da Microsoft é ficar em torno de 16 bytes, ou dois a quatro números.

| | `struct` | `class` |
| --- | --- | --- |
| Atribuir | Copia os dados | Copia o caminho |
| `null` | Não aceita, a não ser com `?` | Aceita |
| Herança | Não tem | Tem |
| Interfaces | Pode cumprir | Pode cumprir |
| Comparar com `Equals` | Pelos dados | Pelo objeto |

```ramos
struct ou class?
É pequeno, não muda e é "um valor" -> readonly struct, ou readonly record struct
Tem identidade: cliente, pedido -> class
Tem muitos campos -> class ou record
Estou em dúvida -> class. É o padrão por bons motivos
```

> [!nao] Nem sempre na pilha
>
> Dizem que "struct fica na pilha e classe no heap". É meia verdade: um struct dentro de uma classe ou de um array mora junto com ela, no heap. O assunto inteiro está em [stack, heap e boxing](/conceitos/stack-heap-e-boxing-em-csharp).

> [!atencao] A caixa que ninguém pediu
>
> Guardar um struct em uma variável `object`, ou de interface, obriga o .NET a embrulhá-lo em um objeto. Isso se chama **boxing**, e acontece sem aviso. Em um laço de milhões, come o ganho todo. Coleções com tipo definido, como `List<Peso>`, não têm esse problema.
