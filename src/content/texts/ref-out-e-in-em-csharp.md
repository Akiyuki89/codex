> [!definicao]
>
> Normalmente, um método recebe uma **cópia** do que está na variável. Com **ref**, **out** e **in**, ele recebe a **própria variável**. A diferença entre as três é a regra: `ref` lê e escreve, `out` precisa escrever, `in` só lê.

> [!analogia] O caderno de pedidos
>
> Alguém dos fundos precisa do caderno do balcão. Dá para mandar uma **xerox**: ele rabisca, e o caderno fica intacto. Dá para entregar **o caderno** e deixar que ele altere: `ref`. Dá para entregar uma **folha em branco** com a ordem "volte com ela preenchida": `out`. Ou pôr o caderno em uma **capa de plástico lacrada**, para ler e não escrever: `in`.

```animacao
caderno-xerox-e-folha-em-branco-cs
```

## Sem nada: a xerox

```csharp xerox.cs
int pecas = 4;
Dobrar(pecas);
Console.WriteLine(pecas);

void Dobrar(int n)
{
    n = n * 2;
}
```

```bash
dotnet run xerox.cs
```

```text saída
4
```

O método dobrou a **cópia**. A de fora continua 4.

## ref: o caderno de verdade

```csharp caderno.cs
int pecas = 4;
Dobrar(ref pecas);
Console.WriteLine(pecas);

void Dobrar(ref int n)
{
    n = n * 2;
}
```

```bash
dotnet run caderno.cs
```

```text saída
8
```

A palavra `ref` aparece **dos dois lados**: no método e na chamada. Assim, quem lê a chamada já sabe que `pecas` pode voltar diferente.

O uso clássico é trocar dois valores de lugar. Hoje há um jeito mais curto, sem `ref`:

```csharp troca.cs
string primeira = "azul", segunda = "verde";

(primeira, segunda) = (segunda, primeira);

Console.WriteLine($"{primeira}, {segunda}");
```

```bash
dotnet run troca.cs
```

```text saída
verde, azul
```

## out: a folha em branco

```csharp folha.cs
if (TentarAchar("PED-0042", out int posicao))
{
    Console.WriteLine($"Achei na posição {posicao}");
}

bool TentarAchar(string codigo, out int posicao)
{
    string[] prateleira = ["PED-0040", "PED-0042"];
    posicao = Array.IndexOf(prateleira, codigo);
    return posicao >= 0;
}
```

```bash
dotnet run folha.cs
```

```text saída
Achei na posição 1
```

- A variável é criada **na própria chamada**: `out int posicao`.
- O método é **obrigado** a preenchê-la antes de terminar. Se esquecer, não compila.
- `out _` joga o valor fora, quando você só quer o `bool`.

Esse par, "deu certo?" no `return` e o valor no `out`, é o costume por trás de `TryParse`, `TryGetValue` e outros. O nome sempre começa com **Try**.

## in: olhe sem tocar

```csharp
decimal Calcular(in TabelaDePrecos tabela) => tabela.Lavar * 2;
```

`in` evita a cópia e proíbe alterar. Só compensa com uma `struct` **grande**, em código em que cada cópia pesa. Em uma API comum, você pode passar anos sem escrever um.

## As quatro lado a lado

| | Nada | `ref` | `out` | `in` |
| --- | --- | --- | --- | --- |
| O método vê o valor de fora? | Cópia | Sim | Não | Sim |
| Pode mudar o de fora? | Não | Sim | **Precisa** | Não |
| Precisa ter valor antes? | Sim | Sim | Não | Sim |
| Escreve-se na chamada? | | `ref` | `out` | Opcional |

## E as listas?

Uma lista já é passada pela **chave do armário**, como você viu em [valor e referência](/conceitos/tipos-por-valor-e-por-referencia-em-csharp). O método consegue pôr e tirar itens **sem** `ref`:

```csharp armario.cs
List<string> cesto = ["camisa"];

Encher(cesto);
Trocar(cesto);
Console.WriteLine(string.Join(", ", cesto));

void Encher(List<string> c) => c.Add("calça");
void Trocar(List<string> c) => c = ["outra coisa"];
```

```bash
dotnet run armario.cs
```

```text saída
camisa, calça
```

`Encher` mexeu no armário. `Trocar` só fez a **cópia da chave** apontar para outro armário, e quem chamou nem soube. Com `ref`, essa troca valeria também do lado de fora.

```ramos
O método precisa devolver o quê?
Um valor -> return
Um valor e se deu certo -> bool com out, no costume Try
Dois ou três valores -> Uma tupla
Alterar um número de quem chamou -> Prefira devolver o novo; ref em último caso
```

> [!nao] ref também serve para desempenho
>
> Jogos e bibliotecas de alto desempenho usam `ref` em retornos e variáveis para mexer direto na memória, sem cópias. É assunto do módulo por dentro do .NET, com [Span](/conceitos/span-e-memory-no-dotnet).

> [!atencao] async não aceita ref nem out
>
> Métodos com `async` não podem ter esses parâmetros, porque param no meio e continuam depois. Neles, devolva uma tupla ou um objeto.
