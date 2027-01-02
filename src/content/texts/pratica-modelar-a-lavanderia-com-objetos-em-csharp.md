> [!definicao]
>
> **Modelar** é escolher quais classes existem, o que cada uma guarda e qual regra é de quem. Nesta prática você monta a lavanderia da Rute com as peças do módulo: classes, propriedades, interface, classe abstrata e composição.

> [!analogia] O desenho no papel de pão
>
> Antes de montar a loja, Rute sentou com um **papel de pão** e um lápis. Desenhou um balcão, duas máquinas, um varal, e escreveu do lado: "ninguém leva roupa sem pagar". Levou dez minutos, e três erros apareceram ali, quando ainda custavam uma borracha. Código também começa assim. Apagar uma caixinha no papel é mais barato do que apagar uma classe usada em quarenta arquivos.

```animacao
desenho-no-papel-de-pao-cs
```

## As frases da Rute

1. Um **pedido** é de um **cliente** e tem **peças**.
2. Não se acrescenta peça depois que a lavagem começa.
3. Uma **máquina** só aceita o peso que aguenta.
4. Quando fica pronto, o cliente recebe um **aviso**.

Os substantivos sugerem as classes. As frases com "não" e "só" são as **regras**, e cada uma precisa de um dono:

| Regra | Quem tem os dados | Onde mora |
| --- | --- | --- |
| Sem peça nova depois de começar | O pedido sabe a situação | `Pedido.Acrescentar` |
| Respeitar o peso | A máquina sabe o limite | `Maquina.Processar` |
| Avisar quando pronto | Há vários jeitos | `IAvisador`, entregue à `Loja` |

## O programa

```csharp loja.cs
Anotador avisos = new();
Loja loja = new(new Lavadora("L1", 5000), avisos);

Pedido p = new("Célia");
p.Acrescentar(new Peca("camisa", 200, 9.50m));
p.Acrescentar(new Peca("edredom", 2300, 45m));

Console.WriteLine(p);
loja.Atender(p);
Console.WriteLine(p);

Tentar("peça depois de pronto", () => p.Acrescentar(new Peca("meia", 50, 3m)));

Pedido pesado = new("Beto");
pesado.Acrescentar(new Peca("tapete", 9000, 80m));
Tentar("peso demais", () => loja.Atender(pesado));

Console.WriteLine($"avisos enviados: {string.Join(", ", avisos.Enviados)}");

static void Tentar(string nome, Action acao)
{
    try { acao(); Console.WriteLine($"FALHOU: {nome} passou"); }
    catch (InvalidOperationException e) { Console.WriteLine($"ok, recusou: {e.Message}"); }
}

enum Situacao { Recebido, Lavando, Pronto }

record Peca(string Tipo, int Gramas, decimal Preco);

sealed class Pedido(string cliente)
{
    private readonly List<Peca> _pecas = [];

    public string Cliente { get; } = cliente;
    public Situacao Situacao { get; private set; } = Situacao.Recebido;
    public IReadOnlyList<Peca> Pecas => _pecas;
    public int Gramas => _pecas.Sum(x => x.Gramas);
    public decimal Total => _pecas.Sum(x => x.Preco);

    public void Acrescentar(Peca peca)
    {
        if (Situacao != Situacao.Recebido)
            throw new InvalidOperationException("a lavagem já começou");

        _pecas.Add(peca);
    }

    public void Comecar() => Situacao = Situacao.Lavando;
    public void Concluir() => Situacao = Situacao.Pronto;

    public override string ToString()
        => $"{Cliente}: {_pecas.Count} peças, {Total:N2}, {Situacao}";
}

abstract class Maquina(string nome, int limiteEmGramas)
{
    public void Processar(Pedido pedido)
    {
        if (pedido.Gramas > limiteEmGramas)
            throw new InvalidOperationException($"{nome} aguenta {limiteEmGramas} g, vieram {pedido.Gramas} g");

        pedido.Comecar();
        Trabalhar();
        pedido.Concluir();
    }

    protected abstract void Trabalhar();
}

sealed class Lavadora(string nome, int limite) : Maquina(nome, limite)
{
    protected override void Trabalhar() => Console.WriteLine("  água, sabão e giro");
}

interface IAvisador { void Avisar(string cliente); }

sealed class Anotador : IAvisador
{
    public List<string> Enviados { get; } = [];
    public void Avisar(string cliente) => Enviados.Add(cliente);
}

sealed class Loja(Maquina maquina, IAvisador avisador)
{
    public void Atender(Pedido pedido)
    {
        maquina.Processar(pedido);
        avisador.Avisar(pedido.Cliente);
    }
}
```

```bash
dotnet run loja.cs
```

```text saída
Célia: 2 peças, 54,50, Recebido
  água, sabão e giro
Célia: 2 peças, 54,50, Pronto
ok, recusou: a lavagem já começou
ok, recusou: L1 aguenta 5000 g, vieram 9000 g
avisos enviados: Célia
```

As três linhas do fim são o teste das regras: a peça atrasada foi recusada, o tapete também, e só a Célia recebeu aviso. O Beto não, porque o pedido dele nem entrou na máquina.

## Por que assim

**A `Situacao` tem `private set`.** Nenhuma tela escreve "Pronto" por conta própria. Para chegar lá, é preciso passar pela máquina.

**A lista de peças sai como `IReadOnlyList`.** Quem está de fora olha. Para pôr, só por `Acrescentar`, onde está a regra.

**A `Loja` não cria nada.** Ela recebe a máquina e o avisador prontos. Aqui o avisador é um caderninho. Em produção, será e-mail, e a `Loja` não muda uma linha.

**A conferência do peso fica na base.** Toda máquina nova já nasce respeitando o limite.

## Para você fazer

1. Crie uma `Secadora`, e faça a `Loja` passar o pedido pelas duas máquinas. Cuidado: `Concluir` só pode acontecer na última.
2. Impeça `Comecar` em um pedido sem peças.
3. Acrescente a regra "só entrega depois de pago". Quem é o dono dela?
4. Faça um segundo `IAvisador` que escreve na tela, e troque a peça sem mexer na `Loja`.

Estes objetos vão crescer: no módulo de [tipos modernos](/conceitos/record-e-record-struct-em-csharp) eles ficam mais curtos, e em [entidades e value objects](/conceitos/entidades-e-value-objects-em-csharp) ganham regras de gente grande.

> [!atencao] O objeto sem cérebro
>
> Um desenho muito comum tem `Pedido` só com `get; set;` e uma classe `PedidoService` com todas as regras. Aí qualquer arquivo muda a situação sem passar por regra nenhuma. Se uma regra usa só os dados do pedido, ela é **do pedido**.
