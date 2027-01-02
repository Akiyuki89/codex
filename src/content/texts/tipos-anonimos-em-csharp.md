> [!definicao]
>
> Um **tipo anônimo** é um objeto feito na hora, com os dados que você listar entre chaves, **sem declarar uma classe antes**. O compilador cria o tipo por trás e não conta o nome dele. Por isso a variável é sempre `var`.

> [!analogia] O pedaço de fita crepe
>
> Na geladeira da copa, alguém cola uma **fita crepe** no pote e escreve à caneta: "Ana, terça". Não mandou fazer etiqueta na gráfica, não escolheu letra. Serve **até terça** e vai para o lixo com o pote. Para os trinta potes do estoque, aí sim: etiqueta impressa, igual para todos. O tipo anônimo é a fita crepe.

```animacao
fita-crepe-no-pote-cs
```

## Criar

```csharp fita.cs
var nota = new { Cliente = "Ana", Pecas = 3 };

Console.WriteLine(nota.Cliente);
Console.WriteLine(nota);

string cor = "azul";
var peca = new { cor, nota.Pecas };
Console.WriteLine(peca);
```

```bash
dotnet run fita.cs
```

```text saída
Ana
{ Cliente = Ana, Pecas = 3 }
{ cor = azul, Pecas = 3 }
```

No segundo objeto não escrevi os nomes: o compilador aproveitou o da variável, `cor`, e o da propriedade, `Pecas`.

O objeto tem exibição pronta, e os dados não mudam depois. Tentar `nota.Pecas = 4` dá erro de compilação.

## Onde ele brilha: dentro de uma consulta

O uso mais comum é separar **só o que interessa** de cada item de uma lista, com o [Select](/conceitos/where-select-e-orderby-em-csharp):

```csharp consulta.cs
List<Pedido> pedidos =
[
    new("Célia", 4, 9.50m),
    new("Beto", 1, 45m),
    new("Ana", 2, 12m)
];

var resumo = pedidos
    .Select(p => new { p.Cliente, Total = p.Pecas * p.Preco })
    .Where(x => x.Total > 30m);

foreach (var linha in resumo)
{
    Console.WriteLine($"{linha.Cliente}: {linha.Total:N2}");
}

record Pedido(string Cliente, int Pecas, decimal Preco);
```

```bash
dotnet run consulta.cs
```

```text saída
Célia: 38,00
Beto: 45,00
```

Foram criados objetos com duas propriedades, `Cliente` e `Total`, sem declarar um tipo que ninguém mais usaria.

## Comparar e copiar

```csharp iguais.cs
var a = new { Cor = "azul", Graus = 30 };
var b = new { Cor = "azul", Graus = 30 };

Console.WriteLine(a.Equals(b));
Console.WriteLine(a == b);

var c = a with { Graus = 40 };
Console.WriteLine(c);
```

```bash
dotnet run iguais.cs
```

```text saída
True
False
{ Cor = azul, Graus = 40 }
```

`Equals` compara os dados. O `==`, não: ele continua perguntando se é o mesmo objeto. Por causa do primeiro, tipos anônimos funcionam bem como **chave** em um [GroupBy](/conceitos/groupby-join-e-zip-em-csharp) por duas coisas: `GroupBy(p => new { p.Cor, p.Graus })`.

O `with` faz a [cópia com mudança](/conceitos/copia-com-with-em-csharp).

## O limite: a porta do método

Como o tipo não tem nome, não há o que escrever como retorno:

```csharp
??? Resumir() => new { Cliente = "Ana", Total = 24m };
```

Dá para devolver `object`, e aí ninguém consegue ler `Cliente`. Saiu do método, dê um nome a ele:

| | Tipo anônimo | Tupla | `record` |
| --- | --- | --- | --- |
| Declarar antes | Não | Não | Uma linha |
| Sai do método | Não | Sim | Sim |
| Nome do tipo na leitura | Nenhum | Nenhum | Sim |
| Muda depois | Não | Sim | Não |
| Bom para | O meio de uma consulta | Dois ou três retornos | Tudo que atravessa arquivos |

```ramos
Qual das três?
Nasce e morre na mesma consulta -> Tipo anônimo
Um método privado devolve dois valores -> Tupla
Outra classe vai receber -> record
Vira JSON na resposta da API -> record. O formato fica escrito e conferido
```

> [!nao] Em mensagens de log
>
> Você vai encontrar tipos anônimos sendo passados a ferramentas que leem os nomes das propriedades, como em `new { id = 7 }` nas rotas do ASP.NET. A ferramenta descobre os nomes ao rodar, por [reflexão](/conceitos/reflexao-em-csharp).

> [!atencao] Mesmos campos, outra ordem
>
> `new { A = 1, B = 2 }` e `new { B = 2, A = 1 }` são **dois tipos diferentes** para o compilador. Não dá para guardar um na variável do outro, e `Equals` responde falso. Se isso está atrapalhando, é sinal de que já passou da hora de criar um `record`.
