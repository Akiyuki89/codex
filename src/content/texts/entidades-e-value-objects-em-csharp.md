> [!definicao]
>
> Uma **entidade** é algo com **identidade**: o pedido 7 continua sendo o pedido 7, mesmo que tudo nele mude. Um **value object** vale pelo **conteúdo**: R$ 10 é igual a qualquer outro R$ 10. Separar os dois é o primeiro passo do **DDD**, o desenho guiado pelo negócio.

> [!analogia] O cachorro e a nota de dez
>
> O seu cachorro tosou o pelo, engordou e trocou de coleira. É **o mesmo** cachorro, e você não aceitaria outro parecido. Já a nota de dez reais: se trocarem por outra, tanto faz. Ninguém pergunta "cadê a **minha** nota?". E ninguém risca a nota para ela virar vinte: **troca** por outra.

```animacao
cachorro-e-nota-cs
```

## Os dois, em código

```csharp valores.cs
var a = new Dinheiro(10m); var b = new Dinheiro(10m);
Console.WriteLine($"duas notas de dez são iguais? {a == b}");
Console.WriteLine($"10 + 10 = {a + b}");

var antes = new Pedido(7, "Ana"); var outro = new Pedido(7, "Ana Souza");
Console.WriteLine($"o pedido 7 com outro nome é o mesmo? {antes.Equals(outro)}");

foreach (var texto in new[] { "(11) 98888-7777", "123" })
    try { Console.WriteLine($"{texto} -> {Telefone.De(texto)}"); }
    catch (ArgumentException e) { Console.WriteLine($"{texto} -> {e.Message}"); }

// --- value objects
readonly record struct Dinheiro
{
    public decimal Valor { get; }
    public Dinheiro(decimal valor)
    {
        if (valor < 0) throw new ArgumentException("dinheiro não pode ser negativo");
        Valor = decimal.Round(valor, 2);
    }
    public static Dinheiro operator +(Dinheiro x, Dinheiro y) => new(x.Valor + y.Valor);
    public override string ToString() => $"R$ {Valor:0.00}";
}

sealed record Telefone
{
    public string Numero { get; }
    Telefone(string numero) => Numero = numero;                   // ninguém cria sem passar por De
    public static Telefone De(string texto)
    {
        var digitos = string.Concat(texto.Where(char.IsAsciiDigit));
        return digitos.Length is 10 or 11 ? new(digitos) : throw new ArgumentException("telefone precisa de 10 ou 11 dígitos");
    }
    public override string ToString() => Numero;
}

// --- entidade: igual quando o Id é igual
class Pedido(int id, string cliente)
{
    public int Id { get; } = id;
    public string Cliente { get; private set; } = cliente;
    public void Corrigir(string nome) => Cliente = nome;
    public override bool Equals(object? o) => o is Pedido p && p.Id == Id;
    public override int GetHashCode() => Id;
}
```

```bash
dotnet run valores.cs
```

```text saída
duas notas de dez são iguais? True
10 + 10 = R$ 20,00
o pedido 7 com outro nome é o mesmo? True
(11) 98888-7777 -> 11988887777
123 -> telefone precisa de 10 ou 11 dígitos
```

O `record` compara o **conteúdo** sozinho. É o que se quer de um valor, e o que **não** se quer de uma entidade: por isso o `Pedido` é `class`.

## O que um value object ganha

| Antes | Depois |
| --- | --- |
| `string telefone` em vinte métodos, cada um conferindo | Conferido uma vez, no nascimento |
| `Cobrar(decimal, decimal)`: qual é o preço e qual é o peso? | `Cobrar(Dinheiro, Peso)`: trocar não compila |
| A conta de juros em três telas | `dinheiro.ComJuros(…)` |

Usar texto e número crus para tudo tem até nome: **obsessão por tipos primitivos**.

## Muitos campos viram um

`Rua`, `Numero`, `Bairro` e `Cep` soltos no `Pedido` são um `Endereco` querendo nascer. Para mudar, troca-se **inteiro**: `pedido.EntregarEm(novoEndereco)`. Assim nunca fica a rua nova com o CEP antigo.

## E o identificador?

`Cancelar(int pedidoId, int clienteId)` aceita os dois trocados. Um tipo para cada resolve:

```csharp trecho
public readonly record struct PedidoId(int Valor);
public readonly record struct ClienteId(int Valor);
```

O preço é um conversor no EF Core e no JSON para cada um. Vale em sistemas grandes; em pequenos, costuma ser demais.

## Guardar no banco

O EF Core grava um value object nas colunas da própria tabela, com os [tipos complexos](/conceitos/value-objects-e-tipos-complexos-no-ef-core). Nenhuma tabela a mais.

> [!nao] `default` escapa
>
> Um `struct` sempre pode nascer zerado: `default(Dinheiro)` não passa pelo construtor. Para dinheiro, zero é válido, e tudo bem. Para telefone, não seria. Por isso ele é `record` de classe.

> [!atencao] O mesmo assunto, dois papéis
>
> Um endereço é um **valor** para a lavanderia. Para os Correios, que cuidam de ruas que mudam de nome, é uma **entidade**. Depende do seu negócio.
