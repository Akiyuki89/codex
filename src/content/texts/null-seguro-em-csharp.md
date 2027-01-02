> [!definicao]
>
> Há quatro sinais para lidar com o [null](/conceitos/null-e-tipos-anulaveis-em-csharp). `?.` entra no objeto **se ele existir**. `??` oferece um valor **de reserva**. `??=` preenche **se estiver vazio**. E `!` diz ao compilador "confie em mim".

> [!analogia] O entregador na porta
>
> Beto vai entregar a roupa. Ele **toca a campainha**. Se ninguém atende, não arromba a porta: vai embora em paz, e isso é o `?.`. Se ninguém atende, deixa **com a vizinha**, e isso é o `??`. E há o dia em que ele diz "tenho **certeza** de que tem gente", empurra a porta sem tocar e dá com o nariz nela. Isso é o `!`.

```animacao
campainha-e-vizinha-cs
```

## Tocar a campainha: ?.

```csharp campainha.cs
Cliente? c = null;

Console.WriteLine($"[{c?.Nome}]");
Console.WriteLine($"[{c?.Nome.Length}]");
Console.WriteLine(c?.Nome is null);

c = new("Célia", null);
Console.WriteLine(c?.Nome.Length);
Console.WriteLine(c?.Endereco?.Cidade ?? "sem cidade");

record Endereco(string Cidade);
record Cliente(string Nome, Endereco? Endereco);
```

```bash
dotnet run campainha.cs
```

```text saída
[]
[]
True
5
sem cidade
```

Nas duas primeiras linhas, os colchetes saíram vazios: não havia cliente, e o programa seguiu. Quando `c` é nulo, **tudo** o que vem depois naquela expressão é pulado, inclusive o `.Length`.

Para coleções há `lista?[0]`. Cuidado: ele protege contra a lista **ausente**, e não contra a lista **vazia**.

## A vizinha: ?? e ??=

```csharp vizinha.cs
string? apelido = null;
Console.WriteLine(apelido ?? "sem apelido");

int? desconto = null;
int aplicado = desconto ?? 0;
Console.WriteLine(aplicado);

List<string>? avisos = null;
avisos ??= [];
avisos.Add("fechado na segunda");
avisos ??= ["isto não acontece"];
Console.WriteLine(avisos.Count);

string? nome = null;
try { string certo = nome ?? throw new ArgumentException("falta o nome"); }
catch (ArgumentException e) { Console.WriteLine(e.Message); }
```

```bash
dotnet run vizinha.cs
```

```text saída
sem apelido
0
1
falta o nome
```

O lado direito do `??` pode ser um `throw`: "se não há, pare aqui". É uma conferência em meia linha.

## Escrever se existir

Desde o C# 14, a campainha vale também para **guardar** um valor:

```csharp guardar.cs
Ficha? a = new();
Ficha? b = null;

a?.Recado = Montar("para a");
b?.Recado = Montar("para b");

Console.WriteLine(a?.Recado);

static string Montar(string texto)
{
    Console.WriteLine($"(montando {texto})");
    return texto;
}

class Ficha { public string Recado { get; set; } = ""; }
```

```bash
dotnet run guardar.cs
```

```text saída
(montando para a)
para a
```

O segundo recado nem foi montado. Se não há onde guardar, o lado direito não roda.

## O compilador avisa antes

Com os tipos anuláveis ligados, que é o padrão nos projetos novos, ele segue o caminho do valor:

```csharp avisa.cs
string? nome = Buscar(7);

Console.WriteLine(nome.Length);

if (nome is not null)
    Console.WriteLine(nome.Length);

static string? Buscar(int codigo) => codigo == 7 ? "Célia" : null;
```

```bash
dotnet run avisa.cs
```

```text saída
avisa.cs(3,19): warning CS8602: Dereference of a possibly null reference.
5
5
```

Só a primeira leitura foi acusada. Dentro do `if`, ele entendeu que `nome` existe. Leve o aviso CS8602 a sério: é um `NullReferenceException` com hora marcada.

## O sinal de exclamação

`nome!.Length` faz o aviso sumir. E não faz mais nada:

```csharp exclama.cs
string? nome = null;
Console.WriteLine(nome!.Length);
```

```bash
dotnet run exclama.cs
```

```text saída
Unhandled exception. System.NullReferenceException: Object reference not set to an instance of an object.
```

Cada `!` é uma promessa sua, sem rede. Use quando você **sabe** algo que o compilador não tem como ver, como em testes. Se aparece toda hora, o problema está no desenho.

## Conferir na porta

O melhor tratamento para o null é não deixá-lo entrar:

```csharp porta.cs
try { Registrar(null!); }
catch (ArgumentNullException e) { Console.WriteLine($"faltou: {e.ParamName}"); }

static void Registrar(string cliente)
{
    ArgumentNullException.ThrowIfNull(cliente);
    Console.WriteLine($"registrado: {cliente}");
}
```

```bash
dotnet run porta.cs
```

```text saída
faltou: cliente
```

Os avisos do compilador somem quando o programa roda. Um dado vindo da internet ou de código antigo pode trazer null em um `string` que jurava não aceitar. Por isso, nas **bordas** do sistema, confira de verdade.

| Situação | Escrita |
| --- | --- |
| Mostrar algo que talvez não exista | `c?.Nome ?? "sem nome"` |
| Sem isso não dá para continuar | `ArgumentNullException.ThrowIfNull(x)` |
| Criar na primeira vez | `_lista ??= [];` |
| Usar várias vezes depois de conferir | `if (x is { } achado)` |
| Devolver uma lista sem itens | `[]`, e nunca `null` |

> [!nao] O aviso CS8618
>
> "A propriedade não aceita null e sai do construtor sem valor." Há três saídas: marcar com [required](/conceitos/propriedades-init-e-required-em-csharp), dar um valor inicial, ou admitir que pode faltar e trocar o tipo por `string?`. Escolha pela verdade do negócio, e não pela que cala o aviso mais depressa.

> [!atencao] Campainha em toda parte
>
> `pedido?.Cliente?.Endereco?.Cidade` nunca derruba o programa. Também nunca conta que o pedido veio sem cliente, o que é um **defeito**. A entrega vai para lugar nenhum, em silêncio. Use `?.` no que pode faltar mesmo. Onde não pode, deixe estourar.
