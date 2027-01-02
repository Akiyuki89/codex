> [!definicao]
>
> Há **vazamento de memória** quando o programa vai ocupando cada vez mais e nunca devolve. Com [coletor de lixo](/conceitos/o-coletor-de-lixo-do-dotnet), a causa não é esquecer de apagar. É **continuar apontando** para o que já não serve, e o coletor não pode levar o que ainda está seguro por alguém.

> [!analogia] Os jornais na porta
>
> Você assinou um jornal e se mudou. Ninguém cancelou a **assinatura**. Todo dia, mais um exemplar na porta da casa vazia. O entregador não tem culpa: o nome está na lista. O gari também não leva, porque jornal na porta de alguém **tem dono**. Em três meses, não se abre mais o portão. Recolher a pilha resolve por uma semana. Cancelar a assinatura resolve de vez.

```animacao
jornais-na-porta-cs
```

## A assinatura que ninguém cancelou

Um painel de avisos dura o programa inteiro. Cada tela aberta assina o [evento](/conceitos/eventos-em-csharp) dele:

```csharp jornal.cs
using System.Runtime.CompilerServices;

Painel painel = new();

Console.WriteLine($"sem cancelar: {Abrir(painel, cancelar: false)} telas presas");
Console.WriteLine($"cancelando:   {Abrir(painel, cancelar: true)} telas presas");

[MethodImpl(MethodImplOptions.NoInlining)]
static int Abrir(Painel painel, bool cancelar)
{
    List<WeakReference> espias = [];

    for (int i = 0; i < 100; i++) AbrirUma(painel, cancelar, espias);

    GC.Collect();
    return espias.Count(e => e.IsAlive);
}

[MethodImpl(MethodImplOptions.NoInlining)]
static void AbrirUma(Painel painel, bool cancelar, List<WeakReference> espias)
{
    Tela tela = new(painel);
    espias.Add(new WeakReference(tela));
    if (cancelar) tela.Dispose();
}

class Painel { public event Action? Avisar; public void Tocar() => Avisar?.Invoke(); }

class Tela : IDisposable
{
    private readonly Painel _painel;
    private readonly byte[] _imagem = new byte[10_000];

    public Tela(Painel painel) { _painel = painel; _painel.Avisar += Piscar; }
    private void Piscar() => _imagem[0]++;
    public void Dispose() => _painel.Avisar -= Piscar;
}
```

```bash
dotnet run jornal.cs
```

```text saída
sem cancelar: 100 telas presas
cancelando:   0 telas presas
```

Ninguém mais usa as cem primeiras telas. Nenhuma variável aponta para elas. Mas o **painel** guarda a lista de quem avisar, e cada assinatura aponta para a tela inteira, com a imagem junto.

O sinal `-=`, no [Dispose](/conceitos/idisposable-e-a-instrucao-using-em-csharp), cancela. Repare no sentido da corda: quem **publica** segura quem **assina**. Se o painel morresse junto com as telas, não haveria problema.

## Os culpados de sempre

| Quem segura | Por que vaza | A cura |
| --- | --- | --- |
| `static List` ou `Dictionary` | Vive o programa inteiro, e só cresce | Remover, ou pôr um limite |
| Evento de algo que dura mais | Cada assinatura é uma referência | `-=` no `Dispose` |
| Cache feito em casa | Ninguém define quando sai | Limite de tamanho e prazo |
| `Timer` não descartado | Ele guarda a função, e ela guarda o objeto | `using`, ou `Dispose` |
| [Closure](/conceitos/closures-e-captura-de-variaveis-em-csharp) guardada | A lambda leva junto o que capturou | Capturar só o necessário |
| Serviço *scoped* dentro de um *singleton* | O singleton não morre nunca | Ver [tempo de vida](/conceitos/tempo-de-vida-singleton-scoped-e-transient-no-aspnet) |

## Cache sem limite

Este parece uma boa ideia e cresce para sempre:

```csharp
static readonly Dictionary<string, Recibo> _cache = [];

Recibo Buscar(string chave)
{
    if (!_cache.TryGetValue(chave, out Recibo? r)) _cache[chave] = r = Montar(chave);
    return r;
}
```

Se a chave vem do usuário, cada busca diferente fica guardada. Alguém mal-intencionado derruba o servidor só pedindo chaves inventadas. O [cache em memória](/conceitos/cache-em-memoria-no-aspnet) do ASP.NET Core tem prazo e limite de tamanho prontos.

## Cresce ou estabiliza?

Memória alta, sozinha, não é vazamento. O .NET reserva espaço e o guarda para reaproveitar. O que importa é a **forma** da curva:

```csharp curva.cs
List<byte[]> guardados = [];

Console.WriteLine($"lixo:    {Crescimento(() => _ = new byte[50_000])} MB a mais");
Console.WriteLine($"guardar: {Crescimento(() => guardados.Add(new byte[50_000]))} MB a mais");

static long Crescimento(Action acao)
{
    long antes = GC.GetTotalMemory(forceFullCollection: true);
    for (int i = 0; i < 1000; i++) acao();
    long depois = GC.GetTotalMemory(forceFullCollection: true);
    return (depois - antes) / 1_000_000;
}
```

```bash
dotnet run curva.cs
```

```text saída
lixo:    0 MB a mais
guardar: 50 MB a mais
```

Os dois criaram os mesmos 50 MB. O primeiro devolveu tudo depois da limpeza. `GetTotalMemory(true)` limpa antes de medir, e serve para testes, não para produção.

```ramos
Como está a curva da memória?
Sobe, e cai em degraus -> Saudável. É o coletor passando
Sobe e fica parada em um patamar -> Saudável
Sobe um pouco a cada hora, mesmo sem movimento -> Vazamento
Dispara com um pedido específico -> Não é vazamento. Alguém carrega dados demais de uma vez
```

## Achar quem segura

Em uma máquina de verdade, usam-se as ferramentas de diagnóstico do .NET:

**Investigar**

```fluxo
Confirmar | dotnet-counters mostra a memória ao vivo
Primeira foto | dotnet-gcdump collect, com o programa aquecido
Esperar | Uma hora de uso normal
Segunda foto | Outra, do mesmo processo
Comparar | Qual tipo tem muito mais objetos agora?
Seguir a corda | Quem aponta para ele, até a raiz
```

A resposta costuma ser um tipo **seu**, com uma quantidade absurda, e um caminho que termina em um campo `static` ou em um evento. O passo a passo está em [diagnóstico com dotnet-counters, dump e trace](/conceitos/diagnostico-dotnet-counters-dump-e-trace).

## Fora do alcance do coletor

Imagens, conexões e arquivos usam memória do **sistema**, que não aparece nas contas do coletor. Se a memória total do processo cresce e a do .NET não, procure algo sem `using`.

> [!nao] WeakReference não é a cura
>
> Ela permite apontar sem segurar e foi útil aqui para espiar. Espalhada pelo código para "evitar vazamentos", cria objetos que somem na hora errada. Resolva quem é dono de quem.

> [!atencao] Reiniciar todo dia às quatro
>
> É o remédio mais comum e esconde o problema, que volta mais cedo a cada novo cliente. Serve para ganhar tempo enquanto se investiga. Anote quando a reinicialização foi criada e por quê, para ela não virar parte do sistema.
