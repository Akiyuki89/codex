> [!definicao]
>
> **CSV** é uma tabela escrita em texto, com um registro por linha e os campos separados por vírgula ou ponto e vírgula. **XML** guarda os dados entre **etiquetas** com nome, umas dentro das outras. São mais velhos que o JSON e continuam em planilhas, notas fiscais e sistemas de governo.

> [!analogia] A lista de chamada e o fichário
>
> A **lista de chamada** tem uma linha por aluno: nome, turma, nota. Cabe muita gente em uma folha, e não cabe nada além daquelas colunas. O **fichário** tem uma pasta por aluno, com divisórias: endereço, e dentro dele rua e cidade; responsáveis, e dentro dois nomes. Ocupa mais, e aguenta qualquer formato. CSV é a lista. XML é o fichário.

```animacao
lista-de-chamada-e-fichario-cs
```

## Gravar um CSV

```csharp gravar.cs
using System.Globalization;

Venda[] vendas =
[
    new("Célia", "camisa; azul", 9.50m),
    new("Beto", "calça \"jeans\"", 12m)
];

CultureInfo br = new("pt-BR");

var linhas = vendas.Select(v => string.Join(';', Campo(v.Cliente), Campo(v.Item), v.Preco.ToString("F2", br)));
File.WriteAllLines("vendas.csv", ["cliente;item;preco", .. linhas]);

Console.Write(File.ReadAllText("vendas.csv"));

static string Campo(string texto) => texto.IndexOfAny([';', '"', '\n', '\r']) < 0
    ? texto
    : $"\"{texto.Replace("\"", "\"\"")}\"";

record Venda(string Cliente, string Item, decimal Preco);
```

```bash
dotnet run gravar.cs
```

```text saída
cliente;item;preco
Célia;"camisa; azul";9,50
Beto;"calça ""jeans""";12,00
```

O método `Campo` cuida da regra que todo mundo esquece: se o texto tem o separador, aspas ou quebra de linha, ele vai **entre aspas**, e as aspas de dentro são dobradas.

Por que ponto e vírgula? Porque no Brasil a vírgula já está nos centavos, e o Excel em português espera `;`. Não há um padrão mundial: **combine** com quem recebe.

## Por que Split não resolve

```csharp split.cs
string linha = "Célia;\"camisa; azul\";9,50";

Console.WriteLine(linha.Split(';').Length);
Console.WriteLine(string.Join(" | ", linha.Split(';')));
```

```bash
dotnet run split.cs
```

```text saída
4
Célia | "camisa |  azul" | 9,50
```

Eram três campos, e saíram quatro, com as aspas soltas. Para um arquivo que **você** gerou, sem textos livres, `Split` serve. Para o que vem de fora, use uma biblioteca. A mais conhecida é a CsvHelper, gratuita:

```csharp ler.cs
#:package CsvHelper@33.*
#:property PublishAot=false
using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;

File.WriteAllLines("vendas.csv",
[
    "cliente;item;preco",
    "Célia;\"camisa; azul\";9,50",
    "Beto;\"calça \"\"jeans\"\"\";12,00"
]);

CsvConfiguration regras = new(new CultureInfo("pt-BR"))
{
    Delimiter = ";",
    PrepareHeaderForMatch = a => a.Header.ToLowerInvariant()
};

using StreamReader arquivo = new("vendas.csv");
using CsvReader csv = new(arquivo, regras);

List<Venda> vendas = csv.GetRecords<Venda>().ToList();

foreach (Venda v in vendas) Console.WriteLine($"{v.Cliente} | {v.Item} | {v.Preco}");
Console.WriteLine(vendas.Sum(v => v.Preco));

record Venda(string Cliente, string Item, decimal Preco);
```

```bash
dotnet run ler.cs
```

```text saída
Célia | camisa; azul | 9,50
Beto | calça "jeans" | 12,00
21,50
```

`PrepareHeaderForMatch` faz `cliente`, no arquivo, encontrar `Cliente`, no record. A cultura diz que `9,50` é nove e meio.

## Montar um XML

```csharp montar.cs
using System.Xml.Linq;

XDocument nota = new(
    new XElement("pedido",
        new XAttribute("numero", 7),
        new XElement("cliente", "Célia & filhos"),
        new XElement("pecas",
            new XElement("peca", new XAttribute("preco", 9.50m), "camisa"),
            new XElement("peca", new XAttribute("preco", 45m), "edredom"))));

nota.Save("pedido.xml");
Console.WriteLine(nota);
```

```bash
dotnet run montar.cs
```

```text saída
<pedido numero="7">
  <cliente>Célia &amp; filhos</cliente>
  <pecas>
    <peca preco="9.50">camisa</peca>
    <peca preco="45">edredom</peca>
  </pecas>
</pedido>
```

O código tem a forma do documento. E o `&` virou `&amp;` sozinho: nunca monte XML juntando textos, porque um nome com `<` quebra tudo.

Um **elemento** é uma etiqueta que abre e fecha. Um **atributo** fica dentro da etiqueta, como `numero="7"`.

## Ler com LINQ

```csharp lerxml.cs
using System.Xml.Linq;

XDocument nota = XDocument.Parse("""
    <pedido numero="7">
      <cliente>Célia</cliente>
      <peca preco="9.50">camisa</peca>
      <peca preco="45">edredom</peca>
    </pedido>
    """);

Console.WriteLine((int)nota.Root!.Attribute("numero")!);
Console.WriteLine(nota.Root.Element("cliente")?.Value);
Console.WriteLine(nota.Root.Element("telefone")?.Value ?? "sem telefone");

foreach (XElement p in nota.Root.Elements("peca").Where(p => (decimal)p.Attribute("preco")! > 10m))
    Console.WriteLine(p.Value);
```

```bash
dotnet run lerxml.cs
```

```text saída
7
Célia
sem telefone
edredom
```

`Element` pega um, e `Elements`, todos com aquele nome. A conversão `(decimal)` lê no formato do XML, com ponto, seja qual for o idioma da máquina.

| | CSV | XML | JSON |
| --- | --- | --- | --- |
| Formato | Tabela plana | Árvore | Árvore |
| Abre no Excel | Sim | Mais ou menos | Não direto |
| Tamanho | O menor | O maior | Médio |
| Onde aparece | Exportações, bancos | Nota fiscal, governo, configurações | APIs |

```ramos
Qual formato eu gero?
Alguém vai abrir em planilha -> CSV
O outro sistema exige -> O que ele pedir
A escolha é minha -> JSON
```

> [!nao] Quando o XML tem sobrenome
>
> Notas fiscais usam *namespaces*: `xmlns="http://..."` no alto. Aí `Element("cliente")` não acha nada. É preciso `XNamespace ns = "http://...";` e `Element(ns + "cliente")`. É o motivo mais comum de "o XML está lá e o código não lê".

> [!atencao] Planilha que executa
>
> Um campo de CSV que começa com `=`, `+`, `-` ou `@` pode ser lido pelo Excel como **fórmula**. Se o nome do cliente veio da internet, alguém pode cadastrar uma fórmula de propósito. Em exportações com texto de terceiros, ponha um apóstrofo na frente desses campos.
