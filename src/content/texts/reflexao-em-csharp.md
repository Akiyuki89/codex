> [!definicao]
>
> **Reflexão** é a capacidade de o programa **examinar os próprios tipos** com ele rodando: que propriedades tem esta classe, de que tipo, com que valor. Com ela se escreve código que funciona para classes que ele nunca viu.

> [!analogia] O raio-X da mala
>
> No aeroporto, a mala passa fechada pela máquina, e a tela mostra o que há dentro: um par de sapatos, um frasco, um casaco. O operador **não conhece** a sua mala. A máquina serve para qualquer uma. Em troca, a fila anda devagar, e ver pela tela não é igual a abrir o zíper. Na sua própria casa, ninguém passa a mochila no raio-X para achar a chave: você sabe em que bolso está.

```animacao
raio-x-da-mala-cs
```

## Olhar por dentro

```csharp raiox.cs
#:property PublishAot=false
using System.Reflection;

Pedido pedido = new() { Cliente = "Célia", Pecas = 4, Valor = 38m };

Examinar(pedido);

static void Examinar(object qualquer)
{
    Type tipo = qualquer.GetType();
    Console.WriteLine($"é um {tipo.Name}");

    foreach (PropertyInfo p in tipo.GetProperties())
        Console.WriteLine($"  {p.Name} ({p.PropertyType.Name}) = {p.GetValue(qualquer)}");
}

class Pedido
{
    public string Cliente { get; set; } = "";
    public int Pecas { get; set; }
    public decimal Valor { get; set; }
}
```

```bash
dotnet run raiox.cs
```

```text saída
é um Pedido
  Cliente (String) = Célia
  Pecas (Int32) = 4
  Valor (Decimal) = 38
```

`Examinar` não sabe o que é um `Pedido`. Serviria para um `Cliente` ou para um tipo de outra biblioteca. A linha `PublishAot=false` é necessária porque o [Native AOT](/conceitos/native-aot-no-dotnet) joga fora o que a reflexão procuraria.

O ponto de partida é sempre um objeto `Type`:

| Jeito | Quando |
| --- | --- |
| `typeof(Pedido)` | Você sabe o nome ao escrever |
| `objeto.GetType()` | Tem o objeto na mão |
| `assembly.GetType("Loja.Pedido")` | Só tem o nome em texto |

## Mexer pelo nome

Com o nome em texto, dá para escrever e chamar:

```csharp mexer.cs
#:property PublishAot=false
using System.Reflection;

Dictionary<string, object> linha = new() { ["Cliente"] = "Beto", ["Pecas"] = 3 };

Pedido p = Montar<Pedido>(linha);
Console.WriteLine($"{p.Cliente}, {p.Pecas} peças");

MethodInfo metodo = typeof(Pedido).GetMethod("Cobrar")!;
Console.WriteLine(metodo.Invoke(p, [9.50m]));

static T Montar<T>(Dictionary<string, object> valores) where T : new()
{
    T novo = new();
    foreach ((string nome, object valor) in valores)
        typeof(T).GetProperty(nome)?.SetValue(novo, valor);
    return novo;
}

class Pedido
{
    public string Cliente { get; set; } = "";
    public int Pecas { get; set; }
    public decimal Cobrar(decimal precoUnitario) => Pecas * precoUnitario;
}
```

```bash
dotnet run mexer.cs
```

```text saída
Beto, 3 peças
28,50
```

Em dez linhas, `Montar` faz o que um leitor de JSON ou de banco faz: recebe nomes e valores e preenche **qualquer** classe. É isso que está por trás de [EF Core](/conceitos/o-que-e-um-orm-e-o-que-e-o-ef-core), [Dapper](/conceitos/dapper-no-aspnet), [injeção de dependência](/conceitos/injecao-de-dependencia-no-aspnet) e testes.

## O que se perde

**A conferência do compilador.** Um nome errado compila e só aparece ao rodar:

```csharp errado.cs
#:property PublishAot=false

Console.WriteLine(typeof(string).GetProperty("Lenght") is null ? "não achei" : "achei");
Console.WriteLine(typeof(string).GetProperty(nameof(string.Length)) is null ? "não achei" : "achei");
```

```bash
dotnet run errado.cs
```

```text saída
não achei
achei
```

O `nameof` ajuda quando o nome é conhecido: se alguém trocar o nome da propriedade, o compilador reclama.

**Velocidade e memória.** Chamar pelo `Invoke` embrulha os parâmetros e confere tudo a cada vez:

```csharp custo.cs
#:property PublishAot=false
using System.Reflection;

Pedido p = new();
MethodInfo metodo = typeof(Pedido).GetMethod("Cobrar")!;
var direto = metodo.CreateDelegate<Func<Pedido, decimal, decimal>>();

Console.WriteLine($"chamada normal: {Medir(() => { for (int i = 0; i < 1000; i++) p.Cobrar(9.50m); }):N0} bytes");
Console.WriteLine($"Invoke:         {Medir(() => { for (int i = 0; i < 1000; i++) metodo.Invoke(p, [9.50m]); }):N0} bytes");
Console.WriteLine($"delegate:       {Medir(() => { for (int i = 0; i < 1000; i++) direto(p, 9.50m); }):N0} bytes");

static long Medir(Action acao)
{
    acao();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    acao();
    return GC.GetAllocatedBytesForCurrentThread() - antes;
}

class Pedido { public decimal Cobrar(decimal preco) => 4 * preco; }
```

```bash
dotnet run -c Release custo.cs
```

```text saída
chamada normal: 0 bytes
Invoke:         96.000 bytes
delegate:       0 bytes
```

Se você vai chamar muitas vezes, procure **uma vez** e guarde um [delegate](/conceitos/delegates-func-e-action-em-csharp) com `CreateDelegate`. Depois disso, é quase uma chamada comum.

## Quando usar

```ramos
Preciso de reflexão?
Conheço a classe ao escrever o código -> Não. Use a classe
Quero tratar várias classes do mesmo jeito -> Uma interface ou genéricos resolvem?
Procuro classes marcadas com um atributo, na abertura -> Sim, uma vez só
Converto objetos para JSON -> Use o que existe, com gerador
Vou publicar com Native AOT -> Não. Gerador de código
```

Ela brilha em **ferramentas**: leitores de dados, testes, telas genéricas de administração. No código de negócio, quase nunca é a resposta.

> [!nao] Entrar em membros privados
>
> Com `BindingFlags.NonPublic`, a reflexão lê e altera até campos `private`. Serve para depurar. Em produção, amarra você a detalhes que o autor pode trocar amanhã. Se for inevitável, `UnsafeAccessor`, do .NET 8 em diante, faz isso sem custo e funciona com Native AOT.

> [!atencao] Nome vindo do usuário
>
> Montar `Type.GetType(texto)` com um texto que chega pela internet deixa um estranho **escolher qual classe criar**. Já houve muitos ataques assim. Compare o texto com uma lista sua de nomes permitidos, com um [switch](/conceitos/switch-e-a-expressao-switch-em-csharp) ou um dicionário.
