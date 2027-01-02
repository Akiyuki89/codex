> [!definicao]
>
> O C# hoje ganha uma versão por ano, junto com o .NET. Cada uma **acrescenta** palavras e formas de escrever, e quase nunca tira. Por isso um mesmo problema pode aparecer escrito de três jeitos na internet, e os três funcionam.

> [!analogia] A casa reformada quinze vezes
>
> A casa é de 2002. Ganhou um andar, depois uma garagem, depois aquecimento solar. As tomadas antigas continuam funcionando, e a porta da frente abre com a mesma chave. Quem morou ali em 2002 reconhece a sala, e se espanta com a cozinha. Ao visitar, ajuda saber **em que ano** cada parte foi feita: explica por que há dois interruptores para a mesma luz.

```animacao
casa-reformada-quinze-vezes-cs
```

## Os cinco grandes saltos

**Da primeira à atual**

```fluxo
2005, C# 2 | Genéricos: List<T> no lugar da lista que aceitava tudo
2007, C# 3 | LINQ, lambdas, var: consultar listas com uma frase
2012, C# 5 | async e await: esperar sem travar
2019 e 2020, C# 8 e 9 | Padrões, records, null conferido, programas sem Main
2025 e 2026, C# 14 e 15 | Blocos extension, field, uniões
```

Se um curso não fala de `async`, é de antes de 2012. Se não fala de `record`, é de antes de 2020.

## Versão por versão

| Versão | Ano | Vem com | O que ficou no dia a dia |
| --- | --- | --- | --- |
| 1 | 2002 | .NET Framework 1.0 | Classes, interfaces, eventos, propriedades |
| 2 | 2005 | .NET Framework 2.0 | [Genéricos](/conceitos/genericos-em-csharp), `yield`, `int?`, `partial` |
| 3 | 2007 | .NET Framework 3.5 | [LINQ](/conceitos/o-que-e-linq), [lambdas](/conceitos/lambdas-em-csharp), `var`, `{ get; set; }`, extensões |
| 4 | 2010 | .NET Framework 4 | Parâmetros opcionais e nomeados, `dynamic` |
| 5 | 2012 | .NET Framework 4.5 | [async e await](/conceitos/async-await-e-task-no-dotnet) |
| 6 | 2015 | .NET Framework 4.6 | `$"{x}"`, `?.`, `nameof`, filtros de exceção |
| 7 | 2017 | .NET Core 2.x | [Tuplas](/conceitos/tuplas-e-varios-retornos-em-csharp), `out var`, `is` com variável, métodos locais |
| 8 | 2019 | .NET Core 3.x | `string?` conferido, expressão `switch`, `using var`, `[^1]`, `??=` |
| 9 | 2020 | .NET 5 | [record](/conceitos/record-e-record-struct-em-csharp), `init`, `new()` curto, programa sem `Main` |
| 10 | 2021 | .NET 6 | `record struct`, `global using`, `namespace X;` |
| 11 | 2022 | .NET 7 | Textos com três aspas, `required`, padrão de lista, [matemática genérica](/conceitos/matematica-generica-em-csharp) |
| 12 | 2023 | .NET 8 | Construtor primário, `[1, 2, 3]` para coleções |
| 13 | 2024 | .NET 9 | `params` em qualquer coleção, tipo `Lock` |
| 14 | 2025 | .NET 10 | [field](/conceitos/a-palavra-field-nas-propriedades-em-csharp), [blocos extension](/conceitos/blocos-extension-e-propriedades-de-extensao-em-csharp), `x?.Y = z` |
| 15 | 2026 | .NET 11 | [union](/conceitos/unioes-um-tipo-ou-outro-em-csharp), `closed`, `with(...)` em coleções, indexador de extensão |

## O mesmo trecho em três épocas

Pegar os nomes dos clientes que trouxeram mais de dez peças. Como se escrevia em 2002:

```csharp antes.cs
using System.Collections;

ArrayList pedidos = new ArrayList();
pedidos.Add(new Pedido("Célia", 12));
pedidos.Add(new Pedido("Beto", 3));

ArrayList nomes = new ArrayList();
foreach (object o in pedidos)
{
    Pedido p = (Pedido)o;
    if (p.Pecas > 10) nomes.Add(p.Cliente);
}

Console.WriteLine(nomes[0]);

class Pedido
{
    private string cliente;
    private int pecas;

    public Pedido(string cliente, int pecas)
    {
        this.cliente = cliente;
        this.pecas = pecas;
    }

    public string Cliente { get { return cliente; } }
    public int Pecas { get { return pecas; } }
}
```

```bash
dotnet run antes.cs
```

```text saída
Célia
```

E hoje:

```csharp hoje.cs
List<Pedido> pedidos = [new("Célia", 12), new("Beto", 3)];

var nomes = pedidos.Where(p => p.Pecas > 10).Select(p => p.Cliente).ToList();

Console.WriteLine(nomes[0]);

record Pedido(string Cliente, int Pecas);
```

```bash
dotnet run hoje.cs
```

```text saída
Célia
```

O primeiro **ainda compila** no .NET 10. Foi ele que rodou aqui. A casa mudou, e a porta antiga abre.

## Novidade do C# 15: sair de dois laços

Além das uniões, o C# 15 resolveu um incômodo antigo: dar **nome** a um laço e sair dele de dentro de outro.

```csharp rotulo.cs
string[][] cestos = [["meia", "camisa"], ["lenço", "aliança"], ["calça"]];

busca: foreach (string[] cesto in cestos)
{
    foreach (string item in cesto)
    {
        Console.WriteLine($"olhando {item}");
        if (item == "aliança") break busca;
    }
}

Console.WriteLine("fim");
```

```bash
dotnet run rotulo.cs
```

```text saída
olhando meia
olhando camisa
olhando lenço
olhando aliança
fim
```

`break busca;` encerrou os dois laços. Antes, usava-se um `bool`, ou se levava tudo para um método com `return`.

## Qual versão eu estou usando?

A do seu .NET. O projeto diz `net10.0`, e a linguagem é a 14, sem configurar nada:

| `TargetFramework` | Linguagem padrão |
| --- | --- |
| `net8.0` | C# 12 |
| `net9.0` | C# 13 |
| `net10.0` | C# 14 |
| `net11.0` | C# 15 |
| `net48` (.NET Framework) | C# 7.3 |

Existe a opção `<LangVersion>`, que força outra. Com um alvo mais antigo do que a linguagem pede, parte dos recursos falha, e a Microsoft não dá suporte a essa mistura. Para usar a linguagem nova, [atualize o .NET](/conceitos/atualizar-a-versao-do-dotnet).

```ramos
Devo reescrever o código antigo?
Funciona e ninguém mexe nele -> Não
Vou alterar este arquivo hoje -> Modernize o trecho que vou tocar
Usa ArrayList, ou new Thread para tudo -> Sim, com testes antes
O editor sugere trocar em um clique -> Aceite aos poucos, lendo a mudança
```

> [!nao] Onde ler as novidades
>
> A página "What's new in C#", da Microsoft, sai junto com cada versão. Recursos marcados como *preview* ainda podem mudar. No C# 15, só a nova regra de segurança de memória está assim.

> [!atencao] Usar o recurso porque é novo
>
> Código bom é o que a equipe lê sem parar. Uma novidade entra quando **encurta ou protege** algo de verdade. Um padrão de lista com quatro níveis, no lugar de dois `if`, impressiona uma vez e atrapalha todas as outras.
