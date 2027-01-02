> [!definicao]
>
> O `System.Text.Json` precisa saber quais propriedades a sua classe tem. Ele pode **descobrir** ao rodar, o que se chama [reflexão](/conceitos/reflexao-em-csharp), ou receber isso **pronto**, escrito pelo compilador. O segundo jeito usa um **gerador de código** e um **JsonSerializerContext**.

> [!analogia] O guia com o roteiro pronto
>
> Um guia de turismo chega à cidade sem saber nada. Em cada esquina para, abre o **mapa**, procura a rua, e o grupo espera. Outro guia estudou **na véspera**: traz um papel com "direita, esquerda, igreja, almoço". Anda sem parar. O roteiro dele só serve para **aquela** cidade, e, se pedirem uma que não está no papel, ele não improvisa. Estudar na véspera é o gerador.

```animacao
guia-com-roteiro-pronto-cs
```

## Escrever o roteiro

```csharp roteiro.cs
using System.Text.Json;
using System.Text.Json.Serialization;

Pedido p = new("Beto", 2, 24m);

string texto = JsonSerializer.Serialize(p, LojaJson.Default.Pedido);
Console.WriteLine(texto);

Pedido? volta = JsonSerializer.Deserialize(texto, LojaJson.Default.Pedido);
Console.WriteLine(volta);

record Pedido(string Cliente, int Pecas, decimal Total);

[JsonSourceGenerationOptions(JsonSerializerDefaults.Web)]
[JsonSerializable(typeof(Pedido))]
partial class LojaJson : JsonSerializerContext;
```

```bash
dotnet run roteiro.cs
```

```text saída
{"cliente":"Beto","pecas":2,"total":24}
Pedido { Cliente = Beto, Pecas = 2, Total = 24 }
```

- `LojaJson` é uma classe [partial](/conceitos/classes-parciais-e-organizacao-em-csharp) e vazia. O compilador escreve a outra parte.
- `[JsonSerializable(typeof(Pedido))]` põe um tipo na lista.
- `LojaJson.Default.Pedido` é o roteiro pronto para `Pedido`.
- As opções vão em um atributo, porque têm de ser conhecidas na véspera.

Repare no que **não** está aqui: a linha `#:property PublishAot=false`. Sem reflexão, o programa de arquivo único aceita.

## Fora da lista

```csharp fora.cs
using System.Text.Json;
using System.Text.Json.Serialization;

JsonSerializerOptions opcoes = new() { TypeInfoResolver = LojaJson.Default };

Console.WriteLine(JsonSerializer.Serialize(new Cliente("Ana"), opcoes.GetTypeInfo(typeof(Cliente))));

try { opcoes.GetTypeInfo(typeof(Maquina)); }
catch (NotSupportedException e) { Console.WriteLine(e.Message.Split(". ")[0]); }

record Cliente(string Nome);
record Maquina(int Litros);

[JsonSerializable(typeof(Cliente))]
partial class LojaJson : JsonSerializerContext;
```

```bash
dotnet run fora.cs
```

```text saída
{"Nome":"Ana"}
JsonTypeInfo metadata for type 'Maquina' was not provided by TypeInfoResolver of type 'LojaJson'
```

`Maquina` não está no papel, e o guia não improvisa. O conserto é acrescentar mais um `[JsonSerializable]`. Os tipos usados **dentro** dos listados entram sozinhos. As coleções, não: para devolver uma lista, ponha `typeof(List<Pedido>)`.

## O que muda

| | Reflexão | Gerador |
| --- | --- | --- |
| Quando descobre | Na primeira vez que roda | Na compilação |
| Primeira conversão | Mais lenta | Mais rápida |
| Publicação em [Native AOT](/conceitos/native-aot-no-dotnet) | Não funciona | Funciona |
| Tipos novos | Entram sozinhos | Precisam entrar na lista |
| Converter um tipo desconhecido | Sim | Não |

Em um teste com um record de dois campos, a primeira conversão levou 25 milésimos de segundo com reflexão e 17 com o gerador. A segunda empatou, perto de 0,05. Na sua máquina os números mudam. O ganho aparece em programas que **começam e terminam** muitas vezes, como ferramentas de terminal e funções na nuvem.

## Os avisos IL2026 e IL3050

Com AOT ligado, chamar `Serialize(p)` sem o roteiro compila, mas com avisos:

```csharp aviso.cs
using System.Text.Json;

Console.WriteLine(JsonSerializer.Serialize(new Cliente("Ana")));

record Cliente(string Nome);
```

```bash
dotnet run aviso.cs
```

```text saída
warning IL2026
warning IL3050
System.InvalidOperationException: Reflection-based serialization has been disabled for this application.
```

Os dois avisos contaram antes, e a terceira linha é a queda ao rodar. Um aviso que começa com `IL` merece ser lido: fala de algo que pode sumir na publicação.

## Em uma API

No ASP.NET Core, entrega-se o contexto na configuração, e as rotas passam a usá-lo:

```csharp
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.TypeInfoResolverChain.Insert(0, LojaJson.Default));
```

O modelo de projeto `dotnet new webapiaot` já vem assim. A montagem completa está em [Native AOT em uma API](/conceitos/native-aot-em-uma-api-no-dotnet).

```ramos
Preciso do gerador?
Vou publicar com Native AOT -> Sim, é obrigatório
Ferramenta de terminal ou função na nuvem -> Sim. Ela começa mais depressa
API comum, sempre ligada -> Opcional. Comece sem
Os tipos só se conhecem ao rodar -> Não serve. Fique com a reflexão
```

> [!nao] Espiar o código gerado
>
> Ponha `<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>` no projeto, e os arquivos aparecem dentro da pasta `obj`. É código comum, comprido e sem graça: uma linha para cada propriedade. Era isso que a reflexão fazia ao rodar.

> [!atencao] Opções em dois lugares
>
> Se você usa `LojaJson.Default` em um ponto e `JsonSerializerOptions.Web` em outro, os nomes podem sair `Cliente` aqui e `cliente` ali. Uma parte do sistema grava, e a outra lê vazio. Guarde **uma** configuração, em uma classe, e use-a em toda parte.
