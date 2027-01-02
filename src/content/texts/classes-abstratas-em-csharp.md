> [!definicao]
>
> Uma classe **abstract** (abstrata) é uma base **incompleta**. Não se cria objeto dela. Ela traz partes prontas e deixa outras em branco, os **métodos abstratos**, que cada filha é obrigada a escrever.

> [!analogia] A partitura com o solo em branco
>
> O maestro entrega à banda a partitura. A entrada está escrita, e o final também. No meio há oito compassos em branco com um recado: "**solo**". O saxofonista toca uma coisa ali, e a pianista, outra. Ninguém pode pular o solo, e ninguém mexe na entrada nem no final. Com o solo em branco, a música ainda não pode ser tocada: falta alguém preencher.

```animacao
partitura-com-solo-em-branco-cs
```

## O passo que varia

Toda máquina faz o mesmo: trava a porta, **trabalha** e destrava. O trabalho é que muda.

```csharp maquinas.cs
Maquina[] todas = [new Lavadora(), new Secadora()];
foreach (Maquina m in todas) m.Rodar();

abstract class Maquina
{
    public void Rodar()
    {
        Console.WriteLine("Porta travada");
        Trabalhar();
        Console.WriteLine("Porta destravada");
    }

    protected abstract void Trabalhar();
}

class Lavadora : Maquina
{
    protected override void Trabalhar() => Console.WriteLine("  água, sabão e giro");
}

class Secadora : Maquina
{
    protected override void Trabalhar() => Console.WriteLine("  ar quente e giro");
}
```

```bash
dotnet run maquinas.cs
```

```text saída
Porta travada
  água, sabão e giro
Porta destravada
Porta travada
  ar quente e giro
Porta destravada
```

- `abstract class` diz que a classe não se usa sozinha.
- `protected abstract void Trabalhar();` é o compasso em branco. Termina em `;`, sem corpo.
- `Rodar` **não** é virtual. A ordem dos passos está garantida, e nenhuma filha esquece de travar a porta.

Esse desenho se chama **Template Method**, "método modelo": a base manda na sequência e as filhas preenchem o passo.

## As duas proteções

Não dá para criar a incompleta:

```csharp criar.cs
Maquina m = new Maquina();

abstract class Maquina
{
    public abstract void Trabalhar();
}
```

```bash
dotnet run criar.cs
```

```text saída
criar.cs(1,13): error CS0144: Cannot create an instance of the abstract type or interface 'Maquina'
```

E não dá para esquecer o solo:

```csharp esquecer.cs
abstract class Maquina
{
    public abstract void Trabalhar();
}

class Passadeira : Maquina
{
}
```

```bash
dotnet run esquecer.cs
```

```text saída
esquecer.cs(6,7): error CS0534: 'Passadeira' does not implement inherited abstract member 'Maquina.Trabalhar()'
```

Com `virtual`, esquecer passaria em silêncio. Com `abstract`, o programa nem compila. É essa a grande vantagem.

## virtual ou abstract?

| | `virtual` | `abstract` |
| --- | --- | --- |
| Tem corpo na base | Sim | Não |
| A filha precisa escrever | Só se quiser | Obrigatório |
| Onde pode estar | Qualquer classe | Só em classe abstrata |
| Quando usar | Há um comportamento padrão bom | Não existe padrão que faça sentido |

## Com dados e construtor

Uma classe abstrata pode guardar o que é comum a todas:

```csharp servico.cs
Servico s = new PorQuilo(precoPorQuilo: 14m);
Console.WriteLine($"{s.Nome}: {s.Cobrar(2.5m):N2}");

abstract class Servico(string nome)
{
    public string Nome { get; } = nome;

    public decimal Cobrar(decimal quantidade)
    {
        decimal valor = Calcular(quantidade);
        return Math.Max(valor, 10m);
    }

    protected abstract decimal Calcular(decimal quantidade);
}

class PorQuilo(decimal precoPorQuilo) : Servico("por quilo")
{
    protected override decimal Calcular(decimal quantidade) => quantidade * precoPorQuilo;
}
```

```bash
dotnet run servico.cs
```

```text saída
por quilo: 35,00
```

O valor mínimo de 10 reais vale para todo serviço, presente e futuro, porque mora na base.

## Abstrata ou interface?

```ramos
O que eu tenho em comum?
Dados e código iguais, com um passo diferente -> Classe abstrata
Só a promessa de saber fazer algo -> Interface
A classe já herda de outra -> Interface. Base só pode haver uma
Quero as duas coisas -> Interface para fora, e uma abstrata que ajuda quem quiser
```

Na dúvida, comece pela [interface](/conceitos/interfaces-em-csharp). Ela prende menos.

> [!nao] Exemplos que já estão no .NET
>
> `Stream` é abstrata: arquivo, rede e memória são filhas dela, e todas leem e gravam do mesmo jeito. `TimeProvider`, o relógio que se pode trocar em testes, também.

> [!atencao] A base que sabe das filhas
>
> Se dentro de `Maquina` aparece `if (this is Lavadora)`, o desenho virou do avesso. A base não deve conhecer quem herda dela. O que é da lavadora vai para a lavadora, em um método abstrato ou virtual.
