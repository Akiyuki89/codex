> [!definicao]
>
> **throw** lança uma exceção: o método para ali e avisa quem chamou que **não conseguiu** cumprir o prometido. Você pode lançar os tipos prontos do .NET ou criar os seus.

> [!analogia] O freio de emergência do trem
>
> Em cada vagão há uma alavanca vermelha. Quem vê a **porta aberta** com o trem andando puxa na hora. Não deixa para avisar na próxima estação. O trem para, e o maquinista quer saber duas coisas: **o que** houve e **em qual vagão**. Alavanca puxada sem explicação faz todo mundo perder uma hora procurando. E ninguém a puxa para reclamar do café.

```animacao
freio-de-emergencia-cs
```

## Parar na hora

```csharp freio.cs
Caixa caixa = new();
caixa.Abrir();
caixa.Receber(38m);

Tentar(() => caixa.Receber(-5m));
Tentar(() => caixa.Abrir());

static void Tentar(Action acao)
{
    try { acao(); }
    catch (Exception e) { Console.WriteLine($"{e.GetType().Name}: {e.Message}"); }
}

class Caixa
{
    private bool _aberto;
    public decimal Saldo { get; private set; }

    public void Abrir()
    {
        if (_aberto) throw new InvalidOperationException("O caixa já está aberto");
        _aberto = true;
    }

    public void Receber(decimal valor)
    {
        if (valor <= 0)
            throw new ArgumentOutOfRangeException(nameof(valor), valor, "O valor precisa ser maior que zero");

        Saldo += valor;
    }
}
```

```bash
dotnet run freio.cs
```

```text saída
ArgumentOutOfRangeException: O valor precisa ser maior que zero (Parameter 'valor')
Actual value was -5.
InvalidOperationException: O caixa já está aberto
```

A conferência vem **antes** de mexer no saldo. Se ela falha, o caixa continua como estava.

`nameof(valor)` escreve o nome do parâmetro. É melhor do que `"valor"` entre aspas, porque acompanha se alguém trocar o nome.

## Qual tipo lançar

| Tipo | Quando |
| --- | --- |
| `ArgumentException` | O parâmetro não serve |
| `ArgumentNullException` | Veio `null` onde não podia |
| `ArgumentOutOfRangeException` | O número está fora da faixa |
| `InvalidOperationException` | O pedido é válido, mas **agora** não dá |
| `NotSupportedException` | Este objeto não faz isso |
| `NotImplementedException` | Ainda não escrevi. Não pode ir para produção |
| `KeyNotFoundException` | Procurou por uma chave que não existe |

Para as três primeiras há atalhos, que cabem em uma linha:

```csharp
ArgumentNullException.ThrowIfNull(cliente);
ArgumentException.ThrowIfNullOrWhiteSpace(nome);
ArgumentOutOfRangeException.ThrowIfNegativeOrZero(pecas);
```

Não lance `Exception` pura: quem chama não tem como separar o seu erro dos outros.

## Uma mensagem que ajuda

Às três da manhã, em um log, "Erro ao processar" não ajuda ninguém. "O pedido 812 tem 9000 g, e a máquina L1 aguenta 5000 g" já diz onde olhar. Ponha **o que** foi tentado, **o valor** que chegou e **o limite**. Não ponha senha, CPF nem cartão: logs são lidos por muita gente.

## Um tipo seu

Crie quando alguém vai tratar **aquele** erro de modo diferente:

```csharp proprio.cs
try { Maquina.Lavar(9000); }
catch (PesoExcedidoException e)
{
    Console.WriteLine(e.Message);
    Console.WriteLine($"divida em {Math.Ceiling((double)e.Gramas / e.Limite)} lotes");
}

static class Maquina
{
    public static void Lavar(int gramas)
    {
        if (gramas > 5000) throw new PesoExcedidoException(gramas, 5000);
    }
}

class PesoExcedidoException(int gramas, int limite)
    : Exception($"Vieram {gramas} g, e o limite é {limite} g")
{
    public int Gramas { get; } = gramas;
    public int Limite { get; } = limite;
}
```

```bash
dotnet run proprio.cs
```

```text saída
Vieram 9000 g, e o limite é 5000 g
divida em 2 lotes
```

O nome termina em `Exception`, por costume. E os **dados** vão em propriedades: quem trata não precisa caçar números dentro do texto.

## Embrulhar sem perder a causa

Às vezes vale trocar um erro técnico por um que faça sentido para quem chama. Leve o original junto, no segundo parâmetro:

```csharp embrulhar.cs
try { CarregarTabela(); }
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
    Console.WriteLine($"causa: {e.InnerException?.GetType().Name}");
}

static void CarregarTabela()
{
    try { _ = decimal.Parse("nove e meio"); }
    catch (FormatException e)
    {
        throw new InvalidOperationException("A tabela de preços tem uma linha inválida", e);
    }
}
```

```bash
dotnet run embrulhar.cs
```

```text saída
A tabela de preços tem uma linha inválida
causa: FormatException
```

`InnerException` é a caixa dentro da caixa. Sem ela, você saberia que a tabela está ruim, e não o motivo.

## throw ou throw e

Dentro de um `catch`, para registrar e deixar subir, escreva `throw;`, **sem** a variável:

```csharp repassar.cs
Mostrar("throw;", () => { try { Fundo(); } catch { throw; } });
Mostrar("throw e;", () => { try { Fundo(); } catch (Exception e) { throw e; } });

static void Fundo() => throw new InvalidOperationException("quebrou");

static void Mostrar(string nome, Action acao)
{
    try { acao(); }
    catch (Exception e) { Console.WriteLine($"{nome} ainda mostra Fundo? {e.StackTrace!.Contains("Fundo")}"); }
}
```

```bash
dotnet run repassar.cs
```

```text saída
repassar.cs(2,68): warning CA2200: Re-throwing caught exception changes stack information (https://learn.microsoft.com/dotnet/fundamentals/code-analysis/quality-rules/ca2200)
throw; ainda mostra Fundo? True
throw e; ainda mostra Fundo? False
```

Com `throw e;`, o caminho recomeça dali, e o lugar onde quebrou de verdade se perde. O compilador até avisa.

```ramos
Lanço uma exceção?
O método não consegue cumprir o que promete -> Sim
Quem chamou errou nos parâmetros -> Sim, logo na primeira linha
É um resultado comum: cliente não achado, cartão recusado -> Talvez não. Veja o tipo Result
É para pular para outro ponto do código -> Não. Use if e return
```

> [!nao] throw como expressão
>
> Cabe em lugares onde se espera um valor: `nome ?? throw new ArgumentException("falta o nome")`. Também em uma seta do `switch`.

> [!atencao] Exceção custa caro
>
> Lançar e pegar uma exceção é **milhares de vezes** mais lento do que um `if`, porque o .NET monta o caminho inteiro. Para um problema raro, tanto faz. Para validar cada linha de um arquivo com um milhão delas, use `TryParse` ou um retorno.
