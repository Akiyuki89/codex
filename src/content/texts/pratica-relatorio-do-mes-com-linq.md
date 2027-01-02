> [!definicao]
>
> Nesta prática você produz o **relatório do mês** da lavanderia: total, melhores clientes, serviços mais vendidos e movimento por semana. Tudo sai de uma lista de vendas, com os métodos do módulo.

> [!analogia] A caixa de sapatos
>
> No último dia do mês, Rute vira na mesa uma **caixa de sapatos** com todos os recibos. O contador não pergunta "como estão os recibos?". Ele traz uma folha com **quatro perguntas**, e para cada uma a Rute arruma os papéis de um jeito: por cliente, por serviço, por semana. Os recibos são os mesmos. E, antes de entregar a folha, ela confere: a soma dos montes tem de dar o total da caixa.

```animacao
caixa-de-sapatos-do-mes-cs
```

## As perguntas

1. Quanto entrou no mês, em quantos pedidos, e qual o valor médio?
2. Quem são os **três** clientes que mais gastaram?
3. Quanto rendeu cada serviço, e que parte do total isso é?
4. Como foi cada semana, **inclusive** as paradas?

## O programa

```csharp relatorio.cs
Venda[] caixaDeSapatos =
[
    new(new(2026, 12, 30), "Ana", "lavar", 60m),
    new(new(2027, 1, 4), "Célia", "lavar", 38m),
    new(new(2027, 1, 5), "Beto", "passar", 12m),
    new(new(2027, 1, 6), "Célia", "passar", 20m),
    new(new(2027, 1, 19), "Ana", "lavar", 45m),
    new(new(2027, 1, 20), "Davi", "costura", 30m),
    new(new(2027, 1, 21), "Célia", "costura", 15m),
    new(new(2027, 1, 27), "Beto", "lavar", 40m)
];

DateOnly mes = new(2027, 1, 1);

// filtra uma vez, e guarda
List<Venda> vendas = caixaDeSapatos
    .Where(v => v.Dia >= mes && v.Dia < mes.AddMonths(1))
    .ToList();

if (vendas.Count == 0)
{
    Console.WriteLine("Nenhuma venda no mês");
    return;
}

// 1. o total
decimal total = vendas.Sum(v => v.Valor);
Console.WriteLine($"{mes:MMMM 'de' yyyy}: R$ {total:N2} em {vendas.Count} vendas, média {vendas.Average(v => v.Valor):N2}");

// 2. melhores clientes
Console.WriteLine("\nMelhores clientes");
var melhores = vendas
    .GroupBy(v => v.Cliente)
    .Select(g => new { Cliente = g.Key, Total = g.Sum(v => v.Valor), Vezes = g.Count() })
    .OrderByDescending(x => x.Total)
    .ThenBy(x => x.Cliente)
    .Take(3);

foreach (var (posicao, c) in melhores.Index())
    Console.WriteLine($"  {posicao + 1}. {c.Cliente,-6} {c.Total,7:N2}  ({c.Vezes}x)");

// 3. por serviço
Console.WriteLine("\nServiços");
var servicos = vendas
    .AggregateBy(v => v.Servico, 0m, (soma, v) => soma + v.Valor)
    .OrderByDescending(par => par.Value)
    .ToList();

foreach ((string servico, decimal valor) in servicos)
    Console.WriteLine($"  {servico,-8} {valor,7:N2}  {valor / total,6:P1}");

// 4. por semana, com as paradas
Console.WriteLine("\nSemanas");
var porSemana = vendas.ToLookup(v => (v.Dia.Day - 1) / 7);

foreach (int s in Enumerable.Range(0, 5))
{
    decimal soma = porSemana[s].Sum(v => v.Valor);
    Console.WriteLine($"  {s * 7 + 1,2} a {Math.Min(s * 7 + 7, 31),2}  {soma,7:N2}  {new string('#', (int)(soma / 10))}");
}

// conferência
Console.WriteLine($"\nConfere? {servicos.Sum(s => s.Value) == total}");

record Venda(DateOnly Dia, string Cliente, string Servico, decimal Valor);
```

```bash
dotnet run relatorio.cs
```

```text saída
janeiro de 2027: R$ 200,00 em 7 vendas, média 28,57

Melhores clientes
  1. Célia    73,00  (3x)
  2. Beto     52,00  (2x)
  3. Ana      45,00  (1x)

Serviços
  lavar     123,00   61,5%
  costura    45,00   22,5%
  passar     32,00   16,0%

Semanas
   1 a  7    70,00  #######
   8 a 14     0,00  
  15 a 21    90,00  #########
  22 a 28    40,00  ####
  29 a 31     0,00  

Confere? True
```

## Ler o que importa

**O filtro do mês** usa "maior ou igual ao dia 1" e "**menor** que o dia 1 do mês seguinte". Assim não é preciso saber se o mês tem 28, 30 ou 31 dias. O recibo de 30 de dezembro, que estava na caixa por engano, ficou de fora.

**O ToList** vem logo depois. As quatro perguntas leem a mesma lista pronta, e o filtro roda uma vez só.

**Os melhores clientes** seguem uma receita que você vai repetir muito:

**Agrupar, resumir, ordenar, cortar**

```fluxo
GroupBy | Um monte por cliente
Select | De cada monte, só os números
OrderByDescending | O maior em cima
Take | Os três primeiros
```

O `ThenBy` por nome é o desempate. Sem ele, dois clientes com o mesmo valor ficam na ordem em que apareceram, e o relatório muda se a caixa for virada de outro jeito.

**As semanas** partem de `Enumerable.Range(0, 5)`, e não das vendas. Se partissem das vendas, a semana sem movimento **sumiria** do relatório. O `ToLookup` devolve um monte vazio para quem não existe, e a soma de um monte vazio é zero.

**A conferência** no fim compara as partes com o todo. Custa uma linha, e pega o dia em que alguém filtrar um serviço por engano.

## Para você fazer

1. Acrescente o **melhor dia** do mês, com `MaxBy`.
2. Mostre, para cada cliente, o **serviço preferido**. Dica: um `GroupBy` dentro do outro, ou a chave com dois dados.
3. Compare com o mês anterior: quanto subiu ou desceu, em porcentagem. Cuidado com a divisão por zero.
4. Leia as vendas de um arquivo, com o que vem em [XML e CSV](/conceitos/xml-e-csv-em-csharp).

> [!nao] Quando vier o banco
>
> Com o EF Core, estas consultas ficam quase iguais, e quem soma passa a ser o banco. Agrupar e somar lá e trazer vinte linhas é muito melhor do que trazer quarenta mil e somar aqui.

> [!atencao] Relatório que divide por zero
>
> `valor / total` com total zero derruba o programa, e isso acontece no primeiro dia do mês, com todo mundo olhando. Por isso a saída antecipada com `vendas.Count == 0` vem antes de qualquer conta.
