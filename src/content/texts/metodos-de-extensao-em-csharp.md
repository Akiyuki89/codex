> [!definicao]
>
> Um **método de extensão** é um método `static` que você escreve fora de um tipo e chama **como se fosse dele**. Com um assim para `string`, dá para escrever `nome.Capitalizar()`, embora `string` não tenha esse método e não seja sua.

> [!analogia] A capinha do celular
>
> O celular não tem apoio para ficar em pé na mesa. Você não abre o aparelho com uma chave de fenda. Compra uma **capinha com apoio**. Quem olha vê um celular que fica em pé, e por dentro ele é o mesmo da fábrica. A capinha só alcança o que está do lado de **fora**: as teclas, a tela. Na placa de dentro, não toca.

```animacao
capinha-com-apoio-cs
```

## Escrever um

```csharp capinha.cs
string cliente = "dona célia";
Console.WriteLine(cliente.Capitalizar());
Console.WriteLine("RUA DAS FLORES".Capitalizar());

static class TextoExtensoes
{
    public static string Capitalizar(this string texto)
    {
        if (texto.Length == 0) return texto;
        return char.ToUpper(texto[0]) + texto[1..].ToLower();
    }
}
```

```bash
dotnet run capinha.cs
```

```text saída
Dona célia
Rua das flores
```

Três exigências:

1. a classe é `static`;
2. o método é `static`;
3. o primeiro parâmetro leva **this** na frente. Ele é o objeto que fica antes do ponto.

Por baixo, `cliente.Capitalizar()` vira `TextoExtensoes.Capitalizar(cliente)`. As duas formas funcionam, e a primeira se lê melhor, sobretudo em sequência.

## Encadear

```csharp sequencia.cs
string etiqueta = "  Camisa Azul da Célia  "
    .Limpar()
    .Cortar(11)
    .EntreColchetes();

Console.WriteLine(etiqueta);

static class EtiquetaExtensoes
{
    public static string Limpar(this string t) => t.Trim().ToLower();
    public static string Cortar(this string t, int maximo) => t.Length <= maximo ? t : t[..maximo];
    public static string EntreColchetes(this string t) => $"[{t}]";
}
```

```bash
dotnet run sequencia.cs
```

```text saída
[camisa azul]
```

Com chamadas comuns seria `EntreColchetes(Cortar(Limpar(x), 11))`, que se lê de dentro para fora. É o mesmo desenho do [LINQ](/conceitos/o-que-e-linq): `Where`, `Select` e os outros são extensões de `IEnumerable<T>`.

## Estender uma interface

Uma extensão em uma interface serve a **todos** que a cumprem:

```csharp interface.cs
List<string> lista = ["meia", "camisa"];
string[] vetor = ["lençol"];

Console.WriteLine(lista.EmFrase());
Console.WriteLine(vetor.EmFrase());

static class ColecaoExtensoes
{
    public static string EmFrase(this IEnumerable<string> itens) => itens.Count() switch
    {
        0 => "nada",
        1 => itens.First(),
        _ => string.Join(", ", itens.SkipLast(1)) + " e " + itens.Last()
    };
}
```

```bash
dotnet run interface.cs
```

```text saída
meia e camisa
lençol
```

Lista, array, conjunto: todos ganharam `EmFrase` de uma vez.

## As regras que pegam de surpresa

| Situação | O que acontece |
| --- | --- |
| A extensão está em outro namespace | Não aparece. Falta o `using` dele |
| O tipo já tem um método igual | O do tipo ganha, sem aviso |
| O método precisa de um campo `private` | Não alcança. Só enxerga o que é público |
| O objeto é `null` | O método **roda**, e `this` chega nulo |

A última permite algo curioso:

```csharp nulo.cs
string? nada = null;
Console.WriteLine(nada.Vazio());

static class NuloExtensoes
{
    public static bool Vazio(this string? t) => string.IsNullOrWhiteSpace(t);
}
```

```bash
dotnet run nulo.cs
```

```text saída
True
```

Com um método de verdade, chamar em cima de null derruba o programa. Aqui não, porque no fundo é uma função recebendo um parâmetro.

## Onde guardar

Uma classe `static` por assunto, com nome claro: `TextoExtensoes`, `DataExtensoes`. Evite uma `Extensoes` única com sessenta métodos sobre tudo.

```ramos
Extensão é o caminho?
O tipo é meu -> Não. Ponha o método nele
O tipo é do .NET ou de um pacote -> Sim
Quero que cada classe possa trocar a resposta -> Não. Membro padrão de interface
Precisa de banco, rede ou configuração -> Não. Uma classe com construtor
Quero uma propriedade, e não um método -> Bloco extension
```

Os dois vizinhos dessa lista: [membros padrão em interfaces](/conceitos/membros-padrao-e-estaticos-em-interfaces-em-csharp) e [blocos extension](/conceitos/blocos-extension-e-propriedades-de-extensao-em-csharp).

> [!nao] No ASP.NET
>
> Toda aquela sequência `builder.Services.AddOpenApi()` e `app.MapGet(...)` é de métodos de extensão. Cada pacote traz os seus. Por isso um `using` esquecido faz um método "sumir".

> [!atencao] Enfeitar o string com regra de negócio
>
> `"123.456.789-00".BuscarCliente()` é bonito e perigoso: agora **todo** texto do sistema parece ter clientes, e o editor sugere isso em qualquer ponto depois de uma string. Extensões em tipos muito comuns devem servir a qualquer texto. Regra da lavanderia mora nas classes da lavanderia.
