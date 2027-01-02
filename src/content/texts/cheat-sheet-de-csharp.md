> [!definicao]
>
> Esta página é para **consultar**. Os blocos são um programa só, que compila do jeito que está.

> [!analogia] O papel na porta do armário
>
> Ninguém aprende a lavar roupa com ele. Mas, com a camisa manchada na mão, você quer **uma linha**: "vinho: água fria, já".

## Variáveis e textos

```csharp folha.cs
#:property PublishAot=false
var pecas = 3;                         // o tipo é int, e não muda
decimal preco = 9.90m;                 // dinheiro: sempre decimal, com m
double peso = 4.5;  bool pronto = true;  char letra = 'A';
const int Limite = 20;                 // nunca muda
string? obs = null;                    // ? = pode ser nulo

var frase = $"{pecas} peças, {preco * pecas:C}, {DateTime.Now:dd/MM}";
var caminho = @"C:\roupas\hoje";       // @ não interpreta a barra
var json = """{ "peca": "camisa" }"""; // três aspas: texto cru
var n = obs?.Length ?? 0;              // nulo? então zero
obs ??= "sem observação";              // só põe se estiver nulo
```

| Formato | Dá |
| --- | --- |
| `{v:C}` | R$ 29,70 |
| `{v:N2}` | 1.234,50 |
| `{v:P0}` | 15% |
| `{v:000}` | 007 |
| `{d:yyyy-MM-dd}` | 2027-01-05 |
| `{v,10}` e `{v,-10}` | Alinha à direita e à esquerda |

## Converter

```csharp converter.cs
int a = int.Parse("7");                         // erro se não for número
bool deu = int.TryParse("sete", out var b);     // false, e b vale 0
int c = (int)4.9;                               // 4: corta, não arredonda
string d = 7.ToString();
var e = Convert.ToHexString([10, 255]);         // 0AFF
```

## Decidir e repetir

```csharp decidir.cs
if (pecas > 10) { } else if (pecas > 0) { } else { }
var tamanho = pecas > 10 ? "grande" : "pequeno";

var faixa = pecas switch
{
    0 => "vazio",
    > 0 and <= 5 => "pouco",
    > 5 when pronto => "muito, e pronto",
    _ => "muito"
};

for (var i = 0; i < 3; i++) { if (i == 1) continue; }
foreach (var x in new[] { 1, 2, 3 }) { if (x == 2) break; }
while (pecas > 0) pecas--;
```

## Funções

```csharp funcoes.cs
static decimal Total(int quantas, decimal cada = 9.90m) => quantas * cada;
static (int Min, int Max) Pontas(params int[] v) => (v.Min(), v.Max());
static void Dobrar(ref int v) => v *= 2;

Total(3);  Total(quantas: 3, cada: 5m);
var (menor, maior) = Pontas(4, 1, 9);
Func<int, int> dobro = v => v * 2;       // recebe int, devolve int
Action<string> avisar = Console.WriteLine;
```

## Classes, records e interfaces

```csharp classes.cs
var p = new Pedido(7, "Ana") { Obs = "pressa" };
p.Fechar();
var r1 = new Peca("camisa", 9.90m);
var r2 = r1 with { Preco = 12m };        // cópia com uma mudança
Console.WriteLine($"{p.Cliente} {r1 == new Peca("camisa", 9.90m)} {faixa}");

interface IFecha { void Fechar(); }

class Pedido(int id, string cliente) : IFecha            // construtor primário
{
    public int Id { get; } = id;
    public string Cliente { get; private set; } = cliente;
    public required string Obs { get; init; }            // obrigatório, e só na criação
    public int Quantas { get; set => field = Math.Max(0, value); }   // propriedade com regra
    public void Fechar() => Cliente = Cliente.ToUpper();
    public override string ToString() => $"#{Id}";
}

record Peca(string Nome, decimal Preco);                 // igual se os dados são iguais
readonly record struct Ponto(int X, int Y);
enum Estado { Aberto, Pronto, Entregue }
abstract class Base { public abstract void Rodar(); }
sealed class Filha : Base { public override void Rodar() { } }
```

```text roda e mostra
ANA True pouco
```

## Quem pode ver

| Palavra | Quem acessa |
| --- | --- |
| `private` | Só a classe. É o padrão dentro dela |
| `protected` | A classe e as filhas |
| `internal` | O mesmo projeto. É o padrão de classes |
| `public` | Todos |
| `file` | O mesmo arquivo |

## Erros

```csharp trecho
try { Abrir(); }
catch (FileNotFoundException e) when (e.FileName != null) { … }
catch (Exception e) { log.LogError(e, "falhou"); throw; }    // throw sozinho, e não throw e
finally { }

ArgumentNullException.ThrowIfNull(cliente);
using var arquivo = File.OpenText("lista.txt");               // fecha sozinho no fim
```

## Padrões

```csharp trecho
if (x is int n && n > 0) …
if (x is not null) …
if (p is { Cliente: "Ana", Quantas: > 3 }) …
if (lista is [var primeiro, .., var ultimo]) …
```

> [!atencao] O que costuma morder
>
> `int / int` corta a fração: `7 / 2` dá 3. Comparar `double` com `==` falha. E `DateTime.Now` muda com o fuso: guarde `DateTimeOffset.UtcNow`.
