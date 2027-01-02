> [!definicao]
>
> **Desempenho** aqui não é palpite. Há um programa, o `Medir`, que enche o banco com 30 lojas e **300 mil pedidos**, e solta 32 clientes que pedem sem parar. Cada mudança foi medida antes e depois.

> [!analogia] A balança da feira
>
> Quem diz "acho que emagreci" muda de roupa. Quem sobe na **balança** toda segunda, no mesmo horário, sabe o que funcionou. E muda **uma** coisa por semana, para saber qual foi.

```animacao
balanca-da-segunda-cs
```

## A página mais olhada

Todo mundo abre a lista de vagas. Poucos reservam. Três versões da mesma resposta:

```text 32 clientes sem parar, 5 segundos cada
versão                  SQL por pedido   pedidos/s   metade até    99% até
conta um por um                    391          19   2.205,1 ms 2.449,0 ms
uma consulta                         1       1.880       6,3 ms    80,0 ms
com cache de 1 s                     1     136.182       0,1 ms     1,5 ms
```

### A primeira: conta um por um

```csharp Medir/MedirVagas.cs (a versão ingênua)
foreach (var u in await db.Unidades.OrderBy(u => u.Id).ToListAsync(c))
{
    List<Horario> horarios = [];
    foreach (var v in await db.Vagas.Where(v => v.Unidade == u.Id && v.Janela >= de && v.Janela < ate).OrderBy(v => v.Janela).ToListAsync(c))
    {
        var ocupadas = await db.Pedidos.CountAsync(p => p.Unidade == u.Id && p.Janela == v.Janela
            && (p.Estado == Estado.Reservado || p.Estado == Estado.Lavando), c);
        horarios.Add(new(Agenda.Hora(v.Janela), v.Capacidade - ocupadas));
    }
    todas.Add(new(u.Id, u.Nome, horarios));
}
```

Parece inocente. Uma consulta para as lojas, uma para os horários de **cada** loja, e uma para **cada** horário: 1 + 30 + 360. São 391 idas ao banco para uma página.

### A segunda: uma consulta

```csharp Infra/VagasNoBanco.cs (parte)
var (de, ate) = Agenda.Dia(dia);
var linhas = await db.Vagas
    .Where(v => v.Janela >= de && v.Janela < ate)
    .Join(db.Unidades, v => v.Unidade, u => u.Id, (v, u) => new { u.Id, u.Nome, v.Janela, Livres = v.Capacidade - v.Ocupadas })
    .OrderBy(x => x.Id).ThenBy(x => x.Janela)
    .ToListAsync(c);
```

Uma junção, só as colunas usadas, e o número de ocupadas **já pronto** na linha da vaga. Ele é mantido pela própria reserva. Cem vezes mais, sem nenhum truque.

### A terceira: um segundo de cache

`Expire(TimeSpan.FromSeconds(1))`, e o banco responde **uma** vez por segundo para cada dia, não importa quantos olhem.

O preço: a vaga que você vê pode ter **até um segundo** de atraso. Pode, porque a tela não decide nada. Quem decide é o comando da reserva, e ele nunca usa cache.

## A ordem de dois comandos

Na reserva há dois trabalhos: gravar o pedido e ocupar a vaga. Qual vem antes?

```text 32 clientes reservando sem parar
ordem                       horários  reservas/s   metade até    99% até
a linha disputada antes        um só         553      30,3 ms   289,1 ms
a linha disputada antes       vários       3.181       5,6 ms    54,5 ms
a linha disputada depois       um só       1.484      10,3 ms    92,8 ms
a linha disputada depois      vários       3.341       5,3 ms    52,7 ms
```

Com **todos no mesmo horário**, trancar a vaga antes segura a fila inteira enquanto o pedido é gravado. Trancá-la por último deixa a porta fechada por muito menos tempo.

Com os clientes espalhados em horários diferentes, a ordem quase não importa: ninguém espera ninguém. A diferença entre as duas linhas "vários" mudou de lado entre uma rodada e outra.

Nenhuma linha de SQL mudou. Só a **ordem**.

## O índice que guarda pouco

A tela do atendente lista os pedidos em andamento da loja:

```text o plano do PostgreSQL
-- sem o índice
   ->  Parallel Seq Scan on "Pedidos" (actual rows=33 loops=3)
   Rows Removed by Filter: 99967
   Execution Time: 8.442 ms
   Buffers: shared hit=4449
-- com o índice parcial, de 256 kB
   ->  Index Scan using "IX_Pedidos_Unidade_Janela" on "Pedidos" (actual rows=50 loops=1)
   Execution Time: 0.038 ms
   Buffers: shared hit=52
```

Sem o índice, o banco leu a tabela inteira e jogou fora cem mil linhas em cada um dos três ajudantes. Com ele, foi direto aos cinquenta.

E o índice é **parcial**: só tem os pedidos em andamento, três mil de trezentos mil. Ocupa 256 kB, e cabe na memória para sempre.

## Como o medidor funciona

```csharp Medir/Carga.cs (parte)
// `juntos` clientes repetem a ação sem parar; o primeiro segundo é aquecimento e não conta
public static async Task<(double PorSegundo, double P50, double P99)> MedirAsync(int juntos, int segundos, Func<int, Task> acao)
{
    await SoltarAsync(juntos, 1, acao);
    var tempos = await SoltarAsync(juntos, segundos, acao);
    tempos.Sort();
    return (tempos.Count / (double)segundos, tempos[tempos.Count / 2], tempos[(int)(tempos.Count * 0.99)]);
}
```

O primeiro segundo é jogado fora: é quando o .NET ainda está traduzindo o código e abrindo conexões.

"99% até" é o que sente a pessoa mais azarada em cada cem. A média esconde essa pessoa.

## O que estes números não dizem

- O cliente, a API e o banco estavam na **mesma máquina**, disputando o processador.
- Não houve rede de verdade, que costuma ser a maior parte da espera.
- O banco estava sem a garantia de gravação em disco, o `fsync`. As reservas por segundo serão **menores** no seu servidor.
- Cinco segundos não mostram o que acontece em uma hora.

A **proporção** entre as versões é o que se leva daqui. Os valores, meça os seus.

> [!nao] Onde parar?
>
> Com dez máquinas em cada uma das trinta lojas, um mês inteiro tem 108 mil vagas. No pior caso medido, elas se encheriam em pouco mais de um minuto. Paramos ali. Otimizar além do que alguém precisa é hobby, e custa código mais difícil.

> [!atencao] Cache no lugar errado
>
> Guardar a resposta de `/pedidos/{id}` daria ótimos números, e mostraria o pedido de uma pessoa a outra. Só se põe em cache comum o que é **igual para todos**.
