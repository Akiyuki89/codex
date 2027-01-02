> [!definicao]
>
> Um parâmetro **opcional** já vem com um valor padrão, e quem chama só o informa se quiser outro. Um argumento **nomeado** diz para qual parâmetro vai aquele valor. **params** deixa passar uma quantidade livre de valores.

> [!analogia] O cafezinho da sala de espera
>
> Na sala de espera há café. Quem pede "**um café**" recebe do jeito da casa: pequeno, sem açúcar. Quem quer diferente diz **só a diferença**: "um café, *com açúcar*". Ninguém recita a ficha inteira. E quem pede para o grupo fala "para mim, para a Ana, para o Beto", quantos forem. Padrão, diferença com nome, lista aberta.

```animacao
cafezinho-do-jeito-da-casa-cs
```

## Opcional: o padrão da casa

```csharp cafe.cs
ServirCafe("Célia");
ServirCafe("Beto", "grande");
ServirCafe("Ana", "pequeno", true);

void ServirCafe(string nome, string tamanho = "pequeno", bool acucar = false)
{
    string doce = acucar ? "com açúcar" : "sem açúcar";
    Console.WriteLine($"{nome}: {tamanho}, {doce}");
}
```

```bash
dotnet run cafe.cs
```

```text saída
Célia: pequeno, sem açúcar
Beto: grande, sem açúcar
Ana: pequeno, com açúcar
```

O `= "pequeno"` diz o que vale se ninguém falar nada. `nome` não tem padrão, então é obrigatório.

Regras:

- os opcionais vêm **depois** dos obrigatórios;
- o padrão precisa ser um valor fixo, conhecido ao compilar: número, texto, `true`, `null`. Uma data de hoje não pode.

## Nomeado: dizer qual é

Ana quer açúcar e o tamanho normal. No exemplo acima, ela foi obrigada a repetir `"pequeno"` só para chegar ao terceiro. Com o nome, não precisa:

```csharp nomeado.cs
ServirCafe("Ana", acucar: true);
ServirCafe(acucar: true, nome: "Beto");

void ServirCafe(string nome, string tamanho = "pequeno", bool acucar = false)
{
    Console.WriteLine($"{nome}: {tamanho}, açúcar? {acucar}");
}
```

```bash
dotnet run nomeado.cs
```

```text saída
Ana: pequeno, açúcar? True
Beto: pequeno, açúcar? True
```

Com os nomes, a ordem deixa de importar.

E há um ganho de leitura. Compare:

```csharp
CriarPedido(3, true, false, true);

CriarPedido(pecas: 3, urgente: true, pago: false, entregarEmCasa: true);
```

Na primeira linha, ninguém sabe o que são aqueles `true`. Quando um argumento é `true`, `false`, `null` ou um número solto, pôr o nome ajuda muito.

## params: quantos vierem

```csharp soma.cs
Console.WriteLine(Somar(9.50m));
Console.WriteLine(Somar(9.50m, 4m, 12m));
Console.WriteLine(Somar());

decimal Somar(params decimal[] valores)
{
    decimal total = 0;
    foreach (decimal v in valores) total += v;
    return total;
}
```

```bash
dotnet run soma.cs
```

```text saída
9,50
25,50
0
```

Lá dentro, `valores` é um conjunto comum. Quem chama é que ganha a comodidade de escrever com vírgulas. Com nenhum valor, ele chega **vazio**, e não `null`.

O `params` é sempre o **último** parâmetro, porque engole tudo o que sobrar. Você já usa um método assim: `string.Format`.

Desde o C# 13, ele aceita outros tipos além de array:

```csharp lista.cs
Etiquetar("urgente", "camisa", "calça");

List<string> cesto = ["lençol", "fronha"];
Etiquetar("hotel", cesto);

void Etiquetar(string etiqueta, params IEnumerable<string> pecas)
{
    Console.WriteLine($"{etiqueta}: {string.Join(", ", pecas)}");
}
```

```bash
dotnet run lista.cs
```

```text saída
urgente: camisa, calça
hotel: lençol, fronha
```

Com `IEnumerable<string>`, o mesmo método recebe valores soltos ou uma lista pronta.

## Qual usar

| Situação | Recurso |
| --- | --- |
| Quase sempre é o mesmo valor | Opcional |
| Vários argumentos do mesmo tipo em fila | Nomeado |
| A quantidade varia | `params` |
| Mais de cinco parâmetros | Junte em um objeto |

> [!nao] Atributos de quem chama
>
> Existe um uso curioso dos opcionais: com `[CallerMemberName]` e `[CallerLineNumber]`, o **compilador** preenche o valor com o nome do método e a linha de onde veio a chamada. Bibliotecas de log usam isso.

> [!atencao] O padrão fica gravado em quem chama
>
> Quando você compila, o valor padrão é **copiado** para dentro de cada chamada. Se uma biblioteca mudar o padrão de 10 para 20, os programas que não forem compilados de novo continuam mandando 10. Entre projetos do mesmo sistema isso raramente atrapalha. Em pacote público, prefira a [sobrecarga](/conceitos/sobrecarga-de-metodos-em-csharp).
