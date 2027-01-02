> [!definicao]
>
> Um **bloco extension** é um trecho, dentro de uma classe `static`, que diz "o que vem aqui estende este tipo". Com ele se acrescentam métodos, **propriedades**, operadores e membros `static`.

> [!analogia] O reboque
>
> Antes, cada coisa que se queria levar no carro era amarrada separadamente no teto, com a sua própria corda. Com o **engate**, há um ponto de ligação só. Prende-se o reboque uma vez, e dentro dele vai a bicicleta, a barraca, a geladeira. A linha `extension(string texto)` é o engate. Os membros dentro das chaves são a carga.

```animacao
engate-e-reboque-cs
```

## Dois jeitos lado a lado

O método com `this`, que você conhece de [métodos de extensão](/conceitos/metodos-de-extensao-em-csharp), repete o tipo em cada um:

```csharp
public static string Limpar(this string texto) => texto.Trim();
public static bool TemAcento(this string texto) => ...;
```

O bloco diz uma vez, e o resto parece código comum de uma classe:

```csharp engate.cs
List<int> pesos = [300, 200, 2300];

Console.WriteLine(pesos.Vazia);
Console.WriteLine(pesos.EmQuilos);
Console.WriteLine(pesos.Acima(250).Count());

static class PesosExtensoes
{
    extension(List<int> gramas)
    {
        public bool Vazia => gramas.Count == 0;
        public decimal EmQuilos => gramas.Sum() / 1000m;
        public IEnumerable<int> Acima(int limite) => gramas.Where(g => g > limite);
    }
}
```

```bash
dotnet run engate.cs
```

```text saída
False
2,8
2
```

`gramas` é o objeto que fica antes do ponto, e vale para todos os membros do bloco. `Vazia` e `EmQuilos` são lidas **sem parênteses**: são propriedades. Antes do C# 14, isso não era possível.

## Membros do tipo, e não do objeto

Escrevendo só o tipo no engate, sem nome de variável, os membros passam a ser `static` **do tipo**:

```csharp dotipo.cs
Console.WriteLine(DateOnly.Hoje == DateOnly.FromDateTime(DateTime.Now));
Console.WriteLine(DateOnly.ProximoUtil(new(2027, 1, 1)));

static class DataExtensoes
{
    extension(DateOnly)
    {
        public static DateOnly Hoje => DateOnly.FromDateTime(DateTime.Now);

        public static DateOnly ProximoUtil(DateOnly dia)
        {
            do dia = dia.AddDays(1);
            while (dia.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday);
            return dia;
        }
    }
}
```

```bash
dotnet run dotipo.cs
```

```text saída
True
04/01/2027
```

Lê-se `DateOnly.Hoje`, como se o .NET tivesse nascido com ela. Em 2027, o dia 1 de janeiro cai em uma sexta, e o próximo dia útil é segunda, 4. Feriados, o exemplo ignora.

## Com operador

```csharp operador.cs
Sacola a = new(["meia"]);
Sacola b = new(["camisa", "calça"]);

Console.WriteLine((a + b).Pecas.Length);

static class SacolaExtensoes
{
    extension(Sacola)
    {
        public static Sacola operator +(Sacola x, Sacola y) => new([.. x.Pecas, .. y.Pecas]);
    }
}

record Sacola(string[] Pecas);
```

```bash
dotnet run operador.cs
```

```text saída
3
```

Um tipo de outra biblioteca ganhou o sinal de mais. Valem os mesmos cuidados da [sobrecarga de operadores](/conceitos/sobrecarga-de-operadores-em-csharp).

## Com tipo genérico

O nome do tipo genérico vai junto do engate:

```csharp generico.cs
int[] numeros = [];
string[] nomes = ["Célia", "Beto"];

Console.WriteLine(numeros.EstaVazia);
Console.WriteLine(nomes.EstaVazia);

static class SequenciaExtensoes
{
    extension<T>(IEnumerable<T> itens)
    {
        public bool EstaVazia => !itens.Any();
    }
}
```

```bash
dotnet run generico.cs
```

```text saída
True
False
```

## Indexadores, no C# 15

O .NET 11 completou a lista com os [indexadores](/conceitos/indexadores-em-csharp):

```csharp indexador.cs
List<Peca> pecas = [new("A1", "camisa"), new("B7", "lençol")];
Console.WriteLine(pecas["B7"].Tipo);

static class PecasExtensoes
{
    extension(List<Peca> lista)
    {
        public Peca this[string etiqueta] => lista.First(p => p.Etiqueta == etiqueta);
    }
}

record Peca(string Etiqueta, string Tipo);
```

```bash
dotnet run indexador.cs
```

```text saída
lençol
```

## O que cabe no bloco

| Membro | Forma com `this` | Bloco `extension` |
| --- | --- | --- |
| Método | Sim | Sim |
| Propriedade | Não | Sim |
| Membro `static` do tipo | Não | Sim |
| Operador | Não | Sim |
| Indexador | Não | Sim, desde o C# 15 |
| Campo, ou propriedade que guarda valor | Não | Não |

A última linha é o limite de sempre: uma extensão não tem onde guardar nada no objeto. `public int Total { get; set; }` não compila ali. Só propriedades **calculadas**.

```ramos
this ou bloco?
Um método só -> Tanto faz. Com this é mais curto
Vários membros para o mesmo tipo -> Bloco
Quero uma propriedade ou algo static -> Bloco
O projeto ainda está no .NET 8 -> this. O bloco é do C# 14
Já tenho extensões antigas funcionando -> Deixe como estão
```

> [!nao] Podem conviver
>
> Uma mesma classe `static` pode ter vários blocos, um por tipo, e também métodos com `this`. Passar um método de uma forma para a outra não quebra quem o chama.

> [!atencao] Propriedade que percorre a lista inteira
>
> `lista.EmQuilos` tem cara de resposta imediata, e por dentro soma todos os itens. Dentro de um laço, isso multiplica o trabalho. Se a conta cresce com o tamanho, pense em um método, como `SomarQuilos()`. Os parênteses avisam que há trabalho.
