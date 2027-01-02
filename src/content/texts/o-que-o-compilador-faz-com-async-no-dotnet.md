> [!definicao]
>
> O processador não sabe pausar um método no meio. Quem resolve isso é o **compilador**: ele reescreve o método `async` como um objeto que guarda **em que ponto parou** e **quais eram as variáveis**. Esse objeto se chama **máquina de estados**.

> [!analogia] O marcador de página
>
> Você lê um livro no ônibus. Chegou o ponto, e você põe o **marcador** na página 87, com um bilhete: "a tia desconfia do jardineiro". Fecha e vai trabalhar. À noite, abre no marcador, relê o bilhete e continua. Não recomeçou do início, nem passou o dia parado com o livro aberto. E outra pessoa da casa poderia continuar a leitura por você, com o mesmo marcador e o mesmo bilhete.

```animacao
marcador-de-pagina-cs
```

## Onde o método é cortado

```csharp
static async Task<int> LerAsync(int capitulo)
{
    int lidas = capitulo * 10;     // pedaço 1
    await Task.Delay(100);         // corte
    lidas += 7;                    // pedaço 2
    await Task.Delay(100);         // corte
    return lidas;                  // pedaço 3
}
```

Dois `await`, três pedaços. A cada corte acontece isto:

**Ao chegar em um await**

```fluxo
Já terminou? | Se sim, segue direto, sem pausa nenhuma
Se não, guarda | Variáveis e o número do corte vão para o objeto
Combina o retorno | "Quando acabar, me chame de volta"
Devolve a thread | Ela vai cuidar de outro pedido
A espera acaba | Alguém abre o objeto e salta para o pedaço certo
```

## Ver o objeto

O C# consegue [examinar os próprios tipos](/conceitos/reflexao-em-csharp). Vamos pedir a lista do que o compilador criou dentro da classe `Livro`:

```csharp marcador.cs
#:property PublishAot=false
using System.Reflection;

Console.WriteLine(await Livro.LerAsync(2));

foreach (Type t in typeof(Livro).GetNestedTypes(BindingFlags.NonPublic))
{
    Console.WriteLine($"\ncriado pelo compilador: {t.Name}");

    foreach (FieldInfo f in t.GetFields(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic))
        Console.WriteLine($"  {f.Name}: {f.FieldType.Name}");
}

static class Livro
{
    public static async Task<int> LerAsync(int capitulo)
    {
        int lidas = capitulo * 10;
        await Task.Delay(50);
        return lidas + 7;
    }
}
```

```bash
dotnet run marcador.cs
```

```text saída
27

criado pelo compilador: <LerAsync>d__0
  <>1__state: Int32
  <>t__builder: AsyncTaskMethodBuilder`1
  capitulo: Int32
  <lidas>5__1: Int32
  <>u__1: TaskAwaiter
```

A primeira linha do arquivo desliga o preparo para Native AOT, porque ele reclama deste tipo de exame.

Esses nomes estranhos, com `<` e `>`, são de propósito: você não conseguiria escrever iguais, e nada colide. O que cada um guarda:

| Campo | O que é |
| --- | --- |
| `<>1__state` | O marcador: em qual corte parou |
| `<>t__builder` | Quem monta e entrega a `Task` |
| `capitulo` | O parâmetro |
| `<lidas>5__1` | A sua variável local |
| `<>u__1` | A espera em andamento |

É o mesmo truque do [yield](/conceitos/yield-produzir-um-item-por-vez-em-csharp). A diferença é quem dá corda: no `yield`, é o `foreach`; no `async`, é o fim da espera.

## Se já terminou, não há pausa

```csharp direto.cs
Dictionary<string, decimal> memoria = new() { ["camisa"] = 9.50m };

Task<decimal> conhecida = PrecoAsync("camisa");
Console.WriteLine($"camisa já veio pronta? {conhecida.IsCompleted}");

Task<decimal> nova = PrecoAsync("edredom");
Console.WriteLine($"edredom já veio pronto? {nova.IsCompleted}");
Console.WriteLine(await nova);

async Task<decimal> PrecoAsync(string peca)
{
    if (memoria.TryGetValue(peca, out decimal p)) return p;

    await Task.Delay(50);
    return 42m;
}
```

```bash
dotnet run direto.cs
```

```text saída
camisa já veio pronta? True
edredom já veio pronto? False
42
```

Na camisa, o método não encontrou espera pelo caminho e terminou antes de voltar. Encontrar um `async` na assinatura não quer dizer que haverá pausa.

## Quem continua depois

Antes de uma espera, uma thread. Depois, talvez outra:

```csharp cracha.cs
bool trocou = false;

for (int i = 0; i < 50 && !trocou; i++)
{
    int antes = Environment.CurrentManagedThreadId;
    await Task.Delay(5);
    int depois = Environment.CurrentManagedThreadId;
    trocou = antes != depois;
}

Console.WriteLine($"alguma vez outra thread continuou? {trocou}");
```

```bash
dotnet run cracha.cs
```

```text saída
alguma vez outra thread continuou? True
```

Em programas de console e no ASP.NET Core, quem estiver livre continua. As variáveis locais vão junto, dentro do objeto. Mas nada que pertença **à thread** vai. É por isso que o `lock` não aceita `await` dentro, como mostra o artigo sobre [lock](/conceitos/lock-monitor-e-o-tipo-lock-no-dotnet).

Em telas de computador (WPF, Windows Forms, MAUI) é diferente. Lá, só uma thread pode mexer na janela. Existe um **SynchronizationContext**, um porteiro que traz a continuação de volta para essa thread. Ele é conveniente e também é a causa do travamento mais famoso do C#, contado nas [armadilhas](/conceitos/armadilhas-async-void-result-e-deadlock-no-dotnet).

## No .NET 11, sem o objeto

No .NET 11 existe o **runtime async**: o compilador deixa o método quase como você escreveu, e quem pausa e retoma é o próprio motor. As bibliotecas do .NET 11 já foram montadas assim. Para o **seu** código, ele ainda está marcado como prévia na documentação, e é preciso ligar no arquivo do projeto:

```xml
<PropertyGroup>
  <Features>runtime-async=on</Features>
</PropertyGroup>
```

Em um arquivo único, a mesma opção vai na primeira linha: `#:property Features=$(Features);runtime-async=on`. Rodamos assim, no SDK 11, o mesmo exame de antes:

```bash
dotnet run marcador.cs
```

```text saída
27
```

O resultado é o mesmo 27, e a lista de tipos criados sumiu. Você escreve `async` e `await` do mesmo jeito. Mudam a memória gasta e a leitura no depurador.

```ramos
Preciso pensar nisso no dia a dia?
Escrevo APIs e telas comuns -> Não. Use async e await e siga
Um travamento que não entendo -> Sim. Pergunte quem vai continuar o método
Um trecho chamado milhões de vezes -> Sim. Cada pausa cria objetos
```

> [!nao] O método pequeno que só repassa
>
> Se um método apenas chama outro e devolve a `Task`, dá para escrever `=> OutroAsync();` sem `async` nem `await`. Economiza um objeto. Não faça isso dentro de `try` ou `using`: sem o `await`, o bloco fecha **antes** de o trabalho terminar.

> [!atencao] O pedaço 1 roda em quem chamou
>
> Tudo o que vem antes do primeiro `await` roda na thread de quem chamou, de forma síncrona. Uma conta de dois segundos no começo de um método `async` congela a tela por dois segundos, com `await` e tudo.
