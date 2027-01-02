> [!definicao]
>
> O **construtor** é um método especial, com o mesmo nome da classe, que roda na hora do `new`. Ele recebe o que é obrigatório, confere e deixa o objeto pronto para uso.

> [!analogia] A pulseira da maternidade
>
> Na maternidade, o bebê recebe uma **pulseira** com o nome da mãe e a hora, ainda na sala de parto. Ninguém leva o bebê para o berçário e deixa para preencher depois. Depois seria tarde: haveria doze bebês sem nome. O construtor é a pulseira. Objeto **sem** os dados essenciais não chega a nascer.

```animacao
pulseira-da-maternidade-cs
```

## Um objeto que nasce pela metade

Sem construtor, nada impede isto:

```csharp
Pedido p = new Pedido();
Console.WriteLine(p.Cliente.Length);
```

Um pedido sem cliente e sem peças passou pela criação sem reclamar. O problema vai aparecer longe dali, na tela de outra pessoa.

## Exigir na entrada

```csharp pulseira.cs
Pedido p = new Pedido("Célia", 4);
Console.WriteLine($"{p.Cliente}, {p.Pecas} peças");

class Pedido
{
    public string Cliente { get; }
    public int Pecas { get; }

    public Pedido(string cliente, int pecas)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(cliente);
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(pecas);

        Cliente = cliente;
        Pecas = pecas;
    }
}
```

```bash
dotnet run pulseira.cs
```

```text saída
Célia, 4 peças
```

- O construtor é `public Pedido(...)`, sem `void` e sem tipo de retorno.
- As duas primeiras linhas **conferem**. Se algo estiver errado, o objeto não é criado.
- `{ get; }` é um dado que só se lê. Ele recebe o valor no construtor e não muda mais.

Quem esquecer os dados é avisado antes de rodar:

```csharp esqueci.cs
Pedido p = new Pedido();

class Pedido
{
    public Pedido(string cliente) { }
}
```

```bash
dotnet run esqueci.cs
```

```text saída
esqueci.cs(1,16): error CS7036: There is no argument given that corresponds to the required parameter 'cliente' of 'Pedido.Pedido(string)'
```

E quem passar lixo descobre na hora, no lugar certo:

```csharp vazio.cs
Maquina m = new Maquina(-3);

class Maquina
{
    public int Litros { get; }

    public Maquina(int litros)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(litros);
        Litros = litros;
    }
}
```

```bash
dotnet run vazio.cs
```

```text saída
Unhandled exception. System.ArgumentOutOfRangeException: litros ('-3') must be a non-negative and non-zero value. (Parameter 'litros')
```

## Construtor primário

Copiar cada parâmetro para um campo cansa. Desde o C# 12, os parâmetros podem ir na linha do nome:

```csharp primario.cs
Caixa caixa = new("Balcão", 50m);
caixa.Receber(20m);
Console.WriteLine(caixa.Resumo());

class Caixa(string nome, decimal troco)
{
    private decimal _saldo = troco;

    public void Receber(decimal valor) => _saldo += valor;
    public string Resumo() => $"{nome}: {_saldo:N2}";
}
```

```bash
dotnet run primario.cs
```

```text saída
Balcão: 70,00
```

`nome` e `troco` valem na classe **inteira**, e não só na criação. É muito usado para receber peças de trabalho: `class Balcao(Impressora impressora)`.

| | Construtor comum | Construtor primário |
| --- | --- | --- |
| Conferir os dados | À vontade, no corpo | Só na linha de cada campo |
| Linhas | Mais | Menos |
| O parâmetro pode mudar depois | Não existe depois | Pode, sem proteção |
| Bom para | Regras e conferências | Guardar peças de trabalho |

## Mais de um construtor

Um construtor pode aproveitar outro com `: this(...)`:

```csharp dois.cs
Console.WriteLine(new Entrega("Rua A, 10").Resumo);
Console.WriteLine(new Entrega("Rua B, 20", 15m).Resumo);

class Entrega
{
    public string Resumo { get; }

    public Entrega(string endereco, decimal taxa)
    {
        Resumo = $"{endereco}, taxa {taxa:N2}";
    }

    public Entrega(string endereco) : this(endereco, 8m) { }
}
```

```bash
dotnet run dois.cs
```

```text saída
Rua A, 10, taxa 8,00
Rua B, 20, taxa 15,00
```

O segundo só completa o que falta e passa adiante. A regra fica escrita uma vez.

```ramos
Construtor ou chaves?
Sem este dado o objeto não faz sentido -> Construtor, ou required
O dado é um detalhe opcional -> Propriedade, preenchida nas chaves
Preciso conferir dois dados juntos -> Construtor
```

> [!nao] E quando não escrevo nenhum?
>
> O compilador põe um construtor vazio, sem parâmetros. Assim que você escreve o seu, o vazio **some**. Por isso um `new Pedido()` que funcionava pode parar de compilar.

> [!atencao] Trabalho pesado no construtor
>
> Ler arquivo, chamar a internet ou abrir banco dentro do construtor prende o programa em um `new` de aparência inocente, e ele não aceita `await`. O construtor **confere e guarda**. O trabalho vai para um método com nome.
