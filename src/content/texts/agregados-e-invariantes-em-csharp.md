> [!definicao]
>
> Um **agregado** é um grupo de objetos que só faz sentido **junto**: o pedido e as suas peças. Um deles é a **raiz**, e tudo passa por ela. Assim ela garante as **invariantes**: regras que precisam ser verdade **sempre**, como "no máximo 50 peças".

> [!analogia] A excursão da escola
>
> São vinte crianças e **uma professora**. Quer falar com uma criança? Fale com a professora. Quer pôr mais uma no ônibus? Ela confere se há lugar **e** autorização. Se cada pai pudesse enfiar uma criança pela janela, ninguém saberia quantas estão lá dentro.

```animacao
excursao-da-escola-cs
```

## A janela aberta

```csharp trecho: ruim
public class Pedido
{
    public List<Peca> Pecas { get; set; } = [];
    public decimal Total { get; set; }
}

pedido.Pecas.Add(peca);   // e o Total? e o limite? e se já foi entregue?
```

Quem escreve `Add` precisa **lembrar** de três regras. Em algum lugar, alguém esquece. Uma classe assim, só com `get; set;`, é chamada de **modelo anêmico**.

## Só pela professora

```csharp pedido.cs
var pedido = new Pedido("Ana");
pedido.Por("camisa", 9m);
pedido.Por("vestido", 38m);
Console.WriteLine($"{pedido.Pecas.Count} peças, R$ {pedido.Total:0.00}");

Tentar(() => pedido.Por("tapete", -5m));
pedido.Fechar();
Tentar(() => pedido.Por("meia", 2m));
Tentar(() => new Pedido("Davi").Fechar());
Tentar(() => ((IList<Peca>)pedido.Pecas).Add(new("pela janela", 1m)));

static void Tentar(Action acao)
{
    try { acao(); Console.WriteLine("passou!"); }
    catch (Exception e) when (e is InvalidOperationException or ArgumentOutOfRangeException or NotSupportedException)
    { Console.WriteLine($"recusado ({e.GetType().Name})"); }
}

public record Peca(string Nome, decimal Preco);

public class Pedido(string cliente)   // a raiz do agregado
{
    const int Limite = 50;
    readonly List<Peca> pecas = [];

    public string Cliente { get; } = cliente;
    public IReadOnlyList<Peca> Pecas => pecas.AsReadOnly();   // dá para olhar, e não para mexer
    public decimal Total => pecas.Sum(p => p.Preco);          // calculado: nunca desencontra
    public bool Fechado { get; private set; }

    public void Por(string nome, decimal preco)
    {
        if (Fechado) throw new InvalidOperationException("pedido já fechado");
        if (pecas.Count >= Limite) throw new InvalidOperationException("cesto cheio");
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(preco);
        pecas.Add(new(nome, preco));
    }

    public void Fechar()
    {
        if (pecas.Count == 0) throw new InvalidOperationException("não há o que lavar");
        Fechado = true;
    }
}
```

```bash
dotnet run pedido.cs
```

```text saída
2 peças, R$ 47,00
recusado (ArgumentOutOfRangeException)
recusado (InvalidOperationException)
recusado (InvalidOperationException)
recusado (NotSupportedException)
```

Não existe caminho para um pedido fechado e vazio. Até a tentativa "pela janela", com a conversão para `IList`, é recusada, graças ao `AsReadOnly`.

## Até onde vai um agregado?

A tentação é pôr tudo: o cliente tem pedidos, que têm peças, que têm máquinas. Para trocar um telefone, você carregaria **dez mil linhas**.

```ramos
Estes dois precisam estar certos no mesmo instante?
Sim: o total e as peças -> Mesmo agregado
Não: o pedido e o cadastro do cliente -> Dois agregados
Sim, mas são enormes -> Repense a regra com quem entende do negócio
```

Entre agregados, guarda-se só o **Id**: `public int ClienteId { get; }`. Sem a propriedade de navegação, ninguém muda o cliente "de passagem" por um pedido.

## Um por transação

A regra prática: cada transação muda **um** agregado. Fechou o pedido e precisa dar pontos ao cliente? O pedido anuncia o fato, e os pontos entram **logo depois**, em outra transação. Veja [eventos de domínio](/conceitos/servicos-e-eventos-de-dominio-em-csharp).

Isso também evita que duas pessoas mexendo em coisas diferentes esperem uma pela outra.

## Dois ao mesmo tempo

A raiz garante a regra **na memória**. Duas atendentes abrem o pedido com 49 peças, e cada uma põe uma. Cada cópia está certa, e o banco ficaria com 51. Quem fecha essa porta é a [concorrência otimista](/conceitos/concorrencia-otimista-no-ef-core), com a marca de versão **na raiz**.

## O EF Core aceita?

Sim. Ele preenche o campo privado `pecas` sem passar pelo `Por`. Nos casos comuns, encontra o campo pelo nome. Um repositório que traz a raiz **sempre** com as peças completa o cuidado.

> [!nao] Exceção ou resultado
>
> Pôr peça em pedido fechado é erro de quem programou a tela? Exceção. É algo que a pessoa pode tentar todo dia? Devolva um [resultado](/conceitos/erros-sem-excecao-o-tipo-result-em-csharp).

> [!atencao] Onde há regra
>
> Um cadastro de bairros não tem invariante nenhuma. Ali, `get; set;` está ótimo. Agregado é para o que dói quando fica errado.
