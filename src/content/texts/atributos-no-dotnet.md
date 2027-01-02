> [!definicao]
>
> Um **atributo** é uma etiqueta que se prende a uma parte do código, entre colchetes: `[Obsolete]`, `[HttpGet]`. Ela guarda uma informação **sobre** aquela parte. Não muda o que o código faz. Quem muda o comportamento é quem **lê** a etiqueta.

> [!analogia] O adesivo de "frágil"
>
> O adesivo vermelho não protege o vaso. É só papel. Ele funciona porque o **carregador lê** e põe a caixa por cima. Se ninguém olhar, ela vai para baixo das outras, com adesivo e tudo. Também há regra de **onde colar**: no lado de fora, e não dentro da caixa. E o adesivo já vem impresso de fábrica: não dá para escrever nele um recado que você só vai saber amanhã.

```animacao
adesivo-de-fragil-cs
```

## O compilador lê

Alguns atributos são para o próprio compilador. `Obsolete` avisa que algo está de saída:

```csharp saida.cs
Console.WriteLine(Tabela.PrecoAntigo(3));

static class Tabela
{
    [Obsolete("use Preco, que aplica o desconto")]
    public static decimal PrecoAntigo(int pecas) => pecas * 9.50m;

    public static decimal Preco(int pecas) => pecas * (pecas >= 10 ? 8.55m : 9.50m);
}
```

```bash
dotnet run saida.cs
```

```text saída
saida.cs(1,19): warning CS0618: 'Tabela.PrecoAntigo(int)' is obsolete: 'use Preco, que aplica o desconto'
28,50
```

O programa rodou, e quem usa o método antigo recebe o recado. Com `[Obsolete("...", true)]`, vira erro.

| Atributo | Quem lê | Efeito |
| --- | --- | --- |
| `[Obsolete]` | Compilador | Aviso a quem usa |
| `[Flags]` | `ToString` do [enum](/conceitos/enum-e-flags-em-csharp) | Mostra a combinação |
| `[CallerMemberName]` | Compilador | Preenche o nome de quem chamou |
| `[JsonPropertyName("peso_g")]` | [System.Text.Json](/conceitos/json-com-system-text-json-em-csharp) | Troca o nome no JSON |
| `[HttpGet("/pedidos")]` | ASP.NET Core | Liga o método a uma rota |
| `[Fact]` | xUnit | Marca um teste |
| `[Required]` | Validação | O campo não pode faltar |

## Criar a sua etiqueta

Escreva uma classe que herda de `Attribute`. O nome termina em `Attribute`, e ao usar essa parte se omite:

```csharp
[AttributeUsage(AttributeTargets.Property)]
class MaximoAttribute(int valor) : Attribute
{
    public int Valor { get; } = valor;
    public string Unidade { get; set; } = "";
}
```

`AttributeUsage` diz **onde colar**: aqui, só em propriedades. Colar em uma classe daria erro de compilação.

- O que está no construtor é obrigatório: `[Maximo(20)]`.
- As propriedades são opcionais, com nome: `[Maximo(5000, Unidade = "g")]`.

## E alguém que a leia

A etiqueta só vale com um carregador. Este aqui examina qualquer objeto, com [reflexão](/conceitos/reflexao-em-csharp):

```csharp fragil.cs
#:property PublishAot=false
using System.Reflection;

Conferir(new Cesto { Pecas = 12, Peso = 4000 });
Conferir(new Cesto { Pecas = 31, Peso = 9000 });

static void Conferir(object coisa)
{
    bool certo = true;

    foreach (PropertyInfo p in coisa.GetType().GetProperties())
    {
        MaximoAttribute? regra = p.GetCustomAttribute<MaximoAttribute>();
        if (regra is null) continue;

        int valor = (int)p.GetValue(coisa)!;
        if (valor <= regra.Valor) continue;

        Console.WriteLine($"{p.Name}: {valor} passa de {regra.Valor} {regra.Unidade}".TrimEnd());
        certo = false;
    }

    if (certo) Console.WriteLine("cesto aceito");
}

class Cesto
{
    [Maximo(20)]
    public int Pecas { get; set; }

    [Maximo(5000, Unidade = "g")]
    public int Peso { get; set; }
}

[AttributeUsage(AttributeTargets.Property)]
class MaximoAttribute(int valor) : Attribute
{
    public int Valor { get; } = valor;
    public string Unidade { get; set; } = "";
}
```

```bash
dotnet run fragil.cs
```

```text saída
cesto aceito
Pecas: 31 passa de 20
Peso: 9000 passa de 5000 g
```

Você acabou de fazer uma versão em miniatura da [validação com atributos](/conceitos/validacao-com-atributos-no-aspnet) do ASP.NET Core. Sem a função `Conferir`, os `[Maximo]` seriam enfeite.

## Saber quem chamou

Um caso curioso, em que o **compilador** preenche o valor:

```csharp quem.cs
using System.Runtime.CompilerServices;

Caixa.Fechar();

static class Caixa
{
    public static void Fechar() => Registrar("total conferido");

    static void Registrar(string texto, [CallerMemberName] string quem = "", [CallerLineNumber] int linha = 0)
        => Console.WriteLine($"[{quem}, linha {linha}] {texto}");
}
```

```bash
dotnet run quem.cs
```

```text saída
[Fechar, linha 7] total conferido
```

Não há reflexão nenhuma ali. O nome e a linha foram escritos na compilação, sem custo.

## Limites

Os valores entre colchetes são gravados na `.dll`. Por isso só valem **constantes**: números, textos, `bool`, `typeof(X)`, enums e arrays deles. Nada de `DateTime.Now`, nada de variável. E `decimal` também não entra: escreva como texto, `"9.50"`, e converta na leitura.

```ramos
Atributo ou outra coisa?
É uma informação fixa sobre o código -> Atributo
O valor muda por cliente ou ambiente -> Configuração
A regra depende de outros campos ou do banco -> Código comum
Quero que a classe seja obrigada a ter um método -> Interface
```

> [!nao] Colchetes com alvo
>
> Às vezes se escreve `[property: JsonPropertyName("peso")]`. Em um `record` com parâmetros, a etiqueta poderia cair no parâmetro ou na propriedade, e a palavra antes dos dois-pontos diz em qual colar. `[assembly: ...]` cola no projeto inteiro.

> [!atencao] Esqueceram de ler a etiqueta
>
> `[Required]` em uma classe comum não valida nada sozinho. Ele só funciona onde existe alguém lendo, como nos controllers ou nas minimal APIs com a validação ligada. Se um atributo "não funciona", a pergunta certa é: **quem** deveria estar lendo?
