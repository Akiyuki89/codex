> [!definicao]
>
> São **quatro ferramentas** oficiais, de linha de comando, que se ligam a um programa .NET **já rodando**. Não precisam de código novo, nem de reiniciar. Cada uma responde a uma pergunta diferente sobre o doente.

> [!analogia] O pronto-socorro
>
> Primeiro, **pulso e temperatura**: dez segundos, e já se sabe se é grave. Depois, conforme a suspeita, o exame certo. Dói ao andar? Um **filme** da pessoa andando. Está inchando? Uma **balança** que diz onde. Caso raro? A **tomografia** completa, cara e pesada. Ninguém começa pela tomografia.

```animacao
pronto-socorro-cs
```

## Um paciente

Esta API tem dois problemas, de propósito:

```csharp Program.cs
using System.Security.Cryptography;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();

app.MapGet("/recibo/{id:int}", (int id) => { Historico.Guardar(new Recibo(id)); return "ok"; });
app.MapGet("/senha", () => Carimbo.Calcular());
app.Run();

record Recibo(int Id) { public byte[] Papel { get; } = new byte[20_000]; }

static class Historico                       // problema 1: uma lista que só cresce
{
    static readonly List<Recibo> todos = [];
    public static void Guardar(Recibo r) { lock (todos) todos.Add(r); }
}

static class Carimbo                         // problema 2: conta pesada a cada pedido
{
    public static string Calcular()
    {
        var b = new byte[32];
        for (var i = 0; i < 400_000; i++) b = SHA256.HashData(b);
        return Convert.ToHexString(b)[..8];
    }
}
```

```bash terminal
dotnet tool install --global dotnet-counters    # e dotnet-trace, dotnet-gcdump, dotnet-dump
```

## 1. Os sinais vitais

```bash
PID=$(pgrep -nx Lavanderia)
(for vez in 1 2 3 4 5; do sleep 1; curl -s "localhost:5000/recibo/[1-1000]" > /dev/null; done) &
dotnet-counters collect -p $PID --duration 00:00:07 --format csv -o sinais.csv > /dev/null
grep working_set sinais.csv | awk -F, '{ printf "%s  %d MB\n", $1, $5 / 1000000 }'
```

```text saída
01/01/2027 19:43:29  80 MB
01/01/2027 19:43:30  100 MB
01/01/2027 19:43:31  127 MB
01/01/2027 19:43:32  149 MB
01/01/2027 19:43:33  172 MB
01/01/2027 19:43:34  194 MB
01/01/2027 19:43:35  194 MB
```

Com `dotnet-counters monitor -p $PID`, os números ficam na tela, mudando a cada segundo. Memória que sobe e **não desce** depois da coleta de lixo é o primeiro sinal de vazamento.

## 2. O que ocupa a memória

```bash
PID=$(pgrep -nx Lavanderia)
curl -s "localhost:5000/recibo/[1-3000]" > /dev/null
dotnet-gcdump collect -p $PID -o foto.gcdump > /dev/null
dotnet-gcdump report foto.gcdump | grep -E 'Object Bytes|3,000'
```

```text saída
   Object Bytes     Count  Type
         20,024     3,000  System.Byte[] (Bytes > 10K)  [System.Private.CoreLib.dll]
             32     3,000  Recibo  [Lavanderia.dll]
```

Três mil recibos de 32 bytes, e três mil papéis de 20 mil bytes cada: 60 MB. Um para cada pedido, e nenhum foi embora. Com o **nome** da classe, procurar quem segura a lista no código leva um minuto.

## 3. Onde o tempo vai

```bash
PID=$(pgrep -nx Lavanderia)
(for i in $(seq 30); do curl -s localhost:5000/senha > /dev/null; done) &
sleep 1; dotnet-trace collect -p $PID --duration 00:00:03 -o filme.nettrace > /dev/null 2>&1
dotnet-trace report filme.nettrace topN -n 60 --inclusive | grep -E 'Inclusive|Lavanderia|SHA256'
```

```text saída
Top 60 Functions (Inclusive)                                                  Inclusive           Exclusive           
14. Lavanderia!Program.<Main>$(class System.String[])                         9.09%               0%                  
42. SHA256.HashData(unsigned int8[])                                          8.78%               8.78%               
43. Lavanderia!Carimbo.Calcular()                                             8.78%               0%                  
44. Lavanderia!Program+<>c.<<Main>$>b__0_1()                                  8.78%               0%                  
```

A porcentagem é dividida entre **todas** as threads, também as que só esperam. Eram onze, e cada uma valia 9,09%. Então 8,8% no `Carimbo.Calcular` quer dizer uma thread ocupada **quase o tempo todo** com ele. E, lá dentro, quem gasta é o `SHA256`.

Abra o mesmo arquivo no Visual Studio ou no site **Speedscope**, com `--format Speedscope`, e ele vira um desenho em camadas.

## 4. A foto completa

```bash trecho
dotnet-dump collect -p $PID
dotnet-dump analyze core_20270101_101500
> clrstack -all        # o que cada thread está fazendo
> dumpheap -stat       # objetos por tipo
> syncblk              # quem está esperando por quem
```

Serve para programa **travado**, e para estudar com calma em outra máquina.

## Qual usar

| Sintoma | Comece por |
| --- | --- |
| "Está estranho" | `counters` |
| Processador em 100% | `trace` |
| Memória subindo | `gcdump`, **dois**, com minutos entre eles, e compare |
| Parou de responder | `dump`, e `clrstack -all` |

> [!nao] Em container
>
> As imagens enxutas não têm as ferramentas. Use o **dotnet-monitor** ao lado, que oferece os mesmos exames por HTTP, ou um container de depuração na mesma rede de processos.

> [!atencao] Uma foto tem tudo
>
> O `dump` copia a memória **inteira**: senhas, tokens, dados de clientes. Guarde em lugar protegido, apague depois, e jamais anexe a uma conversa pública. Ele também **congela** o programa por alguns segundos.
