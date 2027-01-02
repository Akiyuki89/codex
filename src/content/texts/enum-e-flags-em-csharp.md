> [!definicao]
>
> Um **enum** é um tipo com uma lista fixa de opções, cada uma com um nome: `Recebido`, `Lavando`, `Pronto`. A variável só deveria ter um desses valores, e o editor mostra quais são.

> [!analogia] O semáforo
>
> O semáforo tem **três** luzes: vermelho, amarelo e verde. Não existe "verde-claro" nem "quase vermelho". Ninguém precisa digitar a palavra, e ninguém digita errado. Já na sorveteria é diferente: o mesmo copo leva **chocolate e morango e limão**. O primeiro caso é um enum comum. O segundo é um enum com **Flags**, em que as opções se somam.

```animacao
semaforo-e-sorvete-cs
```

## O problema dos textos

Guardar a situação em texto convida ao erro: `"pronto"`, `"Pronto"`, `"prontto"`. Os três compilam. Com enum, só um:

```csharp situacao.cs
Situacao s = Situacao.Lavando;

string aviso = s switch
{
    Situacao.Recebido => "na fila",
    Situacao.Lavando => "na máquina",
    Situacao.Pronto => "pode buscar",
    _ => "situação desconhecida"
};

Console.WriteLine($"{s}: {aviso}");
Console.WriteLine((int)s);

enum Situacao { Recebido, Lavando, Pronto }
```

```bash
dotnet run situacao.cs
```

```text saída
Lavando: na máquina
1
```

Por baixo há um número: `Recebido` é 0, `Lavando` é 1. Você pode escolher os números, e, se eles vão para um banco de dados, **deve**:

```csharp
enum Situacao { Recebido = 1, Lavando = 2, Pronto = 3 }
```

Assim, alguém que puser uma opção nova no meio não muda o significado do que já foi gravado.

## Ler de um texto ou de um número

```csharp ler.cs
string digitado = "pronto";

if (Enum.TryParse(digitado, ignoreCase: true, out Situacao s))
    Console.WriteLine($"entendi: {s}");

Console.WriteLine(Enum.TryParse("99", out Situacao estranha));
Console.WriteLine(estranha);
Console.WriteLine(Enum.IsDefined(estranha));

Console.WriteLine(string.Join(", ", Enum.GetNames<Situacao>()));

enum Situacao { Recebido = 1, Lavando = 2, Pronto = 3 }
```

```bash
dotnet run ler.cs
```

```text saída
entendi: Pronto
True
99
False
Recebido, Lavando, Pronto
```

Veja a segunda linha: `"99"` foi **aceito**, embora não exista a opção 99. Um enum é um número com nomes, e qualquer número cabe nele. Ao receber dados de fora, confira com `Enum.IsDefined`.

É por isso também que a [expressão switch](/conceitos/switch-e-a-expressao-switch-em-csharp) pede o caso `_`, mesmo com todas as opções listadas.

## Flags: várias ao mesmo tempo

A etiqueta de uma roupa permite lavar, passar **e** usar secadora. Com `[Flags]`, tudo cabe em um valor:

```csharp cuidados.cs
Cuidados camisa = Cuidados.Lavar | Cuidados.Passar;

Console.WriteLine(camisa);
Console.WriteLine(camisa.HasFlag(Cuidados.Passar));
Console.WriteLine(camisa.HasFlag(Cuidados.Secadora));

camisa |= Cuidados.Secadora;
camisa &= ~Cuidados.Passar;
Console.WriteLine($"{camisa} = {(int)camisa}");

[Flags]
enum Cuidados
{
    Nenhum = 0,
    Lavar = 1,
    Passar = 2,
    Secadora = 4,
    Alvejar = 8
}
```

```bash
dotnet run cuidados.cs
```

```text saída
Lavar, Passar
True
False
Lavar, Secadora = 5
```

Os valores são **1, 2, 4, 8**: cada um dobra o anterior. Assim toda soma é única, e 5 só pode ser `Lavar` mais `Secadora`. É o mesmo truque dos [operadores de bits](/conceitos/operadores-de-bits-em-csharp).

| Quero | Escrevo |
| --- | --- |
| Juntar | `a \| b` |
| Acrescentar uma | `x \|= Cuidados.Passar` |
| Tirar uma | `x &= ~Cuidados.Passar` |
| Perguntar | `x.HasFlag(Cuidados.Passar)` |

O atributo `[Flags]` muda a **exibição**, com os nomes separados por vírgula, e avisa quem lê. Os valores em dobro são por sua conta: sem eles, a soma se confunde.

## Ações para um enum

Um enum não aceita métodos dentro. Para dar a ele uma ação, use um [método de extensão](/conceitos/metodos-de-extensao-em-csharp):

```csharp
static class SituacaoExtensoes
{
    public static bool Terminou(this Situacao s) => s is Situacao.Pronto or Situacao.Entregue;
}
```

## Quando o enum não serve mais

```ramos
O que a opção carrega?
Só o nome -> enum
Nome e dados diferentes: Recusado tem motivo, Pago tem valor -> Records, ou uma união
As opções mudam sem publicar o programa de novo -> Tabela no banco
Cada opção tem um comportamento comprido -> Uma classe para cada, com interface
```

Se o seu `switch` sobre enum se repete em oito arquivos, o enum está pedindo para virar [classes](/conceitos/composicao-em-vez-de-heranca-em-csharp).

> [!nao] O zero sempre existe
>
> Uma variável de enum que ninguém preencheu vale 0, com ou sem opção de número 0. Dê ao zero um nome que signifique "não informado", ou comece em 1 e trate o 0 como erro.

> [!atencao] Trocar a ordem das opções
>
> Sem números escritos, a ordem **é** o número. Arrumar o enum em ordem alfabética faz todo pedido "Pronto" gravado no banco virar "Lavando". Escreva os números, e nunca reaproveite o de uma opção apagada.
