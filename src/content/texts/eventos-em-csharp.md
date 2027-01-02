> [!definicao]
>
> Um **evento** é um aviso público de uma classe: "aconteceu isto". Quem quiser se **inscreve**, com um método a ser chamado. A classe avisa todos os inscritos sem conhecer nenhum deles.

> [!analogia] O sino da padaria
>
> Quando o pão sai do forno, o padeiro toca o **sino**. Ele não telefona para ninguém e não sabe quem está na calçada. Dona Célia ouve e atravessa a rua. O cachorro ouve e late. Quem se mudou de bairro não ouve mais. Se ninguém estiver por perto, o sino toca igual. E só o **padeiro** toca: freguês nenhum pode puxar a corda.

```animacao
sino-da-padaria-cs
```

## O sino

```csharp sino.cs
Lavadora l = new();

l.Terminou += AvisarCliente;
l.Terminou += () => Console.WriteLine("  acende a luz verde");

l.Lavar();

l.Terminou -= AvisarCliente;
l.Lavar();

static void AvisarCliente() => Console.WriteLine("  mensagem para a Célia");

class Lavadora
{
    public event Action? Terminou;

    public void Lavar()
    {
        Console.WriteLine("lavando...");
        Terminou?.Invoke();
    }
}
```

```bash
dotnet run sino.cs
```

```text saída
lavando...
  mensagem para a Célia
  acende a luz verde
lavando...
  acende a luz verde
```

- `public event Action? Terminou;` declara o sino. O tipo é um [delegate](/conceitos/delegates-func-e-action-em-csharp).
- `+=` põe alguém para ouvir, e `-=` tira.
- `Terminou?.Invoke()` toca. O `?.` cobre o caso de não haver ouvinte: sem inscritos, o evento é `null`.

A `Lavadora` não sabe o que é mensagem nem luz. Amanhã alguém liga um terceiro aviso, e ela não muda.

## Por que a palavra event

Sem ela, `Terminou` seria um delegate público, e qualquer um poderia disparar o aviso ou apagar a lista. Com ela, de fora só dá para entrar e sair:

```csharp defora.cs
Lavadora l = new();
l.Terminou();

class Lavadora
{
    public event Action? Terminou;
    public void Lavar() => Terminou?.Invoke();
}
```

```bash
dotnet run defora.cs
```

```text saída
defora.cs(2,3): error CS0070: The event 'Lavadora.Terminou' can only appear on the left hand side of += or -= (except when used from within the type 'Lavadora')
```

O freguês não puxa a corda.

## Mandar dados junto

Por costume, um evento do .NET usa `EventHandler<T>`, que entrega duas coisas: **quem** avisou e os **dados**.

```csharp dados.cs
Lavadora l = new("L1");

l.Terminou += (quem, dados) =>
{
    string nome = quem is Lavadora lav ? lav.Nome : "?";
    Console.WriteLine($"{nome}: {dados.Cliente}, {dados.Minutos} min");
};

l.Lavar("Célia", 42);

class LavagemTerminou(string cliente, int minutos) : EventArgs
{
    public string Cliente { get; } = cliente;
    public int Minutos { get; } = minutos;
}

class Lavadora(string nome)
{
    public string Nome { get; } = nome;
    public event EventHandler<LavagemTerminou>? Terminou;

    public void Lavar(string cliente, int minutos)
        => Terminou?.Invoke(this, new LavagemTerminou(cliente, minutos));
}
```

```bash
dotnet run dados.cs
```

```text saída
L1: Célia, 42 min
```

Em código só seu, um `event Action<LavagemTerminou>` com um [record](/conceitos/record-e-record-struct-em-csharp) é mais curto e funciona igual. O formato com `EventHandler` é o que as bibliotecas usam.

## Um ouvinte que falha

Os inscritos são chamados **em fila**, um depois do outro, na mesma hora. Se um deles lança erro, os seguintes não são avisados:

```csharp fila.cs
Lavadora l = new();
l.Terminou += () => Console.WriteLine("1. luz");
l.Terminou += () => throw new InvalidOperationException("sem sinal");
l.Terminou += () => Console.WriteLine("3. mensagem");

try { l.Lavar(); }
catch (InvalidOperationException e) { Console.WriteLine($"parou: {e.Message}"); }

class Lavadora
{
    public event Action? Terminou;
    public void Lavar() => Terminou?.Invoke();
}
```

```bash
dotnet run fila.cs
```

```text saída
1. luz
parou: sem sinal
```

A mensagem nunca saiu. Por isso, quem ouve deve cuidar dos próprios erros e ser **rápido**: um ouvinte demorado segura a máquina.

## Evento, método ou mensagem?

| Situação | Use |
| --- | --- |
| Preciso de uma resposta | Chamada de método |
| Quero só contar o que houve, no mesmo programa | Evento |
| O outro lado está em outro servidor, ou não pode perder o aviso | [Fila de mensagens](/conceitos/rabbitmq-com-dotnet) |

```ramos
Devo criar um evento?
A classe não deve conhecer quem reage -> Sim
Pode haver zero, um ou dez interessados -> Sim
Sempre há exatamente um, e ele é necessário -> Não. Receba uma interface no construtor
```

> [!nao] Onde mais aparecem
>
> Telas usam eventos para tudo: `Click`, `TextChanged`. No lado do servidor eles são menos comuns, e a ideia volta com outro nome em [eventos de domínio](/conceitos/observer-e-eventos-de-dominio-em-csharp).

> [!atencao] Esquecer o -=
>
> A inscrição é uma ligação do **sino para o ouvinte**. Se uma tela fechada continua inscrita em um relógio que vive para sempre, o relógio a segura na memória e ainda a chama. Quem se inscreve em algo que dura mais do que ele precisa cancelar, em geral no [Dispose](/conceitos/idisposable-e-a-instrucao-using-em-csharp). E uma lambda sem nome não dá para cancelar depois: guarde-a em uma variável.
