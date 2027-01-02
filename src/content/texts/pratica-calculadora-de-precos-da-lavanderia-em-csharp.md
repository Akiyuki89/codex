> [!definicao]
>
> Nesta prática você monta um programa completo: ele **pergunta** o que o cliente trouxe, **confere** as respostas, **calcula** e **mostra** o recibo. Tudo com o que já apareceu nos três primeiros módulos.

> [!analogia] A tabela pintada na parede
>
> Atrás do balcão há uma tabela: camisa 9,50, calça 12,00, edredom 45,00. Embaixo, em letra menor: "a partir de 10 peças, 5% de desconto. Urgente: mais 30%". Qualquer funcionário novo consegue cobrar, porque a regra está **na parede**, e não na cabeça da Rute. Vamos passar essa parede para o computador.

```animacao
tabela-pintada-na-parede-cs
```

## As regras

Antes de escrever código, escreva as regras em português:

1. Camisa R$ 9,50, calça R$ 12,00, edredom R$ 45,00.
2. Com 10 peças ou mais, 5% de desconto.
3. Com 30 ou mais, 15%.
4. Urgente acrescenta 30%, **depois** do desconto.
5. Peça desconhecida ou quantidade fora de 1 a 200: avisar e não cobrar.

A regra 4 tem um detalhe de ordem. Dúvidas assim se resolvem com quem conhece o negócio, e não adivinhando.

## Passo 1: a tabela

```csharp
decimal? PrecoDe(string peca) => peca switch
{
    "camisa" => 9.50m,
    "calça" => 12.00m,
    "edredom" => 45.00m,
    _ => null
};
```

O tipo `decimal?` permite responder `null`, que aqui quer dizer "não trabalhamos com isso". Devolver `0` seria perigoso: o pedido sairia de graça.

## Passo 2: as contas

```csharp
decimal DescontoPara(int pecas) => pecas switch
{
    >= 30 => 0.15m,
    >= 10 => 0.05m,
    _ => 0m
};

decimal CalcularTotal(decimal preco, int pecas, bool urgente)
{
    decimal total = preco * pecas;
    total -= total * DescontoPara(pecas);
    if (urgente) total *= 1.30m;
    return Math.Round(total, 2, MidpointRounding.AwayFromZero);
}
```

Nenhum dos dois métodos fala com a pessoa. Eles recebem valores e devolvem valores. Isso vai facilitar muito o teste.

## Passo 3: o programa inteiro

```csharp calculadora.cs
Console.WriteLine("Peça (camisa, calça, edredom):");
string peca = (Console.ReadLine() ?? "").Trim().ToLowerInvariant();

if (PrecoDe(peca) is not decimal preco)
{
    Console.WriteLine($"Não trabalhamos com \"{peca}\".");
    return;
}

Console.WriteLine("Quantas?");
if (!int.TryParse(Console.ReadLine(), out int pecas) || pecas is < 1 or > 200)
{
    Console.WriteLine("A quantidade vai de 1 a 200.");
    return;
}

Console.WriteLine("Urgente? (s/n)");
bool urgente = Console.ReadLine()?.Trim().ToLowerInvariant() == "s";

Console.WriteLine();
Console.WriteLine($"{"Peça",-12}{peca,12}");
Console.WriteLine($"{"Quantidade",-12}{pecas,12}");
Console.WriteLine($"{"Desconto",-12}{DescontoPara(pecas),12:P0}");
Console.WriteLine($"{"Urgente",-12}{(urgente ? "sim" : "não"),12}");
Console.WriteLine($"{"TOTAL",-12}{CalcularTotal(preco, pecas, urgente),12:C}");

decimal? PrecoDe(string nome) => nome switch
{
    "camisa" => 9.50m,
    "calça" => 12.00m,
    "edredom" => 45.00m,
    _ => null
};

decimal DescontoPara(int quantas) => quantas switch
{
    >= 30 => 0.15m,
    >= 10 => 0.05m,
    _ => 0m
};

decimal CalcularTotal(decimal unitario, int quantas, bool comPressa)
{
    decimal total = unitario * quantas;
    total -= total * DescontoPara(quantas);
    if (comPressa) total *= 1.30m;
    return Math.Round(total, 2, MidpointRounding.AwayFromZero);
}
```

Rode com `dotnet run calculadora.cs` e responda. Aqui mandamos as respostas pelo `printf`:

```bash
printf 'Camisa\n12\ns\n' | dotnet run calculadora.cs
```

```text saída
Peça (camisa, calça, edredom):
Quantas?
Urgente? (s/n)

Peça              camisa
Quantidade            12
Desconto              5%
Urgente              sim
TOTAL          R$ 140,79
```

Confira no papel: 12 × 9,50 = 114,00. Menos 5%, 108,30. Mais 30%, 140,79. Bateu.

Duas linhas merecem atenção:

- `is not decimal preco` faz duas coisas: pergunta se **não** há preço e, se houver, guarda em `preco`;
- em `!TryParse(...) || pecas is < 1 or > 200`, o [curto-circuito](/conceitos/comparacao-logica-e-curto-circuito-em-csharp) garante que a faixa só é olhada se a conversão deu certo.

## Passo 4: tentar quebrar

```bash
printf 'sofá\n' | dotnet run calculadora.cs
printf 'calça\nmuitas\n' | dotnet run calculadora.cs
printf 'calça\n-3\n' | dotnet run calculadora.cs
```

```text saída
Peça (camisa, calça, edredom):
Não trabalhamos com "sofá".
Peça (camisa, calça, edredom):
Quantas?
A quantidade vai de 1 a 200.
Peça (camisa, calça, edredom):
Quantas?
A quantidade vai de 1 a 200.
```

E os **limites**, que são onde os defeitos moram. A regra diz "10 ou mais", então teste 9 e 10:

```bash
for n in 9 10 29 30; do
  printf "calça\n$n\nn\n" | dotnet run calculadora.cs | grep -e Desconto -e TOTAL
done
```

```text saída
Desconto              0%
TOTAL          R$ 108,00
Desconto              5%
TOTAL          R$ 114,00
Desconto              5%
TOTAL          R$ 330,60
Desconto             15%
TOTAL          R$ 306,00
```

Curioso: 10 calças custam só um pouco mais do que 9. E 30 custam **menos** do que 29! O programa está certo, e a **regra** tem esse efeito. Um bom teste às vezes descobre um problema do negócio, e vale avisar a Rute.

## Para você fazer

1. Acrescente "vestido" por R$ 18,00. Quantos lugares você precisou mudar?
2. Pergunte de novo, em vez de encerrar, quando a resposta for ruim. Use um `while`.
3. Aceite várias peças diferentes no mesmo pedido, até a pessoa digitar "fim".

> [!atencao] Arredondar a cada passo
>
> Se você arredondar depois do desconto e de novo depois da urgência, os centavos perdidos se acumulam. Guarde todas as casas durante a conta e arredonde **uma vez**, no fim. É para isso que o `decimal` tem 28 dígitos.
