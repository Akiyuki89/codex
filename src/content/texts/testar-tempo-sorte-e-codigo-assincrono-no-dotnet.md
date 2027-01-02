> [!definicao]
>
> Três coisas tornam um teste **instável**, daqueles que falham às vezes: o **relógio**, o **sorteio** e a **espera**. O remédio é o mesmo para as três: quem manda nelas é o teste.

> [!analogia] O relógio do teatro
>
> Na peça, a cena se passa à meia-noite. Ninguém espera dar meia-noite: a contrarregra **gira o ponteiro**. Dois atos depois, gira de novo, e passaram-se três dias em um segundo. Se a peça dependesse do relógio da parede da rua, só daria certo em um horário.

```animacao
relogio-do-teatro-cs
```

## O teste que falha à noite

```csharp trecho
public bool Aberta() => DateTime.Now.Hour is >= 8 and < 18;   // como testar "fechada"?
```

Esse teste passa de dia e falha quando o servidor roda às 22h. A saída é **receber** o relógio. O .NET tem um tipo para isso, o `TimeProvider`:

```csharp Loja.cs
public class Loja(TimeProvider relogio)
{
    public bool Aberta => relogio.GetLocalNow().Hour is >= 8 and < 18;
}

public class Cupom(TimeProvider relogio, TimeSpan validade)
{
    readonly DateTimeOffset nasceu = relogio.GetUtcNow();
    public bool Vale => relogio.GetUtcNow() - nasceu < validade;
}

public class Lembrete(TimeProvider relogio)
{
    public int Enviados { get; private set; }

    public async Task RodarAsync(CancellationToken cancelar)
    {
        using var aCadaHora = new PeriodicTimer(TimeSpan.FromHours(1), relogio);
        while (await aCadaHora.WaitForNextTickAsync(cancelar)) Enviados++;
    }
}
```

```csharp RelogioTestes.cs
using Microsoft.Extensions.Time.Testing;

public class RelogioTestes
{
    readonly FakeTimeProvider relogio = new(new DateTimeOffset(2027, 1, 11, 17, 59, 0, TimeSpan.Zero));

    [Fact]
    public void Fecha_as_seis()
    {
        var loja = new Loja(relogio);
        Assert.True(loja.Aberta);
        relogio.Advance(TimeSpan.FromMinutes(1));
        Assert.False(loja.Aberta);
    }

    [Fact]
    public void Cupom_vence_em_trinta_dias()
    {
        var cupom = new Cupom(relogio, TimeSpan.FromDays(30));
        relogio.Advance(TimeSpan.FromDays(30) - TimeSpan.FromSeconds(1));
        Assert.True(cupom.Vale);
        relogio.Advance(TimeSpan.FromSeconds(1));
        Assert.False(cupom.Vale);
    }

    [Fact]
    public async Task Tres_horas_tres_lembretes()
    {
        using var parar = new CancellationTokenSource();
        var lembrete = new Lembrete(relogio);
        var rodando = lembrete.RodarAsync(parar.Token);

        for (var i = 1; i <= 3; i++)
        {
            relogio.Advance(TimeSpan.FromHours(1));
            await Esperar.Ate(() => lembrete.Enviados == i);
        }

        parar.Cancel();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => rodando);
    }
}

static class Esperar
{
    public static async Task Ate(Func<bool> condicao)
    {
        using var limite = new CancellationTokenSource(TimeSpan.FromSeconds(5));
        while (!condicao()) await Task.Delay(5, limite.Token);
    }
}
```

O resultado:

```text saída
passed RelogioTestes.Cupom_vence_em_trinta_dias
passed RelogioTestes.Fecha_as_seis
passed RelogioTestes.Tres_horas_tres_lembretes
Test run summary: Passed!
  total: 3
  failed: 0
  succeeded: 3
  duration: 440ms
```

Trinta dias e três horas passaram no relógio de mentira. Veja em `duration` quanto durou de verdade. Em produção, registre `TimeProvider.System`, e o código é o mesmo.

## Sorteio

- **Receba** um `Random`. No teste, `new Random(42)` dá sempre a mesma sequência **na mesma versão do .NET**.
- Melhor ainda: confira o que vale para **qualquer** sorte. "O código tem seis dígitos", "a soma das parcelas é igual ao total".
- Para pegar casos que você não imaginou, a biblioteca **CsCheck** gera centenas de entradas e procura a menor que quebra.

## Código assíncrono

```csharp trecho
[Fact] public async Task Certo() => Assert.Equal(3, await ContarAsync());
[Fact] public async void Errado() { … }          // async void: nunca
[Fact] public void Trava() => ContarAsync().Wait();  // nunca
```

Passe também `TestContext.Current.CancellationToken` para o que aceita cancelamento. Assim, cancelar a rodada para os testes longos.

## Esperar por uma condição

`Thread.Sleep(500)` aposta que meio segundo basta. Na sua máquina, sobra; no servidor cheio, falta. O `Esperar.Ate` acima confere a cada instante e desiste com um limite: rápido quando dá certo, e claro quando não dá.

> [!nao] O teste que falha às vezes
>
> A tentação é rodar de novo até ficar verde. Em um mês, ninguém acredita em teste nenhum. Conserte ou tire, no mesmo dia. Quase sempre é relógio, ordem ou estado dividido entre testes.

> [!atencao] O fuso também
>
> O seu computador está em São Paulo, e o servidor de testes, em UTC. Um `GetLocalNow` muda de resultado. O `FakeTimeProvider` aceita um fuso com `SetLocalTimeZone`, e assim o teste vale nos dois.
