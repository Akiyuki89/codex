> [!definicao]
>
> **Herança** é criar uma classe a partir de outra. A nova, chamada **filha** ou derivada, já nasce com tudo o que a **base** tem e acrescenta o que é dela.

> [!analogia] O bolo da avó
>
> A avó tem uma receita de **massa básica**: farinha, ovos, açúcar, forno. O bolo de cenoura é a massa básica **mais** cenoura. O de laranja é a massa básica **mais** suco. Ninguém reescreve a parte da farinha em cada folha: a receita começa com "faça a massa básica e...". Melhorou a massa? Melhoraram todos os bolos.

```animacao
bolo-basico-da-avo-cs
```

## Base e filha

```csharp maquinas.cs
Secadora s = new();
s.Nome = "Secadora 1";
s.Graus = 60;

s.Ligar();
s.Secar();
s.Desligar();

class Maquina
{
    public string Nome { get; set; } = "";

    public void Ligar() => Console.WriteLine($"{Nome} ligada");
    public void Desligar() => Console.WriteLine($"{Nome} desligada");
}

class Secadora : Maquina
{
    public int Graus { get; set; }

    public void Secar() => Console.WriteLine($"Secando a {Graus} graus");
}
```

```bash
dotnet run maquinas.cs
```

```text saída
Secadora 1 ligada
Secando a 60 graus
Secadora 1 desligada
```

O `: Maquina` diz "esta classe parte daquela". A `Secadora` nunca declarou `Nome` nem `Ligar`, e tem os dois.

## Uma filha serve no lugar da base

Toda secadora **é** uma máquina. Por isso, onde se pede uma `Maquina`, cabe qualquer filha:

```csharp lista.cs
List<Maquina> todas = [new Secadora { Nome = "S1" }, new Lavadora { Nome = "L1" }];

foreach (Maquina m in todas)
{
    m.Ligar();

    if (m is Lavadora lavadora)
    {
        Console.WriteLine($"  cabe {lavadora.Litros} litros");
    }
}

class Maquina
{
    public string Nome { get; set; } = "";
    public void Ligar() => Console.WriteLine($"{Nome} ligada");
}

class Secadora : Maquina;

class Lavadora : Maquina
{
    public int Litros { get; set; } = 80;
}
```

```bash
dotnet run lista.cs
```

```text saída
S1 ligada
L1 ligada
  cabe 80 litros
```

Dentro da lista, só se vê o que toda máquina tem. Para usar algo só da lavadora, pergunte com `is`. Ele confere e, se for, já entrega a variável com o tipo certo. Veja [pattern matching](/conceitos/pattern-matching-is-e-switch-em-csharp).

Uma classe sem nada a acrescentar pode terminar em `;`, como a `Secadora` daqui.

## O construtor da base

Se a base exige dados para nascer, a filha tem de passá-los com `: base(...)`:

```csharp construir.cs
Lavadora l = new("L1", 80);
Console.WriteLine($"{l.Nome}, {l.Litros} litros");

class Maquina
{
    public string Nome { get; }

    public Maquina(string nome)
    {
        Console.WriteLine("1. monta a base");
        Nome = nome;
    }
}

class Lavadora : Maquina
{
    public int Litros { get; }

    public Lavadora(string nome, int litros) : base(nome)
    {
        Console.WriteLine("2. monta a filha");
        Litros = litros;
    }
}
```

```bash
dotnet run construir.cs
```

```text saída
1. monta a base
2. monta a filha
L1, 80 litros
```

Primeiro a massa, depois a cenoura. Com [construtor primário](/conceitos/construtores-e-construtor-primario-em-csharp) fica mais curto: `class Lavadora(string nome, int litros) : Maquina(nome)`.

## O que a filha alcança

| Membro da base | A filha usa? | Quem está de fora usa? |
| --- | --- | --- |
| `public` | Sim | Sim |
| `protected` | Sim | Não |
| `private` | Não, mas ele está lá dentro | Não |

Os dados privados da base existem no objeto. A filha só não mexe neles diretamente: passa pelos métodos da base.

## Uma base só

Em C#, uma classe herda de **uma** outra. Quem não diz nada herda de `object`, e é por isso que tudo tem [ToString](/conceitos/tostring-e-a-exibicao-de-objetos-em-csharp). Para prometer várias capacidades, use [interfaces](/conceitos/interfaces-em-csharp), que não têm esse limite.

```ramos
Devo herdar?
"X é um tipo de Y" é verdade em qualquer situação -> Herança pode servir
"X tem um Y" ou "X usa um Y" -> Composição
Só quero aproveitar três métodos -> Composição, ou uma classe à parte
Quero tratar coisas diferentes do mesmo jeito -> Interface
```

> [!nao] A árvore que cresce para baixo
>
> `Maquina`, `Lavadora`, `LavadoraIndustrial`, `LavadoraIndustrialComSecagem`... Depois do segundo andar, mexer na base passa a dar medo. Uma base e as filhas diretas cobrem quase todos os casos bons.

> [!atencao] O quadrado que é retângulo
>
> Na escola, todo quadrado é um retângulo. No código, um `Retangulo` deixa mudar a largura sem mexer na altura, e um quadrado não pode deixar. Quem recebe um retângulo e ganha um quadrado leva um susto. A frase "é um tipo de" precisa valer para o **comportamento**, e não só para o nome. Isso tem artigo: [substituição de Liskov](/conceitos/substituicao-de-liskov-em-csharp).
