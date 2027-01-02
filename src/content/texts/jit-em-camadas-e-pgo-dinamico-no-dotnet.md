> [!definicao]
>
> O **JIT** é a parte do .NET que traduz o IL para o processador. Ele faz isso em **camadas** (*tiers*): uma tradução rápida e grosseira para começar logo, e outra caprichada para o que é usado muitas vezes. **PGO dinâmico** (*Profile-Guided Optimization*, otimização guiada pelo uso) é aproveitar o que foi **observado** na primeira fase para caprichar na segunda.

> [!analogia] O caminho para o trabalho novo
>
> No primeiro dia, você segue o **mapa**, rua por rua. É lento, mas você chega. Depois de um mês indo todos os dias, já sabe o **atalho** pela padaria, o sinal que demora e a faixa que anda mais. Você não estudou o trânsito da cidade inteira: caprichou só no caminho que **repete**. E sabe o que fazer porque **prestou atenção**. Para a casa da tia, aonde vai uma vez por ano, o mapa continua servindo.

```animacao
atalho-para-o-trabalho-cs
```

## Ver as camadas

Um método pequeno, chamado 50 vezes por volta, com uma pausa entre as voltas:

```csharp caminho.cs
IDesconto regra = new SemDesconto();
decimal soma = 0;

for (int volta = 0; volta < 6; volta++)
{
    for (int pecas = 0; pecas < 50; pecas++) soma += Caixa.Cobrar(regra, pecas);
    Thread.Sleep(200);
}

Console.WriteLine($"total: {soma:N2}");

interface IDesconto { decimal Aplicar(decimal valor); }
class SemDesconto : IDesconto { public decimal Aplicar(decimal valor) => valor; }

static class Caixa
{
    public static decimal Cobrar(IDesconto regra, int pecas) => regra.Aplicar(pecas * 9.50m);
}
```

Duas variáveis de ambiente pedem ao JIT o resumo do que ele traduziu:

```bash
dotnet build -c Release caminho.cs -o saida
export DOTNET_JitStdOutFile=jit.txt
export DOTNET_JitDisasmSummary=1
dotnet saida/caminho.dll
grep Cobrar jit.txt
```

```text saída
total: 69.825,00
JIT compiled Caixa:Cobrar(IDesconto,int) [Tier0, IL size=32, code size=148]
JIT compiled Caixa:Cobrar(IDesconto,int) [Instrumented Tier0, IL size=32, code size=193]
JIT compiled Caixa:Cobrar(IDesconto,int) [Tier1 with Dynamic PGO, IL size=32, code size=179]
```

O mesmo método foi traduzido **três** vezes:

| Etapa | O que é |
| --- | --- |
| `Tier0` | Às pressas, sem otimizar. O programa começa logo |
| `Instrumented Tier0` | Ainda sem otimizar, e com contadores: quem chega aqui, que tipo vem |
| `Tier1 with Dynamic PGO` | Caprichada, com o que os contadores mostraram |

**A vida de um método**

```fluxo
Primeira chamada | Traduzido na camada 0
Umas 30 chamadas | Entra na lista dos muito usados
Uma pausa no movimento | O JIT trabalha em outra thread, sem parar o programa
Troca | As próximas chamadas já caem na versão nova
```

## O que o JIT aprendeu

`regra.Aplicar` é uma chamada por [interface](/conceitos/interfaces-em-csharp). Sem saber qual classe virá, o programa precisa consultar uma tabela a cada vez, e isso impede várias otimizações.

Os contadores viram que **sempre** chega um `SemDesconto`. A versão caprichada faz uma aposta: "se for `SemDesconto`, faça a conta direto aqui; se não for, use o caminho longo". A aposta é conferida, então o resultado continua certo se um dia vier outra classe.

Se a observação for desligada, a etapa do meio some:

```bash
export DOTNET_TieredPGO=0
dotnet saida/caminho.dll
grep Cobrar jit.txt
```

```text saída
total: 69.825,00
JIT compiled Caixa:Cobrar(IDesconto,int) [Tier0, IL size=32, code size=148]
JIT compiled Caixa:Cobrar(IDesconto,int) [Tier1, IL size=32, code size=126]
```

O PGO dinâmico vem **ligado** desde o .NET 8. Você não precisa fazer nada.

## Um laço comprido, chamado uma vez só

E um método chamado **uma** vez, com um laço de um bilhão de voltas? Ele nunca chegaria às trinta chamadas. Para esse caso há a troca **no meio do laço**, chamada OSR (*on-stack replacement*):

```csharp laco.cs
Console.WriteLine(Somar(300_000_000));

static long Somar(int voltas)
{
    long total = 0;
    for (int i = 0; i < voltas; i++) total += i;
    return total;
}
```

```bash
dotnet build -c Release laco.cs -o saida
DOTNET_JitStdOutFile=laco.txt DOTNET_JitDisasmSummary=1 dotnet saida/laco.dll
grep Somar laco.txt
```

```text saída
44999999850000000
JIT compiled Program:<<Main>$>g__Somar|0_0(int) [Instrumented Tier0, IL size=22, code size=138]
JIT compiled Program:<<Main>$>g__Somar|0_0(int) [Tier1-OSR @0x10 with Synthesized PGO, IL size=22, code size=53]
```

O `Tier1-OSR` é a versão boa, encaixada com o laço já girando.

## O que isso muda para você

**A primeira requisição é mais lenta.** Ela paga a tradução de tudo o que toca. Quem mede uma API precisa aquecê-la antes. É o que o [BenchmarkDotNet](/conceitos/medir-com-benchmarkdotnet) faz sozinho.

**Meça em Release.** Em Debug, o compilador e o JIT deixam de otimizar, para o depurador funcionar. Um número medido em Debug não quer dizer nada.

**Começo mais rápido, se precisar.** Há duas saídas:

| Opção | O que faz | Custo |
| --- | --- | --- |
| `PublishReadyToRun` | Leva uma primeira tradução pronta; o JIT ainda melhora depois | Arquivos maiores |
| [Native AOT](/conceitos/native-aot-no-dotnet) | Traduz tudo antes. Não há JIT | Sem reflexão livre e sem PGO dinâmico |

```ramos
Devo mexer nas opções do JIT?
Minha API fica ligada o dia inteiro -> Não. O padrão é o melhor
É uma ferramenta de linha de comando, que abre e fecha -> Teste ReadyToRun ou Native AOT
Uma função na nuvem que liga a cada chamada -> Idem
Quero "forçar o máximo" desde o início -> Não. Sem camadas, o JIT perde o que aprenderia
```

> [!nao] Instalou e o .NET já veio quente
>
> As bibliotecas do próprio .NET são distribuídas com ReadyToRun. Por isso um "olá, mundo" não traduz `Console` do zero.

> [!atencao] Medir com um laço e um cronômetro
>
> Um teste caseiro de mil voltas mistura a camada 0, a instrumentada e a 1, e o resultado muda conforme a ordem dos métodos. Muita gente já "provou" que um código era pior só porque ele rodou primeiro.
