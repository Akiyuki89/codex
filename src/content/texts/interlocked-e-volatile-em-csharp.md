> [!definicao]
>
> Uma operação é **atômica** quando acontece inteira ou não acontece: ninguém vê o meio. **Interlocked** faz contas atômicas com um número, sem [lock](/conceitos/lock-monitor-e-o-tipo-lock-no-dotnet). **volatile** avisa que um valor pode ser mudado por outra thread e precisa ser lido de novo a cada vez.

> [!analogia] O contador da porta do show
>
> O segurança tem na mão um **contador de botão**. Um clique, mais uma pessoa. O número anda sozinho, e não dá para clicar pela metade. Se em vez disso ele lesse um número no papel, somasse de cabeça e escrevesse de volta, dois seguranças se atrapalhariam. Já o **volatile** é outra história: é o segurança que decorou "ainda há vagas" às oito horas e não olha mais para a placa. Alguém precisa dizer a ele: **olhe de novo** antes de cada pessoa.

```animacao
contador-da-porta-do-show-cs
```

## Contar

```csharp show.cs
int noPapel = 0, noBotao = 0;

Parallel.For(0, 1_000_000, _ =>
{
    noPapel++;
    Interlocked.Increment(ref noBotao);
});

Console.WriteLine($"no papel deu 1.000.000? {noPapel == 1_000_000}");
Console.WriteLine($"no botão: {noBotao}");
```

```bash
dotnet run show.cs
```

```text saída
no papel deu 1.000.000? False
no botão: 1000000
```

O `++` são três passos, e as threads se atropelam. O `Increment` é uma ordem única do processador. O `ref` é necessário porque ele altera a variável no lugar, como visto em [ref, out e in](/conceitos/ref-out-e-in-em-csharp).

| Método | O que faz | Devolve |
| --- | --- | --- |
| `Increment`, `Decrement` | Soma ou tira 1 | O valor **novo** |
| `Add` | Soma um número | O valor **novo** |
| `Exchange` | Troca pelo que você mandar | O valor **antigo** |
| `CompareExchange` | Troca **se** ainda for o esperado | O valor **antigo** |

Use o valor devolvido. `Interlocked.Increment(ref n); Console.WriteLine(n);` tem um furo: entre as duas linhas, outro pode ter somado.

## Só o primeiro

`Exchange` resolve bem o "faça isto uma vez só", mesmo com vários chegando juntos:

```csharp primeiro.cs
int jaAbriu = 0, vezes = 0;

Parallel.For(0, 50, _ =>
{
    if (Interlocked.Exchange(ref jaAbriu, 1) == 0)
    {
        vezes++;
    }
});

Console.WriteLine($"a loja foi aberta {vezes} vez");
```

```bash
dotnet run primeiro.cs
```

```text saída
a loja foi aberta 1 vez
```

Todos gravam 1, e só quem recebeu de volta o 0 é o primeiro.

## Comparar e trocar

E se a conta for outra, como guardar o maior peso do dia? `CompareExchange` tenta, confere e tenta de novo:

```csharp maior.cs
int recorde = 0;

Parallel.For(1, 100_001, peso =>
{
    int visto = Volatile.Read(ref recorde);

    while (peso > visto)
    {
        int antes = Interlocked.CompareExchange(ref recorde, peso, visto);
        if (antes == visto) break;
        visto = antes;
    }
});

Console.WriteLine($"recorde: {recorde}");
```

```bash
dotnet run maior.cs
```

```text saída
recorde: 100000
```

Leia assim: "ponha `peso`, **se** ainda estiver lá o que eu vi". Se alguém mudou no meio, a resposta vem diferente, e a volta se repete com o valor atual. É a mesma ideia da [concorrência otimista](/conceitos/concorrencia-otimista-no-ef-core) do banco.

## A placa que ninguém relê

Agora o `volatile`. Uma thread gira enquanto a placa não mudar. A outra muda a placa. O que pode dar errado?

```csharp placa.cs
Thread a = new(() => { while (!Placa.FechouComum) { } }) { IsBackground = true };
Thread b = new(() => { while (!Placa.FechouVolatil) { } }) { IsBackground = true };
a.Start();
b.Start();

Thread.Sleep(500);
Placa.FechouComum = true;
Placa.FechouVolatil = true;

Console.WriteLine($"comum: percebeu em 1 s? {a.Join(1000)}");
Console.WriteLine($"volatile: percebeu em 1 s? {b.Join(1000)}");

static class Placa
{
    public static bool FechouComum;
    public static volatile bool FechouVolatil;
}
```

```bash
dotnet run -c Release placa.cs
```

```text saída
comum: percebeu em 1 s? False
volatile: percebeu em 1 s? True
```

A primeira **nunca** percebeu. O [JIT](/conceitos/jit-em-camadas-e-pgo-dinamico-no-dotnet), ao caprichar no laço, notou que nada ali dentro muda a variável. Leu uma vez, guardou no processador e não voltou à memória. Com uma thread só, essa economia seria correta.

Sem o `-c Release`, na nossa máquina, o laço comum percebeu. É o pior tipo de defeito: funciona em quem programa e trava no servidor.

Há três maneiras de pedir a releitura:

| Forma | Onde |
| --- | --- |
| `volatile` no campo | Todo acesso fica assim |
| `Volatile.Read` e `Volatile.Write` | Só naquele acesso |
| Dentro de um `lock` ou `Interlocked` | Já vem incluído |

Para mandar um laço parar, não invente a sua placa. Use um [CancellationToken](/conceitos/cancelar-com-cancellationtoken-no-dotnet), que já cuida disso.

## Os limites

`volatile` **não** torna o `++` seguro: ele garante a leitura nova, e não os três passos juntos. E `Interlocked` cuida de **uma** variável. Se saldo e número de vendas precisam combinar, é caso de `lock`.

Também não existe `Interlocked` para `decimal`, que é grande demais. Para somar dinheiro entre threads, use `lock`, ou deixe cada uma com o seu subtotal, como em [Parallel](/conceitos/parallel-e-plinq-no-dotnet).

```ramos
Preciso de qual?
Um contador de números inteiros -> Interlocked.Increment
Um sinal de "pare" -> CancellationToken
Fazer algo só uma vez -> Lazy. Ou Exchange, se quiser mais controle
Dois valores que andam juntos -> lock
Somar decimal -> lock ou subtotais
```

> [!nao] Lazy para criar uma vez só
>
> `Lazy<Tabela> tabela = new(() => CarregarTabela());` só carrega no primeiro uso de `tabela.Value`, e uma vez só, mesmo com várias threads. É mais claro do que montar isso à mão.

> [!atencao] Código sem trancas é para poucos
>
> Filas e listas feitas só com `CompareExchange` parecem elegantes e escondem erros que aparecem uma vez por mês. As [coleções concorrentes](/conceitos/colecoes-para-varias-threads-em-csharp) do .NET foram escritas e testadas por especialistas. Use as prontas.
