> [!definicao]
>
> **Composição** é montar um objeto com **outros objetos dentro**. Em vez de a classe **ser** um tipo de outra, ela **tem** peças que fazem o trabalho. Trocou a peça, mudou o comportamento, e a classe ficou igual.

> [!analogia] A bicicleta de entregas
>
> Beto precisa de uma bicicleta com cesta. Depois, de uma com farol. No inverno, com cesta, farol e para-lama. Ele não compra **uma bicicleta nova** para cada mistura: tem uma só e **encaixa** as peças. Quebrou o farol? Troca o farol. Se a cesta fosse soldada na fábrica, cada combinação seria um modelo diferente na loja.

```animacao
bicicleta-de-entregas-cs
```

## Onde a herança trava

A lavanderia tem máquinas que pagam com ficha ou com cartão, e que avisam com luz ou com mensagem. Por herança:

```arvore
Lavadora
├── LavadoraDeFicha
│   ├── LavadoraDeFichaComLuz
│   └── LavadoraDeFichaComMensagem
└── LavadoraDeCartao
    ├── LavadoraDeCartaoComLuz
    └── LavadoraDeCartaoComMensagem
```

Duas opções vezes duas dá quatro classes no último andar. Chegou o pagamento por Pix e o aviso por sirene? São três vezes três: nove. E o código do cartão está repetido em três delas.

## Montar com peças

Cada escolha vira um contrato, e a lavadora guarda uma peça de cada:

```csharp montar.cs
Lavadora a = new(new Ficha(), new Luz());
Lavadora b = new(new Cartao(), new Mensagem("Célia"));

a.Lavar(8m);
b.Lavar(8m);

sealed class Lavadora(IPagamento pagamento, IAviso aviso)
{
    public void Lavar(decimal preco)
    {
        pagamento.Cobrar(preco);
        Console.WriteLine("  lavando...");
        aviso.Avisar();
    }
}

interface IPagamento { void Cobrar(decimal valor); }
interface IAviso { void Avisar(); }

sealed class Ficha : IPagamento
{
    public void Cobrar(decimal valor) => Console.WriteLine($"{valor / 2:N0} fichas");
}

sealed class Cartao : IPagamento
{
    public void Cobrar(decimal valor) => Console.WriteLine($"cartão: R$ {valor:N2}");
}

sealed class Luz : IAviso
{
    public void Avisar() => Console.WriteLine("  acende a luz verde");
}

sealed class Mensagem(string cliente) : IAviso
{
    public void Avisar() => Console.WriteLine($"  mensagem para {cliente}");
}
```

```bash
dotnet run montar.cs
```

```text saída
4 fichas
  lavando...
  acende a luz verde
cartão: R$ 8,00
  lavando...
  mensagem para Célia
```

A `Lavadora` é **uma**. Pix e sirene entram como duas classes pequenas, e todas as nove combinações passam a existir. O código do cartão mora em um lugar só.

Repare nas linhas de `new`: é ali que se monta a bicicleta. Em um sistema de verdade, quem encaixa as peças é a [injeção de dependência](/conceitos/injecao-de-dependencia-no-aspnet).

## Trocar com o programa rodando

Um objeto não muda de classe depois de criado. Uma peça, sim:

```csharp trocar.cs
Lavadora l = new() { Programa = new Normal() };
l.Rodar();

l.Programa = new Delicado();
l.Rodar();

sealed class Lavadora
{
    public required IPrograma Programa { get; set; }
    public void Rodar() => Console.WriteLine($"{Programa.Graus} graus, {Programa.Minutos} minutos");
}

interface IPrograma { int Graus { get; } int Minutos { get; } }

sealed class Normal : IPrograma { public int Graus => 40; public int Minutos => 60; }
sealed class Delicado : IPrograma { public int Graus => 20; public int Minutos => 25; }
```

```bash
dotnet run trocar.cs
```

```text saída
40 graus, 60 minutos
20 graus, 25 minutos
```

## Repassar o que interessa

Com herança, você recebe **tudo** da base, querendo ou não. Olhe este cesto que herda de uma lista:

```csharp vaza.cs
CestoErrado c = new();
c.Guardar("camisa");
c.Add("sofá");
Console.WriteLine(c.Count);

c.Clear();
Console.WriteLine(c.Count);

class CestoErrado : List<string>
{
    public void Guardar(string peca) { if (peca != "sofá") Add(peca); }
}
```

```bash
dotnet run vaza.cs
```

```text saída
2
0
```

O sofá entrou, e depois alguém esvaziou o cesto inteiro. A regra não valeu, porque `Add` e `Clear` vieram junto. Com composição, a lista fica **dentro**, privada, e o cesto mostra só o que quer:

```csharp guarda.cs
Cesto c = new();
c.Guardar("camisa");
c.Guardar("sofá");
Console.WriteLine(c.Quantas);

sealed class Cesto
{
    private readonly List<string> _pecas = [];

    public int Quantas => _pecas.Count;
    public void Guardar(string peca) { if (peca != "sofá") _pecas.Add(peca); }
}
```

```bash
dotnet run guarda.cs
```

```text saída
1
```

Agora não há como driblar.

## Comparar

| | Herança | Composição |
| --- | --- | --- |
| Frase | É um tipo de | Tem um |
| Quantas | Uma base | Quantas peças precisar |
| Trocar rodando | Não | Sim |
| Combinações | Multiplicam classes | Somam classes |
| Testar | Vem com a base inteira | Peça falsa no lugar da real |
| Custo | Menos linhas no começo | Uma linha para repassar cada chamada |

```ramos
Herança ou composição?
As variações se combinam entre si -> Composição
Quero aproveitar código de outra classe -> Composição
É uma família pequena, com uma sequência fixa -> Herança, com classe abstrata
O framework pede que eu herde -> Herança, com o mínimo de código dentro
```

> [!nao] As peças têm nome
>
> Trocar o **jeito de fazer** por uma peça é o padrão Strategy, que aparece em [Strategy e Factory](/conceitos/strategy-e-factory-com-injecao-de-dependencia-no-dotnet). Embrulhar uma peça em outra é o [Decorator](/conceitos/decorator-em-csharp). Você acabou de usar o primeiro.

> [!atencao] Peça demais também cansa
>
> Uma `Lavadora` que recebe onze peças no construtor está fazendo onze coisas. A composição não conserta isso sozinha, só deixa à vista. Passou de quatro ou cinco, procure duas ou três que andam sempre juntas e junte-as em uma classe.
