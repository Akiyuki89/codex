> [!definicao]
>
> Um **Result** é um tipo que guarda **uma de duas respostas**: deu certo, com o valor, ou não deu, com o motivo. Em vez de lançar uma [exceção](/conceitos/lancar-e-criar-excecoes-em-csharp), o método **devolve** a falha, como qualquer outro resultado.

> [!analogia] A maquininha de cartão
>
> Você passa o cartão, e a maquininha responde: "**Aprovada**" ou "**Não autorizada: saldo insuficiente**". A segunda não faz soar uma sirene nem fecha a loja. É uma das respostas normais do aparelho, e o papel sai impresso nas duas. Agora, se a maquininha **pegar fogo**, aí é outra história: isso ninguém esperava, e todo mundo para. A recusa é um `Result`. O fogo é a exceção.

```animacao
maquininha-de-cartao-cs
```

## O problema de lançar tudo

Olhe só para a assinatura:

```csharp
Recibo Cobrar(Cartao cartao, decimal valor)
```

Ela promete um recibo. Nada conta que o cartão pode ser recusado. Quem chama descobre na documentação, ou quando o programa cair. E cartão recusado acontece todo dia.

## Um Result pequeno

```csharp maquininha.cs
foreach (decimal valor in new[] { 38m, 900m })
{
    Result<string> r = Cobrar(valor);

    Console.WriteLine(r.Ok ? $"aprovada: {r.Valor}" : $"recusada: {r.Erro}");
}

static Result<string> Cobrar(decimal valor)
{
    decimal limite = 200m;

    if (valor > limite)
        return Result<string>.Falha($"limite de {limite:N2}");

    return Result<string>.Sucesso($"recibo de {valor:N2}");
}

sealed record Result<T>
{
    public bool Ok { get; private init; }
    public T? Valor { get; private init; }
    public string? Erro { get; private init; }

    private Result() { }

    public static Result<T> Sucesso(T valor) => new() { Ok = true, Valor = valor };
    public static Result<T> Falha(string erro) => new() { Erro = erro };
}
```

```bash
dotnet run maquininha.cs
```

```text saída
aprovada: recibo de 38,00
recusada: limite de 200,00
```

O construtor é `private`: só se cria um resultado por `Sucesso` ou `Falha`, e as misturas estranhas não existem. Agora a assinatura `Result<string> Cobrar(...)` **avisa** que pode não dar certo.

## Obrigar a tratar os dois

Nada impede alguém de ler `r.Valor` sem olhar `r.Ok`. Um método que exige as duas respostas resolve:

```csharp duas.cs
Console.WriteLine(Dividir(10, 4).Caso(v => $"cada um leva {v}", erro => $"ops: {erro}"));
Console.WriteLine(Dividir(10, 0).Caso(v => $"cada um leva {v}", erro => $"ops: {erro}"));

static Result<decimal> Dividir(decimal total, int pessoas) => pessoas == 0
    ? new Result<decimal>.Falha("não há com quem dividir")
    : new Result<decimal>.Sucesso(total / pessoas);

abstract record Result<T>
{
    private Result() { }

    public sealed record Sucesso(T Valor) : Result<T>;
    public sealed record Falha(string Erro) : Result<T>;

    public R Caso<R>(Func<T, R> certo, Func<string, R> errado) => this switch
    {
        Sucesso s => certo(s.Valor),
        Falha f => errado(f.Erro),
        _ => throw new System.Diagnostics.UnreachableException()
    };
}
```

```bash
dotnet run duas.cs
```

```text saída
cada um leva 2,5
ops: não há com quem dividir
```

Aqui são dois records, e o valor só existe dentro do `Sucesso`. No C# 15, com o .NET 11, uma [união](/conceitos/unioes-um-tipo-ou-outro-em-csharp) faz isso com menos linhas, e o próprio compilador cobra os dois casos.

## Encadear passos

Três etapas que podem falhar viram uma escada de `if`. Um método que só segue adiante quando deu certo arruma isso:

```csharp cadeia.cs
Console.WriteLine(Receber("4").Depois(Pesar).Depois(Cobrar));
Console.WriteLine(Receber("quatro").Depois(Pesar).Depois(Cobrar));
Console.WriteLine(Receber("50").Depois(Pesar).Depois(Cobrar));

static Result<int> Receber(string texto)
    => int.TryParse(texto, out int n) ? new(n, null) : new(0, $"\"{texto}\" não é número");

static Result<int> Pesar(int pecas)
    => pecas <= 20 ? new(pecas * 300, null) : new(0, "não cabe na máquina");

static Result<decimal> Cobrar(int gramas) => new(gramas * 0.02m, null);

record Result<T>(T Valor, string? Erro)
{
    public Result<R> Depois<R>(Func<T, Result<R>> proximo)
        => Erro is null ? proximo(Valor) : new(default!, Erro);

    public override string ToString() => Erro is null ? $"ok: {Valor}" : $"parou: {Erro}";
}
```

```bash
dotnet run cadeia.cs
```

```text saída
ok: 24,00
parou: "quatro" não é número
parou: não cabe na máquina
```

No segundo caso, `Pesar` e `Cobrar` nem rodaram. O primeiro erro atravessou a corrente até o fim.

## Quatro jeitos de dizer "não deu"

| Jeito | Conta o motivo? | Bom para |
| --- | --- | --- |
| `null` | Não | Buscar algo que pode não existir |
| `bool TryX(out ...)` | Não | Converter texto, tirar de uma fila |
| `Result` | Sim | Regra de negócio com vários desfechos |
| Exceção | Sim, com o caminho todo | Defeito, ambiente quebrado, uso errado |

```ramos
Exceção ou Result?
Acontece todo dia, e a tela tem uma frase para isso -> Result
Não deveria acontecer nunca -> Exceção
Foi erro de quem programou -> Exceção
Caiu a rede ou o banco -> Exceção, tratada na borda
Não sei -> Exceção. É o padrão do .NET, e todos conhecem
```

> [!nao] Bibliotecas prontas
>
> Há pacotes como ErrorOr e FluentResults, com encadeamento e listas de erros. Um tipo de vinte linhas, como os daqui, também serve e não cria dependência. Escolha **um** para o projeto inteiro.

> [!atencao] Result em tudo
>
> Se cada método devolve `Result`, todo `int` vem embrulhado, e o código vira uma sucessão de desembrulhos. Pior: muita gente embrulha exceções de banco em um `Result` e perde o caminho do erro. Use nas operações de **negócio**, na fronteira delas, e deixe o resto em paz.
