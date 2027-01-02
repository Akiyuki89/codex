> [!definicao]
>
> Um **comentário** é um recado para pessoas, escrito no meio do código. O compilador pula. Uma **convenção de nome** é um combinado sobre como escrever os nomes, para que qualquer programador de C# reconheça o que é o quê só de olhar.

> [!analogia] O cheiro do cesto sem nome
>
> No depósito há dois cestos. Um tem a etiqueta "**lençóis do hotel, entregar sexta**". O outro diz "**coisas 2**". Qual deles você vai ter que abrir e cheirar para saber o que é? No código é a mesma coisa. E ao lado do primeiro há um papel: "*não usar água quente: encolheu em março*". Isso é um comentário bom, porque conta o que o cesto sozinho não contaria.

```animacao
cesto-com-etiqueta-cs
```

## Escrever um comentário

```csharp frete.cs
// O hotel paga metade do frete: acordo de março.
decimal frete = 12.00m / 2;

/* Este formato ocupa
   várias linhas. */
Console.WriteLine(frete); // também cabe no fim da linha
```

```bash
dotnet run frete.cs
```

```text saída
6,00
```

Nada do que está em `//` ou entre `/*` e `*/` mudou o resultado.

Comentar também serve para **desligar** uma linha enquanto você investiga. No VS Code, marque as linhas e use Ctrl + K e depois Ctrl + C. Apague antes de entregar: código morto só confunde.

## Comentário bom e comentário ruim

| Ruim | Por quê | Melhor |
| --- | --- | --- |
| `// soma 1` em `total = total + 1;` | Repete o código | Nenhum |
| `// x é o prazo` em `int x = 3;` | Conserta um nome ruim | `int prazoEmDias = 3;` |
| `// não mexer!!!` | Não diz o motivo | `// o banco exige 3 casas aqui` |

O código conta **o que** acontece. O comentário conta **por que** é assim.

## Comentário de documentação

Três barras em cima de um método criam uma explicação que o **editor mostra** quando alguém passa o mouse:

```csharp calda.cs
Console.WriteLine(Calda.Sabao(4));

static class Calda
{
    /// <summary>Calcula o sabão de uma lavagem.</summary>
    /// <param name="quilos">Peso da roupa seca.</param>
    /// <returns>Sabão em mililitros.</returns>
    public static int Sabao(int quilos) => quilos * 25;
}
```

```bash
dotnet run calda.cs
```

```text saída
100
```

No editor, digite `///` na linha de cima do método e o modelo aparece pronto.

## Como se escreve cada nome

Como um nome não pode ter espaço, as palavras são coladas e a maiúscula marca a divisa:

| Estilo | Exemplo | Usado em |
| --- | --- | --- |
| camelCase | `precoPorPeca` | Variáveis e parâmetros |
| PascalCase | `CalcularTotal` | Métodos, classes, propriedades, constantes |
| `_camelCase` | `_maquinas` | Campos privados de uma classe |
| I + PascalCase | `IAvisador` | Interfaces |
| T + PascalCase | `TItem` | Tipos genéricos |
| final Async | `SalvarAsync` | Métodos assíncronos |

Você ainda não conhece metade dessa lista. Guarde só as duas primeiras linhas por enquanto: **variável começa com minúscula, método começa com maiúscula**.

Veja todos convivendo:

```csharp nomes.cs
int pecasDoPedido = 3;
Console.WriteLine(CalcularTotal(pecasDoPedido));

decimal CalcularTotal(int quantidade)
{
    const decimal PrecoPorPeca = 9.50m;
    return quantidade * PrecoPorPeca;
}
```

```bash
dotnet run nomes.cs
```

```text saída
28,50
```

## O que o compilador proíbe

Convenção é educação. Estas aqui são **lei**:

- o nome começa com letra ou `_`, nunca com número;
- não tem espaço nem hífen;
- não pode ser uma palavra da linguagem, como `class` ou `int`;
- maiúscula e minúscula são diferentes: `total` e `Total` são duas coisas.

```csharp proibido.cs
int 2via = 2;
```

```bash
dotnet run proibido.cs
```

```text saída
proibido.cs(1,5): error CS1001: Identifier expected
```

*Identifier expected* quer dizer "eu esperava um nome". O compilador viu o `2` e pensou que vinha um número.

Acentos são permitidos, como em `preço`. Mesmo assim, quase ninguém usa nos nomes, porque nem todo teclado e nem toda ferramenta se dão bem com eles. Nesta trilha, os **textos** têm acento e os **nomes** não.

> [!nao] Português ou inglês?
>
> As peças do .NET são em inglês, e muitas equipes escrevem tudo nele. Outras usam português para as palavras do negócio, como `Pedido`. As duas escolhas funcionam. Misturar `Order` e `Pedido` para a mesma coisa, não.

> [!atencao] Comentário velho mente
>
> O código muda, e o recado ao lado fica. Um comentário que diz "desconto de 10%" em cima de um cálculo de 15% é pior do que nenhum. Mudou a linha, leia o que está escrito em volta.
