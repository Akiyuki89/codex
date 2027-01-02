> [!definicao]
>
> Um **record** é um tipo feito para **representar dados**. Você escreve uma linha com os nomes, e o compilador completa o resto: construtor, propriedades, comparação pelos dados e um texto de exibição.

> [!analogia] A certidão
>
> Uma certidão de nascimento diz fatos: nome, data, cidade. Ela **não muda**. Se um dado saiu errado, emite-se **outra**. E a segunda via, com os mesmos dados, vale tanto quanto a primeira: ninguém pergunta qual folha é a original. Um `record` é assim. Ele é os seus dados, e duas vias iguais são a mesma coisa.

```animacao
segunda-via-da-certidao-cs
```

## Uma linha

```csharp peca.cs
Peca a = new("A17", "camisa", 9.50m);
Peca b = new("A17", "camisa", 9.50m);

Console.WriteLine(a);
Console.WriteLine(a == b);
Console.WriteLine(a.Tipo);

(string etiqueta, _, decimal preco) = a;
Console.WriteLine($"{etiqueta} custa {preco}");

record Peca(string Etiqueta, string Tipo, decimal Preco);
```

```bash
dotnet run peca.cs
```

```text saída
Peca { Etiqueta = A17, Tipo = camisa, Preco = 9,50 }
True
camisa
A17 custa 9,50
```

Quatro coisas vieram prontas:

- as propriedades `Etiqueta`, `Tipo` e `Preco`, que só se preenchem na criação;
- o [ToString](/conceitos/tostring-e-a-exibicao-de-objetos-em-csharp), que mostra tudo;
- o `==`, que compara os **dados**. Em uma classe daria `False`, como explica [igualdade](/conceitos/igualdade-equals-gethashcode-em-csharp);
- a separação em variáveis, como em uma [tupla](/conceitos/tuplas-e-varios-retornos-em-csharp).

Em uma classe comum, isso passa de trinta linhas.

## Com regras e contas

Um record aceita corpo, como qualquer tipo:

```csharp regra.cs
Item i = new("camisa", 3, 9.50m);
Console.WriteLine($"{i.Nome}: {i.Subtotal}");

try { _ = new Item("meia", 0, 3m); }
catch (ArgumentOutOfRangeException e) { Console.WriteLine($"recusado: {e.ParamName}"); }

record Item(string Nome, int Quantidade, decimal Preco)
{
    public int Quantidade { get; init; } = Quantidade > 0
        ? Quantidade
        : throw new ArgumentOutOfRangeException(nameof(Quantidade));

    public decimal Subtotal => Quantidade * Preco;
}
```

```bash
dotnet run regra.cs
```

```text saída
camisa: 28,50
recusado: Quantidade
```

Ao escrever a propriedade `Quantidade` no corpo, a sua versão substitui a automática.

## record class ou record struct

| Escrita | É um tipo por | As propriedades mudam depois? |
| --- | --- | --- |
| `record` ou `record class` | Referência | Não |
| `record struct` | Valor | **Sim** |
| `readonly record struct` | Valor | Não |

A segunda linha surpreende. Um `record struct` sem `readonly` cria propriedades com `set` comum. Escreva `readonly record struct`, a menos que tenha um motivo.

```csharp dinheiro.cs
Dinheiro troco = new(12m, "BRL");
Dinheiro outro = troco;

outro += 3m;

Console.WriteLine(troco);
Console.WriteLine(outro);
Console.WriteLine(outro == new Dinheiro(15m, "BRL"));

readonly record struct Dinheiro(decimal Valor, string Moeda)
{
    public static Dinheiro operator +(Dinheiro d, decimal mais) => d with { Valor = d.Valor + mais };
}
```

```bash
dotnet run dinheiro.cs
```

```text saída
Dinheiro { Valor = 12, Moeda = BRL }
Dinheiro { Valor = 15, Moeda = BRL }
True
```

O `troco` não mudou, porque `outro` é uma cópia, e não um segundo nome. E a comparação é pelos dados. O sinal de mais é um [operador](/conceitos/sobrecarga-de-operadores-em-csharp) escrito no próprio tipo. Quando vale usar struct está em [struct e quando usar](/conceitos/struct-e-quando-usar-em-csharp).

## Record herda de record

```csharp familia.cs
Aviso a = new PorEmail("Célia", "celia@exemplo.com");
Console.WriteLine(a);

abstract record Aviso(string Cliente);
record PorEmail(string Cliente, string Endereco) : Aviso(Cliente);
record PorTelefone(string Cliente, string Numero) : Aviso(Cliente);
```

```bash
dotnet run familia.cs
```

```text saída
PorEmail { Cliente = Célia, Endereco = celia@exemplo.com }
```

Uma família pequena de records, somada ao [pattern matching](/conceitos/pattern-matching-is-e-switch-em-csharp), descreve bem um "ou isto, ou aquilo".

## A lista lá dentro

```csharp lista.cs
Cesto a = new("Célia", ["meia"]);
Cesto b = new("Célia", ["meia"]);

Console.WriteLine(a == b);

a.Pecas.Add("sofá");
Console.WriteLine(a.Pecas.Count);

record Cesto(string Cliente, List<string> Pecas);
```

```bash
dotnet run lista.cs
```

```text saída
False
2
```

Duas surpresas. Os cestos são "diferentes", porque cada um tem a **sua** lista, e listas se comparam pelo objeto. E o sofá entrou: a propriedade não pode ser trocada, mas a lista aceita mudanças por dentro. Para dados que não mudam de verdade, use uma [coleção imutável](/conceitos/colecoes-imutaveis-e-congeladas-em-csharp).

## Quando usar

```ramos
record ou class?
É definido pelos dados: endereço, item, resposta de API -> record
Duas pessoas com o mesmo nome são pessoas diferentes -> class, com um código
Vai mudar de situação durante a vida -> class
Só existe dentro de um método -> Uma tupla ou um tipo anônimo
```

> [!nao] O nome dos parâmetros
>
> Em um `record`, os parâmetros viram propriedades públicas. Por isso se escrevem com maiúscula: `Peca(string Etiqueta)`. Em uma `class` com construtor primário eles **não** viram propriedades, e vão com minúscula.

> [!atencao] record para tabela do banco
>
> O [EF Core](/conceitos/o-que-e-um-orm-e-o-que-e-o-ef-core) identifica cada linha por um objeto só, que vai mudando até ser salvo. Um record quer o contrário: iguais pelos dados, e sem mudança. Para as **entidades** do banco, use classe. Records são ótimos para o que entra e sai da API.
