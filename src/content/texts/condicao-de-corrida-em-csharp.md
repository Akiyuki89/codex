> [!definicao]
>
> Há uma **condição de corrida** quando o resultado depende de **quem chega primeiro** entre duas ou mais threads. Ela nasce quando duas mexem no mesmo dado, e uma passa no meio dos passos da outra. Um código sem esse defeito é chamado de *thread-safe*, seguro para várias threads.

> [!analogia] O último pastel
>
> Sobrou **um** pastel no balcão da feira. Dois fregueses olham ao mesmo tempo, e os dois pensam: "tem um, é meu". Cada um, em um caixa diferente, paga. O pastel é um só, e foram vendidos dois. Nenhum caixa errou a conta. O erro está no intervalo entre **olhar** e **pegar**. Se pegar fosse a mesma mão que olha, só um teria pago.

```animacao
ultimo-pastel-cs
```

## Vender o que não existe

Uma corrida de verdade falha às vezes, o que é péssimo para ensinar. Vamos forçar o azar com um `Barrier`, uma largada que só libera quando os dois chegaram:

```csharp pastel.cs
int pasteis = 1;
int vendidos = 0;
using Barrier largada = new(2);

await Task.WhenAll(Task.Run(Comprar), Task.Run(Comprar));

Console.WriteLine($"vendidos: {vendidos}, na bandeja: {pasteis}");

void Comprar()
{
    if (pasteis > 0)
    {
        largada.SignalAndWait();
        Interlocked.Decrement(ref pasteis);
        Interlocked.Increment(ref vendidos);
    }
}
```

```bash
dotnet run pastel.cs
```

```text saída
vendidos: 2, na bandeja: -1
```

Os dois passaram pelo `if` com um pastel na bandeja. Depois, cada um tirou um, e a bandeja ficou com **menos um**.

As contas foram feitas com [Interlocked](/conceitos/interlocked-e-volatile-em-csharp), que é seguro. Não adiantou: o problema não está na conta, e sim entre a **pergunta** e a **ação**.

## Os dois formatos

Quase toda corrida tem uma destas formas:

| Forma | Exemplo | O que acontece |
| --- | --- | --- |
| Ler, mudar, gravar | `total = total + 1` | Um grava por cima do outro |
| Conferir, depois agir | `if (tem) tirar()` | A conferência envelheceu |

Até `total++` são três passos, como você viu nas [coleções para várias threads](/conceitos/colecoes-para-varias-threads-em-csharp).

Com `await` é igual, e mais traiçoeiro. Entre a linha de cima e a de baixo, passa muito tempo:

```csharp saldo.cs
decimal saldo = 100m;

await Task.WhenAll(SacarAsync(80m, 50), SacarAsync(80m, 150));

Console.WriteLine($"saldo final: {saldo:N2}");

async Task SacarAsync(decimal valor, int ms)
{
    if (saldo >= valor)
    {
        await Task.Delay(ms);
        saldo -= valor;
        Console.WriteLine($"saquei {valor:N2}");
    }
}
```

```bash
dotnet run saldo.cs
```

```text saída
saquei 80,00
saquei 80,00
saldo final: -60,00
```

Dois saques de 80 de uma conta com 100. O `Delay` faz o papel do banco respondendo.

## Saída 1: não dividir

A corrida precisa de três coisas ao mesmo tempo: dado **dividido**, que **muda**, em **várias threads**. Tire uma, e ela acaba.

```csharp
// dividido: todos escrevem na mesma variável
decimal total = 0;
Parallel.ForEach(pedidos, p => total += p.Valor);

// cada um devolve o seu, e um só junta
decimal soma = pedidos.AsParallel().Sum(p => p.Valor);
```

Variáveis locais são só suas. Objetos [imutáveis](/conceitos/colecoes-imutaveis-e-congeladas-em-csharp) podem ser lidos por mil threads. Em uma API, cada pedido tem os seus objetos. O perigo mora no que é `static` e no que é [singleton](/conceitos/tempo-de-vida-singleton-scoped-e-transient-no-aspnet).

## Saída 2: fazer de um passo só

Quando o dado precisa ser dividido, junte a pergunta e a ação em algo que ninguém interrompe:

```csharp certo.cs
int pasteis = 1;
int vendidos = 0;
Lock bandeja = new();

Task[] fregueses = [.. Enumerable.Range(1, 50).Select(_ => Task.Run(Comprar))];
await Task.WhenAll(fregueses);

Console.WriteLine($"vendidos: {vendidos}, na bandeja: {pasteis}");

void Comprar()
{
    lock (bandeja)
    {
        if (pasteis > 0)
        {
            pasteis--;
            vendidos++;
        }
    }
}
```

```bash
dotnet run certo.cs
```

```text saída
vendidos: 1, na bandeja: 0
```

Cinquenta fregueses, um pastel, uma venda. O [lock](/conceitos/lock-monitor-e-o-tipo-lock-no-dotnet) deixa entrar um por vez, e a pergunta nunca envelhece.

| Ferramenta | Serve para |
| --- | --- |
| `lock` | Vários passos curtos, sem `await` |
| [SemaphoreSlim](/conceitos/semaphoreslim-mutex-e-readerwriterlockslim-no-dotnet) | Passos com `await` dentro |
| [Interlocked](/conceitos/interlocked-e-volatile-em-csharp) | Uma conta só, em um número |
| Coleções concorrentes | Dicionários e filas |
| [Channel](/conceitos/channels-a-esteira-entre-tarefas-no-dotnet) | Passar o trabalho a um único dono |

## Saída 3: quando são dois servidores

Nada disso vale entre **máquinas**. Se a API roda em três cópias, cada uma tem o seu `lock`, e uma não sabe da outra. Quem decide, então, é o lugar que todos dividem, o banco:

```sql
UPDATE estoque SET quantidade = quantidade - 1
WHERE produto = 7 AND quantidade > 0;
```

Pergunta e ação em um comando só. Se ele alterou zero linhas, o pastel acabou. Outro caminho é a [concorrência otimista](/conceitos/concorrencia-otimista-no-ef-core).

## Como desconfiar

```ramos
É corrida?
O resultado muda sem mudar a entrada -> Provavelmente
Só falha com muito movimento -> Provavelmente
Some quando ponho Console.WriteLine ou o depurador -> Quase certo. Eles mudam o ritmo
Falha sempre no mesmo lugar -> Deve ser um defeito comum
```

> [!nao] Testar corrida
>
> Um teste comum passa por sorte. Force o azar, como fizemos com o `Barrier`, ou repita com muitas tarefas ao mesmo tempo. Ainda assim, passar não prova nada. Ler o código à procura de dado dividido rende mais.

> [!atencao] "É só um contador"
>
> Um contador de visitas errado não machuca ninguém. O mesmo `++` em número de pedido gera dois pedidos com o número 813. Número único quem dá é o banco, e não uma variável `static`.
