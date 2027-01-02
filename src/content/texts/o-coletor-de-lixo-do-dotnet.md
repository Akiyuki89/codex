> [!definicao]
>
> O **coletor de lixo** (*garbage collector*, ou **GC**) é a parte do .NET que devolve memória. De tempos em tempos, ele descobre quais objetos do [heap](/conceitos/stack-heap-e-boxing-em-csharp) ainda são **alcançáveis** pelo programa e libera os outros. Você cria com `new` e não precisa apagar.

> [!analogia] Os copos da festa
>
> Numa festa grande, alguém passa recolhendo copos. Ele não pergunta "este copo é velho?". Olha se **há uma mão segurando**. Sem mão, vai para a bandeja. E passa muito mais vezes na **mesa da entrada**, onde se larga um copo a cada minuto, do que na estante da sala, onde está a taça do avô há vinte anos. A maioria dos copos vive cinco minutos. Gastar tempo conferindo a estante a cada volta seria bobagem.

```animacao
copos-da-festa-cs
```

## Alcançável ou não

O coletor parte das **raízes**: variáveis dos métodos em execução e campos `static`. Segue todas as referências. O que ele alcançou, fica. O resto é lixo.

```csharp copos.cs
using System.Runtime.CompilerServices;

object? naMao = new Copo();
WeakReference comMao = new(naMao);
WeakReference largado = Largar();

GC.Collect();

Console.WriteLine($"copo na mão ainda existe? {comMao.IsAlive}");
Console.WriteLine($"copo largado ainda existe? {largado.IsAlive}");

GC.KeepAlive(naMao);

[MethodImpl(MethodImplOptions.NoInlining)]
static WeakReference Largar() => new(new Copo());

class Copo;
```

```bash
dotnet run copos.cs
```

```text saída
copo na mão ainda existe? True
copo largado ainda existe? False
```

`WeakReference` é um jeito de **espiar** um objeto sem segurá-lo. Ela não conta como mão.

Dois objetos que só apontam um para o outro também vão embora, porque ninguém de fora os alcança.

## Três gerações

A maioria dos objetos morre logo: um texto montado para uma linha, uma lista de um pedido. O coletor aproveita isso e separa por **idade**:

```csharp idade.cs
Copo copo = new();
Console.WriteLine($"novo: geração {GC.GetGeneration(copo)}");

GC.Collect();
Console.WriteLine($"sobreviveu a uma limpeza: geração {GC.GetGeneration(copo)}");

GC.Collect();
Console.WriteLine($"sobreviveu a duas: geração {GC.GetGeneration(copo)}");

class Copo;
```

```bash
dotnet run idade.cs
```

```text saída
novo: geração 0
sobreviveu a uma limpeza: geração 1
sobreviveu a duas: geração 2
```

| Geração | Quem está lá | Quando é limpa |
| --- | --- | --- |
| 0 | Recém-criados | O tempo todo, muito depressa |
| 1 | Sobreviveram uma vez | De vez em quando |
| 2 | Vivem bastante: caches, singletons | Raramente, e custa mais |

Veja na prática. Este programa cria vinte milhões de textos que ninguém guarda:

```csharp festa.cs
int g0 = GC.CollectionCount(0), g2 = GC.CollectionCount(2);

long letras = 0;
for (int i = 0; i < 20_000_000; i++) letras += $"copo {i}".Length;

Console.WriteLine($"limpou a geração 0 mais de 50 vezes? {GC.CollectionCount(0) - g0 > 50}");
Console.WriteLine($"limpou a geração 2: {GC.CollectionCount(2) - g2} vezes");
Console.WriteLine($"memória em uso abaixo de 50 MB? {GC.GetTotalMemory(false) < 50_000_000}");
```

```bash
dotnet run -c Release festa.cs
```

```text saída
limpou a geração 0 mais de 50 vezes? True
limpou a geração 2: 0 vezes
memória em uso abaixo de 50 MB? True
```

Passaram por ali centenas de megabytes de texto, e o programa nunca usou mais do que um pouco. A geração 2 nem foi tocada.

## Objetos grandes

Quem tem **85.000 bytes ou mais** vai para o *Large Object Heap*, a área dos grandes. Ela é tratada como geração 2, e mudar coisas grandes de lugar é caro:

```csharp grande.cs
Console.WriteLine(GC.GetGeneration(new byte[80_000]));
Console.WriteLine(GC.GetGeneration(new byte[90_000]));
```

```bash
dotnet run grande.cs
```

```text saída
0
2
```

Criar arrays grandes sem parar obriga a limpezas completas. Para isso serve o [ArrayPool](/conceitos/arraypool-e-reuso-de-objetos-no-dotnet), que empresta e recebe de volta.

## As pausas

Para andar pelos objetos com segurança, o coletor precisa **parar o programa** por instantes. Nas gerações 0 e 1, costuma ser bem menos de um milésimo de segundo. Na 2, a maior parte do trabalho acontece ao lado, com o programa rodando.

| Modo | Para quem | Como age |
| --- | --- | --- |
| Workstation | Aplicativos e programas pequenos | Menos memória |
| Server | APIs. É o padrão no ASP.NET Core, com mais de um processador | Várias áreas, limpeza em paralelo, mais memória |

Desde o .NET 9, o modo *server* ajusta o tamanho conforme a carga, para não reservar memória à toa em momentos calmos. A troca é uma linha no projeto: `<ServerGarbageCollection>true</ServerGarbageCollection>`. Meça antes de mexer.

## O que o coletor não faz

Ele cuida de **memória**. Arquivo aberto, conexão com o banco e trava são outra coisa: se você esperar o coletor, eles ficam presos por tempo indefinido. Para isso existe o [using](/conceitos/idisposable-e-a-instrucao-using-em-csharp).

E ele não adivinha. Se uma lista `static` ainda aponta para o objeto, há uma mão segurando. É assim que se [vaza memória](/conceitos/vazamento-de-memoria-no-dotnet) em uma linguagem com coletor.

```ramos
A memória do programa está alta. É problema?
Sobe e estabiliza -> Não. O .NET guarda para reaproveitar
Sobe sem parar por horas -> Sim. Procure quem está segurando
O programa dá pausas visíveis -> Veja quantos objetos são criados, e os grandes primeiro
O contêiner é encerrado por memória -> Ajuste o limite e procure vazamento
```

> [!nao] Finalizador é último recurso
>
> `~Classe()` é um método que o coletor chama antes de apagar. Ele atrasa a limpeza, porque o objeto sobrevive a mais uma rodada. Só quem guarda diretamente um recurso do sistema precisa disso, e quase sempre há uma classe pronta.

> [!atencao] GC.Collect para "ajudar"
>
> Chamar `GC.Collect()` em produção força a limpeza mais cara, para todos, e ainda promove objetos que iam morrer logo para a geração 2, onde ficam mais tempo. Os exemplos daqui o usam para você **ver** o efeito. No seu código, deixe o coletor escolher a hora.
