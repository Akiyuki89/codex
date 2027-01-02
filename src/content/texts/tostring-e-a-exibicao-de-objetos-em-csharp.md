> [!definicao]
>
> **ToString** é o método que transforma um objeto em texto. Todo tipo tem um, herdado de `object`. O padrão responde apenas o **nome do tipo**, e por isso vale a pena escrever o seu.

> [!analogia] O interfone do prédio
>
> Toca o interfone. "Quem é?" "**Sou eu.**" Não ajudou em nada. Na outra vez: "Quem é?" "É o **Beto, da lavanderia, com o pedido 7**." Agora dá para abrir a porta. Todo objeto sabe atender o interfone. Se você não ensinar a resposta, ele diz só "sou um Pedido", e há trezentos pedidos na rua.

```animacao
quem-e-no-interfone-cs
```

## A resposta que não ajuda

```csharp soueu.cs
Pedido p = new() { Numero = 7, Cliente = "Célia" };
Console.WriteLine(p);

int[] pecas = [4, 2];
Console.WriteLine(pecas);

class Pedido
{
    public int Numero { get; init; }
    public string Cliente { get; init; } = "";
}
```

```bash
dotnet run soueu.cs
```

```text saída
Pedido
System.Int32[]
```

`System.Int32[]` é a mesma coisa: "sou um array de inteiros". Para ver o que há dentro de uma coleção, use `string.Join(", ", pecas)`.

## Ensinar a responder

```csharp apresenta.cs
Pedido p = new() { Numero = 7, Cliente = "Célia", Total = 38m };

Console.WriteLine(p);
Console.WriteLine($"Chegou: {p}");

class Pedido
{
    public int Numero { get; init; }
    public string Cliente { get; init; } = "";
    public decimal Total { get; init; }

    public override string ToString() => $"Pedido {Numero} de {Cliente}, R$ {Total:N2}";
}
```

```bash
dotnet run apresenta.cs
```

```text saída
Pedido 7 de Célia, R$ 38,00
Chegou: Pedido 7 de Célia, R$ 38,00
```

Uma troca, e ela vale em toda parte: no `WriteLine`, na interpolação, na janela do depurador e nas mensagens de erro.

Uma boa resposta é **curta**, cabe em uma linha e traz o que identifica o objeto. Trinta campos não cabem em um interfone.

## O record já sabe

```csharp pronto.cs
Peca p = new("A17", "camisa", ["botão", "gola"]);
Console.WriteLine(p);

record Peca(string Etiqueta, string Tipo, List<string> Consertos);
```

```bash
dotnet run pronto.cs
```

```text saída
Peca { Etiqueta = A17, Tipo = camisa, Consertos = System.Collections.Generic.List`1[System.String] }
```

O [record](/conceitos/record-e-record-struct-em-csharp) mostra o nome e cada propriedade. Mas repare na lista: ela respondeu com o nome do tipo, porque `List` não ensinou o `ToString` dela.

## Aceitar formatos

Números e datas aceitam um formato depois dos dois-pontos: `{total:N2}`. Os seus tipos também podem, cumprindo o contrato `IFormattable`:

```csharp formato.cs
Peso p = new(1500);
Console.WriteLine($"{p}");
Console.WriteLine($"{p:kg}");

readonly struct Peso(int gramas) : IFormattable
{
    public override string ToString() => ToString(null, null);

    public string ToString(string? formato, IFormatProvider? cultura) => formato switch
    {
        "kg" => string.Create(cultura, $"{gramas / 1000m:N1} kg"),
        _ => $"{gramas} g"
    };
}
```

```bash
dotnet run formato.cs
```

```text saída
1500 g
1,5 kg
```

`formato` é o que veio depois dos dois-pontos. `cultura` diz se o separador é vírgula ou ponto, assunto de [cultura e acentos](/conceitos/cultura-acentos-e-comparacao-de-texto-em-csharp). Isso só compensa em tipos usados em muitos lugares, como dinheiro e peso.

## Só para o depurador

Às vezes você quer uma visão mais detalhada **enquanto depura**, sem mudar o que o programa mostra:

```csharp
using System.Diagnostics;

[DebuggerDisplay("Pedido {Numero}: {Pecas.Count} peças, pago = {Pago}")]
class Pedido { ... }
```

O texto entre colchetes é um **atributo**, um bilhete para a ferramenta. Ele aparece na janela de variáveis quando o programa está [parado em um ponto](/conceitos/depurar-com-pontos-de-parada-em-csharp).

## Qual usar

| Para quem | O que usar |
| --- | --- |
| Você, lendo o console ou o log | `ToString` |
| Você, no depurador | `ToString` ou `DebuggerDisplay` |
| O cliente, na tela | Um método próprio, com o texto combinado |
| Outro programa | [JSON](/conceitos/json-com-system-text-json-em-csharp) |

```ramos
O que pôr no ToString?
É um tipo que é o seu próprio valor: dinheiro, peso -> O valor escrito, com a unidade
Tem um número ou código -> O tipo e o código
Tem senha, cartão ou CPF dentro -> Nunca o dado. Mostre só os últimos dígitos
```

> [!nao] ToString e o null
>
> `p.ToString()` com `p` nulo derruba o programa. `$"{p}"` com `p` nulo escreve um texto vazio. A interpolação é mais tolerante, e às vezes isso esconde um problema.

> [!atencao] Um log cheio de segredos
>
> Um `record Cliente(string Nome, string Cpf, string Senha)` mostra a senha em qualquer `Console.WriteLine(cliente)`, e o log da empresa guarda aquilo por anos. Em tipos com dado sensível, escreva o `ToString` à mão e deixe o segredo de fora.
