> [!definicao]
>
> Uma **classe** descreve um tipo de coisa: quais **dados** ela guarda e o que ela **sabe fazer**. Um **objeto** é uma dessas coisas, criada de verdade na memória. De uma classe saem quantos objetos você quiser.

> [!analogia] A forminha de biscoito
>
> Existe **uma** forminha de estrela na cozinha. Com ela saem trinta biscoitos. Todos têm o mesmo formato, e cada um recebe a sua cobertura: um de chocolate, outro de limão. Morder um biscoito não machuca os outros. A forminha é a **classe**. Os biscoitos são os **objetos**. E ninguém come a forminha.

```animacao
forminha-e-biscoitos-cs
```

## O problema: dados soltos

Até aqui, cada informação morava em uma variável. Com dois pedidos, a coisa começa a desandar:

```csharp
string cliente1 = "Célia";
int pecas1 = 4;
string cliente2 = "Beto";
int pecas2 = 2;
```

Nada diz que `cliente1` e `pecas1` andam juntos. Com cem pedidos, não há como continuar.

## A primeira classe

```csharp pedido.cs
Pedido a = new Pedido();
a.Cliente = "Célia";
a.Pecas = 4;

Pedido b = new Pedido();
b.Cliente = "Beto";
b.Pecas = 2;

Console.WriteLine($"{a.Cliente}: {a.Total()}");
Console.WriteLine($"{b.Cliente}: {b.Total()}");

class Pedido
{
    public string Cliente = "";
    public int Pecas;

    public decimal Total()
    {
        return Pecas * 9.50m;
    }
}
```

```bash
dotnet run pedido.cs
```

```text saída
Célia: 38,00
Beto: 19,00
```

Leia a parte de baixo primeiro:

- `class Pedido { ... }` é a forminha. O nome começa com maiúscula.
- `Cliente` e `Pecas` são **campos**: os dados que cada pedido carrega.
- `Total()` é um **método**: uma ação que o pedido sabe fazer com os próprios dados.
- `public` quer dizer "quem está de fora pode usar". As outras opções estão em [modificadores de acesso](/conceitos/modificadores-de-acesso-em-csharp).

Agora a de cima. `new Pedido()` faz um objeto novo, e o ponto entra nele: `a.Cliente` é "o cliente **do** pedido a".

Em um arquivo só, as classes ficam **depois** dos comandos. Se vierem antes, o compilador recusa.

## Cada um com os seus dados

Dentro de `Total()`, a palavra `Pecas` quer dizer "as **minhas** peças". Quando você chama `a.Total()`, o método olha as de `a`. Em `b.Total()`, as de `b`. O código é um só, e os dados mudam.

Quando quiser deixar isso explícito, escreva `this`, que é "este objeto aqui":

```csharp este.cs
Cesto c = new();
c.Encher(3);
c.Encher(2);
Console.WriteLine(c.Pecas);

class Cesto
{
    public int Pecas;

    public void Encher(int pecas)
    {
        this.Pecas += pecas;
    }
}
```

```bash
dotnet run este.cs
```

```text saída
5
```

Repare também em `Cesto c = new();`. Como o tipo já está à esquerda, não é preciso repeti-lo. Vale o contrário: `var c = new Cesto();`.

## Duas variáveis, um objeto

```csharp mesmo.cs
Pedido a = new() { Cliente = "Célia" };
Pedido b = a;

b.Cliente = "Ana";

Console.WriteLine(a.Cliente);
Console.WriteLine(ReferenceEquals(a, b));

class Pedido
{
    public string Cliente = "";
}
```

```bash
dotnet run mesmo.cs
```

```text saída
Ana
True
```

`b = a` não fez outro biscoito. Deu um segundo nome ao mesmo. Classes são **tipos por referência**, e a história completa está em [valor e referência](/conceitos/tipos-por-valor-e-por-referencia-em-csharp).

As chaves em `new() { Cliente = "Célia" }` preenchem os dados na criação. Elas têm o nome de **inicializador de objeto**.

## O que pôr em uma classe

| Membro | Para quê | Exemplo |
| --- | --- | --- |
| Campo | Guardar um dado por dentro | `int pecas;` |
| [Propriedade](/conceitos/propriedades-init-e-required-em-csharp) | Mostrar um dado, com regras | `public int Pecas { get; set; }` |
| [Construtor](/conceitos/construtores-e-construtor-primario-em-csharp) | Montar o objeto já certo | `public Pedido(string cliente)` |
| Método | Fazer algo | `public decimal Total()` |
| [Evento](/conceitos/eventos-em-csharp) | Avisar que algo aconteceu | `public event Action? Pronto;` |

```ramos
Isto merece uma classe?
Vários dados que andam sempre juntos -> Sim
Uma coisa com nome no negócio: pedido, cliente, máquina -> Sim
Dois números que só um método usa -> Não, uma tupla resolve
Só dados, sem ações, que não mudam -> Um record
```

> [!nao] Instância é outro nome
>
> Nos textos você vai ler "**instância** de Pedido" e "instanciar um Pedido". Instância é o objeto, e instanciar é usar `new`.

> [!atencao] A classe que faz tudo
>
> O começo costuma ter uma classe `Lavanderia` com cliente, pedido, máquina, caixa e e-mail dentro, e duas mil linhas. Uma classe boa cabe em uma frase sem a palavra "e": "um pedido sabe quanto custa". Se precisou de dois "e", são três classes.
