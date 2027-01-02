> [!definicao]
>
> **Aberto e fechado** quer dizer: dá para **acrescentar** comportamento sem **alterar** o código que já funciona. O caso novo entra como uma peça nova, e as antigas nem ficam sabendo.

> [!analogia] A régua de tomadas
>
> Comprou um abajur? Você **encaixa na tomada**. Ninguém quebra a parede para puxar um fio do quadro. A parede está **fechada**, e a casa está **aberta** a qualquer aparelho com aquele plugue. Sem tomadas, cada abajur seria uma obra, com risco de apagar a geladeira.

```animacao
regua-de-tomadas-cs
```

## A parede quebrada a cada promoção

```csharp trecho
decimal Desconto(Pedido p, string cupom) => cupom switch
{
    "PRIMEIRA" => p.Total * 0.20m,
    "QUARTA"   => p.Quando.DayOfWeek == DayOfWeek.Wednesday ? 10m : 0m,
    // toda semana, mais uma linha aqui, no meio das outras
};
```

Enquanto são dois casos de uma linha, esse `switch` está **ótimo**. Fica ruim quando as regras crescem, precisam de banco ou são feitas por pessoas diferentes.

## Com tomadas

```csharp descontos.cs
List<IDesconto> tomadas = [new PrimeiraLavagem(), new QuartaFeira()];

var pedido = new Pedido(Total: 100m, Quando: new DateOnly(2027, 1, 13), PrimeiroDoCliente: true, Quilos: 25m);
Mostrar();

tomadas.Add(new Atacado());   // a novidade da semana
Mostrar();

void Mostrar()
{
    var melhor = tomadas.Select(d => (d.Nome, Valor: d.Calcular(pedido))).MaxBy(x => x.Valor);
    Console.WriteLine($"{tomadas.Count} regras: {melhor.Nome}, menos R$ {melhor.Valor:0.00}");
}

record Pedido(decimal Total, DateOnly Quando, bool PrimeiroDoCliente, decimal Quilos);

interface IDesconto { string Nome { get; } decimal Calcular(Pedido p); }

class PrimeiraLavagem : IDesconto
{
    public string Nome => "primeira lavagem";
    public decimal Calcular(Pedido p) => p.PrimeiroDoCliente ? p.Total * 0.20m : 0m;
}

class QuartaFeira : IDesconto
{
    public string Nome => "quarta-feira";
    public decimal Calcular(Pedido p) => p.Quando.DayOfWeek == DayOfWeek.Wednesday ? 10m : 0m;
}

class Atacado : IDesconto   // arquivo novo; nenhum antigo foi aberto
{
    public string Nome => "atacado";
    public decimal Calcular(Pedido p) => p.Quilos >= 20 ? p.Total * 0.25m : 0m;
}
```

```bash
dotnet run descontos.cs
```

```text saída
2 regras: primeira lavagem, menos R$ 20,00
3 regras: atacado, menos R$ 25,00
```

A conta de escolher o melhor desconto não mudou. Os testes das duas regras antigas também não.

## No ASP.NET, o contêiner encaixa

```csharp trecho de Program.cs
builder.Services.AddScoped<IDesconto, PrimeiraLavagem>();
builder.Services.AddScoped<IDesconto, QuartaFeira>();
builder.Services.AddScoped<IDesconto, Atacado>();
```

Quem pedir `IEnumerable<IDesconto>` no construtor recebe **todas**. Regra nova: uma classe e uma linha.

## Você já usa isto

| No .NET | A tomada |
| --- | --- |
| Middleware | `app.Use…` acrescenta um passo ao caminho |
| Log | Cada destino é um *provider* |
| Validação | Um atributo novo herda de `ValidationAttribute` |
| EF Core | Interceptadores e conversores |

O ASP.NET Core inteiro cresce assim, sem que você altere o código da Microsoft.

## Onde pôr a tomada

Ninguém instala tomada em todo centímetro da parede. Abrir custa uma interface, um arquivo por caso e um salto a mais na leitura.

```ramos
Este ponto vai variar?
Já variou duas ou três vezes -> Abra, no formato que as variações mostraram
"Um dia, quem sabe" -> Deixe o if
A lista é fechada, como os dias da semana -> O switch é melhor
```

No último caso, o `switch` sobre um tipo fechado tem uma vantagem: o compilador **avisa** quando falta um caso.

> [!nao] Adivinhar a variação
>
> A tomada no lugar errado é pior que nenhuma: a mudança que chega não encaixa nela, e você ainda carrega a interface. Espere a segunda ocorrência.

> [!atencao] Fechado não é intocável
>
> Defeito se corrige no próprio arquivo, claro. O princípio fala de **acrescentar casos**, e não proíbe consertar.
