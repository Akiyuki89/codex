> [!definicao]
>
> **Interface** é uma lista de capacidades, sem dizer como são feitas. As coleções do C# compartilham algumas: **IEnumerable** ("dá para percorrer"), **ICollection** ("dá para contar, pôr e tirar"), **IList** ("e tem posição") e **IReadOnlyList** ("dá para contar e ler, e só").

> [!analogia] Os crachás da lavanderia
>
> A mesma pessoa pode usar crachás diferentes. Com o de **visitante**, olha as máquinas passando em fila, e nada mais. Com o de **conferente**, conta e consulta qualquer prateleira, sem tocar. Com o de **funcionário**, põe e tira roupa. O crachá não muda a pessoa. Muda **o que ela tem permissão de fazer** ali.

```animacao
crachas-da-lavanderia-cs
```

## Os crachás

| Interface | Percorrer | Contar | Ler por posição | Alterar |
| --- | --- | --- | --- | --- |
| `IEnumerable<T>` | Sim | | | |
| `IReadOnlyCollection<T>` | Sim | Sim | | |
| `IReadOnlyList<T>` | Sim | Sim | Sim | |
| `ICollection<T>` | Sim | Sim | | Sim |
| `IList<T>` | Sim | Sim | Sim | Sim |

O `T` é o tipo dos itens: `IEnumerable<string>`, por exemplo. A letra `I` na frente avisa que é uma interface.

Uma `List<string>` tem **todos** esses crachás.

## Pedir pouco

Um método que só vai percorrer não precisa exigir uma `List`. Pedindo `IEnumerable`, ele aceita qualquer coisa que se percorra:

```csharp pouco.cs
string[] vetor = ["camisa", "meia"];
List<string> lista = ["calça"];
HashSet<string> conjunto = ["lençol", "fronha", "toalha"];

Etiquetar(vetor);
Etiquetar(lista);
Etiquetar(conjunto);

void Etiquetar(IEnumerable<string> pecas)
{
    Console.WriteLine(string.Join(" | ", pecas));
}
```

```bash
dotnet run pouco.cs
```

```text saída
camisa | meia
calça
lençol | fronha | toalha
```

Se o parâmetro fosse `List<string>`, duas das três chamadas não compilariam.

## O crachá limita

```csharp limita.cs
IReadOnlyList<string> servicos = new List<string> { "lavar", "passar" };

Console.WriteLine($"{servicos.Count} serviços, o primeiro é {servicos[0]}");
servicos.Add("tingir");
```

```bash
dotnet run limita.cs
```

```text saída
limita.cs(4,10): error CS1061: 'IReadOnlyList<string>' does not contain a definition for 'Add' and no accessible extension method 'Add' accepting a first argument of type 'IReadOnlyList<string>' could be found (are you missing a using directive or an assembly reference?)
```

Por trás é uma `List`, que sabe fazer `Add`. Mas, com o crachá de conferente, o compilador não deixa. Assim você entrega uma lista e diz na assinatura: "é para ler".

## A surpresa do IEnumerable

`IEnumerable` só promete que dá para percorrer. Ele pode ser uma lista pronta ou pode ser uma **receita**, que é executada a cada passeio:

```csharp surpresa.cs
string[] pedidos = ["camisa", "calça", "meia"];

IEnumerable<string> maiusculas = pedidos.Select(p =>
{
    Console.WriteLine($"  (trabalhando em {p})");
    return p.ToUpper();
});

Console.WriteLine("Ainda não fiz nada.");
Console.WriteLine($"Contei {maiusculas.Count()}");
Console.WriteLine($"Primeiro: {maiusculas.First()}");
```

```bash
dotnet run surpresa.cs
```

```text saída
Ainda não fiz nada.
  (trabalhando em camisa)
  (trabalhando em calça)
  (trabalhando em meia)
Contei 3
  (trabalhando em camisa)
Primeiro: CAMISA
```

Na criação, nada rodou. Para contar, ele fez o trabalho dos três. Para pegar o primeiro, **refez** o trabalho do primeiro. Se aquilo fosse uma consulta ao banco, seriam duas idas.

A cura é guardar o resultado: `List<string> prontas = maiusculas.ToList();`. O assunto inteiro está em [execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp).

## Qual usar em cada lugar

```ramos
Onde o tipo vai aparecer?
Parâmetro que só percorre -> IEnumerable
Parâmetro que conta ou passa duas vezes -> IReadOnlyCollection ou IReadOnlyList
Retorno de um método com o trabalho pronto -> IReadOnlyList ou List
Variável dentro do método -> O tipo concreto, com List ou var
```

A regra que resume: **peça o mínimo, devolva o que já está pronto**. Quem recebe um `IReadOnlyList` sabe que pode contar e percorrer quantas vezes quiser sem surpresa.

> [!nao] E o IQueryable?
>
> Parece um `IEnumerable`, mas a receita é traduzida para outra língua, quase sempre SQL, e roda no banco. Ele aparece com o Entity Framework, em [IQueryable](/conceitos/iqueryable-e-arvores-de-expressao-em-csharp).

> [!atencao] Só leitura de novo não é imutável
>
> Quem recebe o `IReadOnlyList` não altera, mas o dono da `List` por trás altera. E um colega teimoso pode converter de volta: `((List<string>)servicos).Add("x")` funciona. Para garantir de verdade, entregue uma cópia ou uma [coleção imutável](/conceitos/colecoes-imutaveis-e-congeladas-em-csharp).
