> [!definicao]
>
> **JSON** é um formato de **texto** para trocar dados: `{"cliente":"Célia","pecas":4}`. Quase toda API fala JSON. Transformar um objeto em texto é **serializar**, e o caminho de volta é **desserializar**. No .NET, quem faz isso é o `System.Text.Json`, que já vem instalado.

> [!analogia] O guarda-roupa desmontado
>
> Um guarda-roupa não passa pela porta. Desmonta-se: portas, prateleiras e parafusos em uma caixa, com **etiqueta** em cada peça. Do outro lado, alguém lê as etiquetas e monta de novo. Se faltar uma prateleira na caixa, o montador pode **avisar**, ou pode montar torto e não dizer nada. Combine antes qual dos dois você quer.

```animacao
guarda-roupa-desmontado-cs
```

## Ida e volta

```csharp mudanca.cs
#:property PublishAot=false
using System.Text.Json;

Pedido p = new("Célia", 4, 9.50m, new(2027, 1, 20));

string texto = JsonSerializer.Serialize(p, JsonSerializerOptions.Web);
Console.WriteLine(texto);

Pedido? volta = JsonSerializer.Deserialize<Pedido>(texto, JsonSerializerOptions.Web);
Console.WriteLine(volta == p);

record Pedido(string Cliente, int Pecas, decimal Preco, DateOnly Entrega);
```

```bash
dotnet run mudanca.cs
```

```text saída
{"cliente":"C\u00E9lia","pecas":4,"preco":9.50,"entrega":"2027-01-20"}
True
```

- `Options.Web` escreve os nomes com a primeira letra minúscula, como se costuma na internet, e aceita qualquer das duas na volta.
- O `\u00E9` é o `é`, escrito por código. Qualquer leitor de JSON entende. Logo abaixo se vê como mudar.
- A data saiu no formato internacional, e o preço, com **ponto**, seja qual for o idioma da máquina.

A primeira linha, `PublishAot=false`, só é precisa em programas de **arquivo único**. Eles vêm preparados para um modo de publicação que não permite descobrir as propriedades de uma classe ao rodar, e sem ela aparece *Reflection-based serialization has been disabled*. Em um projeto comum, não precisa.

## Ajustar a escrita

```csharp ajustes.cs
#:property PublishAot=false
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

JsonSerializerOptions opcoes = new(JsonSerializerDefaults.Web)
{
    WriteIndented = true,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    Converters = { new JsonStringEnumConverter() }
};

Pedido p = new(7, "Célia", Situacao.Pronto, null, "segredo");
Console.WriteLine(JsonSerializer.Serialize(p, opcoes));

enum Situacao { Recebido, Pronto }

record Pedido(
    [property: JsonPropertyName("codigo")] int Numero,
    string Cliente,
    Situacao Situacao,
    string? Observacao,
    [property: JsonIgnore] string Interno);
```

```bash
dotnet run ajustes.cs
```

```text saída
{
  "codigo": 7,
  "cliente": "Célia",
  "situacao": "Pronto"
}
```

| Ajuste | Efeito |
| --- | --- |
| `WriteIndented` | Quebra em linhas, para gente ler |
| `WhenWritingNull` | Não escreve o que está vazio |
| `JsonStringEnumConverter` | Escreve `"Pronto"` em vez de `1` |
| `UnsafeRelaxedJsonEscaping` | Deixa os acentos visíveis. Não use para texto que vai dentro de uma página HTML |
| `[JsonPropertyName]` | Troca o nome de uma propriedade |
| `[JsonIgnore]` | Nunca escreve aquela |

Crie as opções **uma vez** e guarde em um `static readonly`. É nelas que o conversor guarda o que já aprendeu sobre as suas classes, e criar outras a cada chamada desperdiça esse estudo.

## A peça que faltou

```csharp faltou.cs
#:property PublishAot=false
using System.Text.Json;

string texto = """{"cliente":"Ana","pessas":3}""";

Console.WriteLine(JsonSerializer.Deserialize<Pedido>(texto, JsonSerializerOptions.Web));

JsonSerializerOptions rigoroso = new(JsonSerializerOptions.Web)
{
    RespectRequiredConstructorParameters = true,
    RespectNullableAnnotations = true
};

try { JsonSerializer.Deserialize<Pedido>(texto, rigoroso); }
catch (JsonException e) { Console.WriteLine(e.Message); }

record Pedido(string Cliente, int Pecas);
```

```bash
dotnet run faltou.cs
```

```text saída
Pedido { Cliente = Ana, Pecas = 0 }
JSON deserialization for type 'Pedido' was missing required properties including: 'pecas'.
```

Alguém digitou `pessas`. A primeira leitura montou o pedido com **zero peças** e não disse nada. A segunda reclamou, com o nome do que faltou. Em dados que vêm de fora, prefira a segunda.

O .NET 10 trouxe um pacote pronto, `JsonSerializerOptions.Strict`, que também recusa campos desconhecidos e repetidos. Ele exige que maiúsculas e minúsculas batam.

## Texto torto

```csharp torto.cs
#:property PublishAot=false
using System.Text.Json;

foreach (string texto in new[] { """{"pecas":"quatro"}""", """{"pecas":4""" })
{
    try { JsonSerializer.Deserialize<Pedido>(texto, JsonSerializerOptions.Web); }
    catch (JsonException e) { Console.WriteLine($"{e.Path ?? "?"}: byte {e.BytePositionInLine}"); }
}

record Pedido(int Pecas);
```

```bash
dotnet run torto.cs
```

```text saída
$.pecas: byte 17
$.pecas: byte 10
```

`JsonException` diz **onde** está o problema: `$.pecas` é "a propriedade `pecas` da raiz".

## Ler sem criar classe

Para olhar um ou dois campos de um JSON grande:

```csharp espiar.cs
using System.Text.Json.Nodes;

JsonNode raiz = JsonNode.Parse("""{"loja":{"nome":"Rute","filiais":[{"cidade":"Recife"},{"cidade":"Olinda"}]}}""")!;

Console.WriteLine(raiz["loja"]!["nome"]);
Console.WriteLine(raiz["loja"]!["filiais"]!.AsArray().Count);

raiz["loja"]!["nome"] = "Lavanderia da Rute";
Console.WriteLine(raiz["loja"]!["nome"]);
```

```bash
dotnet run espiar.cs
```

```text saída
Rute
2
Lavanderia da Rute
```

Há também `JsonDocument`, só para leitura e mais leve.

```ramos
Classe ou JsonNode?
Conheço o formato e uso vários campos -> Um record
Quero um campo no meio de um texto enorme -> JsonDocument
O formato muda de um caso para outro -> JsonNode
```

> [!nao] E o Newtonsoft.Json?
>
> Foi a biblioteca padrão por mais de dez anos e está em milhares de projetos. Funciona bem. Em código novo, use a que já vem no .NET. As duas têm atributos parecidos e **não** compatíveis: cuidado ao misturar.

> [!atencao] Devolver a entidade inteira
>
> Serializar direto a classe do banco publica tudo que houver nela, inclusive a coluna que alguém acrescentar mês que vem. Crie um [tipo só para a resposta](/conceitos/dtos-e-mapeamento-no-aspnet), com os campos que o cliente deve ver. `[JsonIgnore]` depende de ninguém esquecer.
