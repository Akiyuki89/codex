> [!definicao]
>
> Uma **propriedade** é um dado que passa por um porteiro. Por fora, usa-se como variável: `p.Pecas = 4`. Por dentro há dois trechos de código, o **get**, que entrega o valor, e o **set**, que recebe o novo e pode recusar.

> [!analogia] O termostato da parede
>
> Na parede há um mostrador: 21 graus. Você **lê** o número e **gira** o botão. Se tentar 90, ele não deixa. Atrás da parede há uma caldeira com canos e válvulas, e ninguém enfia a mão lá. Se um dia trocarem a caldeira a gás por uma elétrica, o mostrador continua igual. A propriedade é o termostato. O campo é a caldeira.

```animacao
termostato-na-parede-cs
```

## A forma do dia a dia

```csharp simples.cs
Maquina m = new();
m.Nome = "Lavadora 1";
m.Graus = 40;
Console.WriteLine($"{m.Nome}: {m.Graus} graus");

class Maquina
{
    public string Nome { get; set; } = "sem nome";
    public int Graus { get; set; } = 30;
}
```

```bash
dotnet run simples.cs
```

```text saída
Lavadora 1: 40 graus
```

`{ get; set; }` é a propriedade **automática**: o compilador cria o campo escondido e os dois trechos. O `= 30` é o valor de quem não preencher.

## Com regra

```csharp regra.cs
Maquina m = new();
m.Graus = 40;
Console.WriteLine(m.Graus);

m.Graus = 200;
Console.WriteLine(m.Graus);

class Maquina
{
    private int _graus = 30;

    public int Graus
    {
        get => _graus;
        set => _graus = Math.Clamp(value, 20, 90);
    }
}
```

```bash
dotnet run regra.cs
```

```text saída
40
90
```

`value` é o que veio do outro lado do `=`. `Math.Clamp` segura o número entre 20 e 90. Quem usa a máquina escreve `m.Graus = 200` sem saber da regra, e ela vale assim mesmo. Com a palavra [field](/conceitos/a-palavra-field-nas-propriedades-em-csharp), nem o `_graus` é preciso declarar.

## Quem pode mudar

| Escrita | Ler de fora | Mudar de fora | Mudar por dentro |
| --- | --- | --- | --- |
| `{ get; set; }` | Sim | Sim | Sim |
| `{ get; private set; }` | Sim | Não | Sim |
| `{ get; init; }` | Sim | Só na criação | Só na criação |
| `{ get; }` | Sim | Não | Só no construtor |

`private set` é a mais útil para objetos com vida própria. O estado é público para **olhar**, e muda só pelos métodos:

```csharp estado.cs
Pedido p = new();
p.Acrescentar(3);
p.Acrescentar(2);
Console.WriteLine($"{p.Pecas} peças, vazio? {p.Vazio}");

class Pedido
{
    public int Pecas { get; private set; }
    public bool Vazio => Pecas == 0;

    public void Acrescentar(int quantas)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantas);
        Pecas += quantas;
    }
}
```

```bash
dotnet run estado.cs
```

```text saída
5 peças, vazio? False
```

`Vazio` é uma propriedade **calculada**: a seta diz "toda vez que perguntarem, faça esta conta". Ela não guarda nada, então nunca fica desatualizada.

## init e required

```csharp ficha.cs
Cliente c = new() { Nome = "Célia", Telefone = "5555-0101" };
Console.WriteLine($"{c.Nome}, {c.Telefone}");

class Cliente
{
    public required string Nome { get; init; }
    public string? Telefone { get; init; }
}
```

```bash
dotnet run ficha.cs
```

```text saída
Célia, 5555-0101
```

- **init**: dá para preencher nas chaves da criação, e depois nunca mais.
- **required**: quem cria é **obrigado** a preencher.

Os dois enganos possíveis, e o que o compilador diz:

```csharp enganos.cs
Cliente a = new() { Telefone = "5555-0101" };
Cliente b = new() { Nome = "Beto" };
b.Nome = "Alberto";

class Cliente
{
    public required string Nome { get; init; }
    public string? Telefone { get; init; }
}
```

```bash
dotnet run enganos.cs
```

```text saída
enganos.cs(1,13): error CS9035: Required member 'Cliente.Nome' must be set in the object initializer or attribute constructor.
enganos.cs(3,1): error CS8852: Init-only property or indexer 'Cliente.Nome' can only be assigned in an object initializer, or on 'this' or 'base' in an instance constructor or an 'init' accessor.
```

O primeiro recado: o membro obrigatório `Nome` precisa ser preenchido. O segundo: um `init` só aceita valor na criação.

```ramos
Campo ou propriedade?
É público -> Propriedade, sempre
É detalhe de dentro da classe -> Campo privado, com sublinhado na frente
Sai de uma conta com outros dados -> Propriedade calculada, com a seta
É uma lista -> Propriedade só com get
```

> [!nao] Por que não deixar o campo público?
>
> Porque a regra sempre chega depois. Trocar um campo público por uma propriedade, mais tarde, obriga a recompilar quem usa. E muitas ferramentas, como o [conversor de JSON](/conceitos/json-com-system-text-json-em-csharp), só enxergam propriedades.

> [!atencao] get que trabalha demais
>
> Quem escreve `p.Total` espera uma resposta imediata e pode repetir isso em um laço. Se para responder é preciso ir ao banco ou ler um arquivo, faça um **método**, como `BuscarTotal()`. O nome com parênteses avisa que custa.
