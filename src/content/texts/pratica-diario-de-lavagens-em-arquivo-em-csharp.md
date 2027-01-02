> [!definicao]
>
> Nesta prática você escreve um **diário** que sobrevive ao fim do programa. Ele tem dois comandos: **anotar** uma lavagem e mostrar o **resumo**. Entram em cena arquivos, JSON, exceções, datas e LINQ.

> [!analogia] O caderno de bordo
>
> No navio, cada turno escreve **uma linha** no caderno de bordo, com data e assinatura. Ninguém arranca a página de ontem nem reescreve o caderno inteiro para acrescentar uma frase. Se caiu café em uma linha, lê-se o resto, e anota-se ao lado: "linha 14 ilegível". E, quando muda a tripulação, o caderno continua ali. É exatamente esse o formato do nosso arquivo.

```animacao
caderno-de-bordo-cs
```

## O formato: uma linha, um registro

Um arquivo JSON único, com uma lista dentro, obrigaria a ler e regravar tudo a cada anotação. Vamos usar **uma linha de JSON por lavagem**, formato conhecido como JSON Lines. Para acrescentar, escreve-se no fim.

| Situação | Uma lista em um arquivo só | Uma linha por registro |
| --- | --- | --- |
| Acrescentar | Regrava tudo | Uma linha no fim |
| Cair a luz no meio | Perde o arquivo | Perde a última linha |
| Uma parte estragada | Nada mais abre | As outras linhas abrem |

## O programa

```csharp diario.cs
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

const string Arquivo = "diario.jsonl";

try
{
    switch (args)
    {
        case ["anotar", var cliente, var pecas, var valor]:
            Lavagem nova = Ler(cliente, pecas, valor);
            File.AppendAllText(Arquivo, JsonSerializer.Serialize(nova, DiarioJson.Default.Lavagem) + "\n");
            Console.WriteLine($"Anotado: {nova.Cliente}, {nova.Pecas} peças, {nova.Valor:N2}");
            return 0;

        case ["resumo"]:
            Resumir(Carregar());
            return 0;

        default:
            Console.WriteLine("Use: anotar <cliente> <peças> <valor>  ou  resumo");
            return 1;
    }
}
catch (EntradaInvalidaException e)
{
    Console.WriteLine($"Não anotei: {e.Message}");
    return 1;
}
catch (IOException e)
{
    Console.WriteLine($"Problema com o arquivo: {e.Message}");
    return 2;
}

static Lavagem Ler(string cliente, string pecas, string valor)
{
    if (string.IsNullOrWhiteSpace(cliente))
        throw new EntradaInvalidaException("falta o nome do cliente");

    if (!int.TryParse(pecas, out int n) || n <= 0)
        throw new EntradaInvalidaException($"\"{pecas}\" não é uma quantidade de peças");

    if (!decimal.TryParse(valor, NumberStyles.Number, new CultureInfo("pt-BR"), out decimal v) || v < 0)
        throw new EntradaInvalidaException($"\"{valor}\" não é um valor");

    return new(DateTimeOffset.UtcNow, cliente.Trim(), n, v);
}

static List<Lavagem> Carregar()
{
    if (!File.Exists(Arquivo)) return [];

    List<Lavagem> lidas = [];
    foreach ((int i, string linha) in File.ReadLines(Arquivo).Index())
    {
        try
        {
            if (JsonSerializer.Deserialize(linha, DiarioJson.Default.Lavagem) is { } l) lidas.Add(l);
        }
        catch (JsonException)
        {
            Console.WriteLine($"(linha {i + 1} ilegível, pulei)");
        }
    }
    return lidas;
}

static void Resumir(List<Lavagem> lavagens)
{
    Console.WriteLine($"{lavagens.Count} lavagens, R$ {lavagens.Sum(l => l.Valor):N2}");

    foreach (var g in lavagens.GroupBy(l => l.Cliente).OrderByDescending(g => g.Sum(l => l.Valor)))
        Console.WriteLine($"  {g.Key}: {g.Sum(l => l.Pecas)} peças, {g.Sum(l => l.Valor):N2}");
}

record Lavagem(DateTimeOffset Quando, string Cliente, int Pecas, decimal Valor);

class EntradaInvalidaException(string mensagem) : Exception(mensagem);

[JsonSerializable(typeof(Lavagem))]
partial class DiarioJson : JsonSerializerContext;
```

Os argumentos vão depois de dois traços, para o `dotnet` saber que são do **seu** programa:

```bash
dotnet run diario.cs -- anotar Célia 4 38,00
dotnet run diario.cs -- anotar Beto 2 24
dotnet run diario.cs -- anotar Célia 3 45,50
dotnet run diario.cs -- resumo
```

```text saída
Anotado: Célia, 4 peças, 38,00
Anotado: Beto, 2 peças, 24,00
Anotado: Célia, 3 peças, 45,50
3 lavagens, R$ 107,50
  Célia: 7 peças, 83,50
  Beto: 2 peças, 24,00
```

Foram **quatro** execuções separadas, e a última lembrou das três primeiras.

## Estragar de propósito

Vamos derramar café no caderno e dar entradas ruins:

```bash
echo '{"Quando":"ontem, acho' >> diario.jsonl
dotnet run diario.cs -- resumo
dotnet run diario.cs -- anotar Ana doze 10
echo "código de saída: $?"
```

```text saída
(linha 4 ilegível, pulei)
3 lavagens, R$ 107,50
  Célia: 7 peças, 83,50
  Beto: 2 peças, 24,00
Não anotei: "doze" não é uma quantidade de peças
código de saída: 1
```

A linha ilegível não derrubou o resumo, e o programa **contou** que pulou. Pular calado seria esconder uma perda. O código de saída 1 permite que outro programa saiba que não deu certo.

## Ler com calma

- **O `switch (args)`** usa [padrões de lista](/conceitos/padroes-de-propriedade-lista-e-relacao-em-csharp): confere a quantidade de palavras e já dá nome a elas.
- **Dois tipos de falha**, dois tratamentos. Entrada errada é culpa de quem digitou, e a mensagem ensina. `IOException` é do disco, e o código de saída é outro.
- **A hora é gravada em UTC**, como manda o artigo de [fusos](/conceitos/fusos-horarios-em-csharp). Converter é trabalho de quem mostra.
- **O valor** é lido em português e gravado no JSON com ponto. O arquivo abre igual em qualquer máquina.
- **O contexto `DiarioJson`** evita a [reflexão](/conceitos/json-sem-reflexao-geradores-de-codigo-em-csharp), e o arquivo único funciona sem configuração.

## Para você fazer

1. Crie o comando `hoje`, com as lavagens do dia no fuso de São Paulo.
2. Crie `exportar`, que grava um [CSV](/conceitos/xml-e-csv-em-csharp) para abrir em planilha.
3. Receba um `TimeProvider` em `Ler`, e teste uma anotação de ontem.
4. Crie `corrigir`, que troca a última linha. Use a gravação segura: escreva em outro arquivo e renomeie.

> [!atencao] Dois programas no mesmo caderno
>
> Se dois balcões anotarem **ao mesmo tempo** no mesmo arquivo, um pode levar um `IOException`, e as correções de um apagam as do outro. Para uma pessoa por vez, o arquivo resolve. Para várias, é hora de um [banco de dados](/conceitos/sql-server-e-sqlite-com-dotnet), feito para isso.
