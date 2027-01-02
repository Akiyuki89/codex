> [!definicao]
>
> Uma **conversão** transforma um valor de um tipo em outro. Ela é **implícita** quando acontece sem você escrever nada, e **explícita** quando exige o tipo entre parênteses. Nos seus tipos, você escolhe quais existem.

> [!analogia] Despachar a mala
>
> No aeroporto, a **bolsa de mão** passa direto: cabe, e ninguém corre risco. Com o **violão**, o atendente para e diz: "pode amassar. **Assine aqui** que o senhor está ciente". Não é proibido, só precisa da sua assinatura. Os parênteses do `(int)` são essa assinatura. E ninguém pede assinatura para a bolsa, nem deixa o violão passar calado.

```animacao
bolsa-de-mao-e-violao-cs
```

## Você já usa as duas

```csharp numeros.cs
int pecas = 12;
decimal preciso = pecas;
Console.WriteLine(preciso);

decimal peso = 4.9m;
int inteiro = (int)peso;
Console.WriteLine(inteiro);
```

```bash
dotnet run numeros.cs
```

```text saída
12
4
```

De `int` para `decimal` nada se perde, e a conversão é silenciosa. Na volta, some o `,9`, e é preciso assinar. A lista completa está em [conversão entre tipos](/conceitos/conversao-entre-tipos-em-csharp).

## Nos seus tipos

```csharp peso.cs
Peso cesto = (Peso)4200;
int gramas = cesto;

Console.WriteLine($"{cesto}");
Console.WriteLine(gramas + 300);
Console.WriteLine(cesto);

try { Peso errado = (Peso)(-5); }
catch (ArgumentOutOfRangeException) { Console.WriteLine("peso negativo não existe"); }

readonly record struct Peso
{
    public int Gramas { get; }

    public Peso(int gramas)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(gramas);
        Gramas = gramas;
    }

    public static implicit operator int(Peso p) => p.Gramas;
    public static explicit operator Peso(int gramas) => new(gramas);

    public override string ToString() => $"{Gramas} g";
}
```

```bash
dotnet run peso.cs
```

```text saída
4200 g
4500
4200
peso negativo não existe
```

Leia a assinatura assim: `implicit operator int(Peso p)` é "de `Peso` para `int`, sem pedir". O tipo de **chegada** vem depois de `operator`, e o de **partida**, nos parênteses.

- De `Peso` para `int` sempre dá certo. Implícita.
- De `int` para `Peso` pode falhar, com um negativo. Explícita.

Olhe de novo a terceira linha da saída: saiu `4200`, **sem** o "g". O `WriteLine` tem uma versão para `int`, o peso sabia virar `int`, e a conversão aconteceu sem ninguém pedir. O `ToString` foi ignorado. É o preço de toda conversão implícita: ela também age onde você não esperava.

Sem a assinatura, o compilador cobra:

```csharp cobra.cs
Peso p = 4200;

readonly record struct Peso(int Gramas)
{
    public static explicit operator Peso(int gramas) => new(gramas);
}
```

```bash
dotnet run cobra.cs
```

```text saída
cobra.cs(1,10): error CS0266: Cannot implicitly convert type 'int' to 'Peso'. An explicit conversion exists (are you missing a cast?)
```

*An explicit conversion exists*: há um caminho, e você precisa pedir.

## A regra para escolher

| Pergunta | Implícita | Explícita |
| --- | --- | --- |
| Pode perder informação? | Não | Sim |
| Pode dar erro? | Nunca | Pode |
| Quem lê percebe? | Não, e tudo bem | Sim, pelos parênteses |

Uma conversão implícita que derruba o programa é das piores armadilhas: o erro surge em uma linha que parece um `=` comum.

## Quando não usar

Converter uma classe de negócio em outra por operador parece elegante e esconde trabalho:

```csharp
PedidoResposta r = pedido;   // de onde saiu isto?
```

Um método com nome conta a história: `pedido.ParaResposta()`. Guarde os operadores para tipos que **são um valor**: peso, dinheiro, código.

E para **texto**, o costume do .NET é `Parse` e `TryParse`:

```csharp codigo.cs
Console.WriteLine(Etiqueta.TryParse("a-017", null, out Etiqueta e) ? e : "inválida");
Console.WriteLine(Etiqueta.TryParse("17", null, out _));

readonly record struct Etiqueta(char Setor, int Numero) : IParsable<Etiqueta>
{
    public static bool TryParse(string? texto, IFormatProvider? cultura, out Etiqueta etiqueta)
    {
        etiqueta = default;
        if (texto is not [var setor, '-', .. var resto] || !char.IsLetter(setor)) return false;
        if (!int.TryParse(resto, out int numero)) return false;

        etiqueta = new(char.ToUpper(setor), numero);
        return true;
    }

    public static Etiqueta Parse(string texto, IFormatProvider? cultura)
        => TryParse(texto, cultura, out Etiqueta e) ? e : throw new FormatException($"Etiqueta inválida: {texto}");

    public override string ToString() => $"{Setor}-{Numero:000}";
}
```

```bash
dotnet run codigo.cs
```

```text saída
A-017
False
```

O contrato `IParsable<T>` é o mesmo de `int` e `decimal`. Cumprindo-o, o seu tipo é aceito direto nas [rotas da API](/conceitos/ler-rota-query-cabecalho-e-corpo-no-aspnet): `/pecas/{etiqueta}` já chega convertida.

```ramos
Que conversão eu ofereço?
Sempre dá certo e nada se perde -> implicit
Pode falhar ou arredondar -> explicit
Vem de texto -> Parse e TryParse
Entre classes de negócio -> Um método com nome
```

> [!nao] Uma por vez
>
> O compilador encadeia no máximo **uma** conversão sua. Se há de A para B e de B para C, ele não faz A virar C sozinho.

> [!atencao] Implícita nos dois sentidos
>
> Com `implicit` de `Peso` para `int` **e** de `int` para `Peso`, os dois tipos se misturam sem barreira, e volta a ser possível somar peso com número de sapato. O tipo foi criado para impedir isso. Deixe no máximo um lado implícito.
