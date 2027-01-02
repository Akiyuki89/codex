> [!definicao]
>
> **Segregação de interfaces** é preferir várias interfaces **pequenas** a uma grande. Quem só consulta pedidos não deveria receber, junto, o poder de apagá-los. Cada um pede **exatamente** o que usa.

> [!analogia] O molho de chaves
>
> O rapaz da entrega precisa abrir **o portão**. Dão a ele o molho com trinta chaves, cofre incluído, "porque já está pronto". Ele tem de achar a certa, e a Rute perde o sono. Se trocarem a fechadura do **cofre**, é preciso recolher o molho **dele** também. Uma chave resolvia.

```animacao
molho-de-chaves-cs
```

## O molho

```csharp trecho
public interface IPedidos
{
    Pedido? Achar(int id);
    List<Pedido> Listar(Filtro f);
    void Gravar(Pedido p);
    void Apagar(int id);
    void Estornar(int id);
    byte[] GerarRelatorioAnual(int ano);
}
```

O painel que mostra os pedidos prontos na parede recebe isso tudo. No teste dele, o dublê precisa de **seis** métodos, e cinco lançam `NotImplementedException`.

## As chaves, separadas

```csharp painel.cs
var pedidos = new Pedidos();
var painel = new PainelDaParede(pedidos);      // recebe a mesma classe…
var balcao = new Balcao(pedidos);              // …por portas diferentes

balcao.Receber(new(1, "Ana", Pronto: true));
balcao.Receber(new(2, "Davi", Pronto: false));
painel.Mostrar();

record Pedido(int Id, string Cliente, bool Pronto);

interface IListarProntos { IEnumerable<Pedido> Prontos(); }
interface IGravarPedido { void Gravar(Pedido p); }

class Pedidos : IListarProntos, IGravarPedido   // uma classe, duas interfaces
{
    readonly List<Pedido> lista = [];
    public void Gravar(Pedido p) => lista.Add(p);
    public IEnumerable<Pedido> Prontos() => lista.Where(p => p.Pronto);
}

class PainelDaParede(IListarProntos pedidos)
{
    public void Mostrar() { foreach (var p in pedidos.Prontos()) Console.WriteLine($"PRONTO  {p.Id}  {p.Cliente}"); }
}

class Balcao(IGravarPedido pedidos)
{
    public void Receber(Pedido p) => pedidos.Gravar(p);
}
```

```bash
dotnet run painel.cs
```

```text saída
PRONTO  1  Ana
```

O construtor do painel agora **conta a verdade**: "eu só leio os prontos". Ele não consegue apagar um pedido nem por acidente.

## Registrar sem duplicar

Duas interfaces para a mesma classe. Este é o jeito de as duas entregarem o **mesmo** objeto dentro de um pedido:

```csharp trecho de Program.cs
builder.Services.AddScoped<Pedidos>();
builder.Services.AddScoped<IListarProntos>(s => s.GetRequiredService<Pedidos>());
builder.Services.AddScoped<IGravarPedido>(s => s.GetRequiredService<Pedidos>());
```

Com dois `AddScoped<I…, Pedidos>()` separados, nasceriam **dois** objetos, cada um com a sua lista.

## De quem é a interface?

De **quem usa**. O painel diz: "preciso de alguém que liste os prontos". Ele descreve a necessidade, com as palavras dele. Feita assim, ela nasce pequena. Feita a partir da classe, com o botão "extrair interface" do editor, ela nasce com tudo.

## A menor possível

Um método só? Às vezes um `delegate` basta:

```csharp trecho
public delegate Task<decimal> CotarFrete(string cep);

public class FecharPedido(CotarFrete cotar) { … }
```

E, nos parâmetros, vale a mesma ideia: peça `IReadOnlyCollection<Pedido>` em vez de `List<Pedido>` se só vai contar e percorrer.

## Você já conhece

`IReadOnlyList<T>` e `IList<T>`. `IAsyncEnumerable<T>`. `IOptions<T>`, que só lê. O .NET novo é feito de interfaces estreitas.

> [!nao] Uma interface para cada classe
>
> `IPedidoService` com uma única implementação, e os mesmos dez métodos, não separa nada. Crie a interface quando há **duas versões**, quando ela protege uma fronteira ou quando o teste precisa.

> [!atencao] Exagerar é possível
>
> Vinte interfaces de um método, todas pedidas juntas pelos mesmos lugares, são uma só. Agrupe pelo **uso em comum**.
