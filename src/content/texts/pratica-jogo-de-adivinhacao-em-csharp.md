> [!definicao]
>
> O computador **sorteia** um número de 1 a 100 e você tenta descobrir. A cada palpite, ele diz se o número secreto é **maior** ou **menor**. É o primeiro jogo de muita gente, porque junta laço, decisão, conversão e sorteio em trinta linhas.

> [!analogia] Está quente, está frio
>
> Rute escondeu a chave do cofre em uma das cem gavetas numeradas do depósito. Você abre a 50, e ela diz: "**mais para a frente**". Com essa frase, cinquenta gavetas saíram do jogo de uma vez. Você abre a 75: "**mais para trás**". Agora são vinte e quatro. Quem abre uma por uma passa a tarde. Quem corta ao meio acha em sete.

```animacao
chave-em-cem-gavetas-cs
```

## Sortear

```csharp
int secreto = Random.Shared.Next(1, 101);
```

`Next(1, 101)` devolve um número de 1 até **100**. O limite de cima **não entra**. Escrever `Next(1, 100)` faria um jogo em que o 100 nunca sai, e ninguém notaria.

## O jogo

```csharp jogo.cs
const int Maximo = 7;

int secreto = args.Length > 0 ? int.Parse(args[0]) : Random.Shared.Next(1, 101);
int tentativas = 0;

Console.WriteLine($"Pensei em um número de 1 a 100. Você tem {Maximo} tentativas.");

while (tentativas < Maximo)
{
    Console.WriteLine($"Palpite {tentativas + 1}:");
    string? digitado = Console.ReadLine();

    if (digitado is null) return;

    if (!int.TryParse(digitado, out int palpite) || palpite is < 1 or > 100)
    {
        Console.WriteLine("  Quero um número de 1 a 100.");
        continue;
    }

    tentativas++;

    if (palpite == secreto)
    {
        Console.WriteLine($"  Acertou em {tentativas}!");
        return;
    }

    Console.WriteLine(palpite < secreto ? "  É maior." : "  É menor.");
}

Console.WriteLine($"Acabou. Era o {secreto}.");
```

Para jogar, rode `dotnet run jogo.cs` e digite. Para mostrar uma partida aqui, entregamos o número secreto como argumento e os palpites pelo `printf`:

```bash
printf '50\nabc\n75\n62\n68\n' | dotnet run jogo.cs -- 68
```

```text saída
Pensei em um número de 1 a 100. Você tem 7 tentativas.
Palpite 1:
  É maior.
Palpite 2:
  Quero um número de 1 a 100.
Palpite 2:
  É menor.
Palpite 3:
  É maior.
Palpite 4:
  Acertou em 4!
```

O "abc" levou uma bronca e **não gastou** uma tentativa.

## Entender as escolhas

| Trecho | Por que assim |
| --- | --- |
| `const int Maximo` | O 7 aparece em três lugares e muda em um só |
| `while`, e não `for` | Um palpite inválido não conta, então as voltas não batem com as tentativas |
| `continue` no inválido | Volta a perguntar sem passar pelo `tentativas++` |
| `return` no acerto | Acaba o jogo, sem cair na mensagem de derrota |
| `args[0]` opcional | Permite testar sabendo a resposta |

Essa última é uma lição que vai longe: um programa que sorteia é difícil de testar. Deixar uma **porta** para escolher o valor resolve.

Testar a derrota ficou fácil:

```bash
printf '1\n2\n3\n4\n5\n6\n7\n' | dotnet run jogo.cs -- 90 | tail -3
```

```text saída
Palpite 7:
  É maior.
Acabou. Era o 90.
```

## Por que sete bastam

Cada palpite no **meio** corta o que sobrou pela metade: 100, 50, 25, 13, 7, 4, 2, 1. Vamos fazer o computador jogar contra todos os números possíveis:

```csharp robo.cs
int pior = 0;

for (int secreto = 1; secreto <= 100; secreto++)
{
    int palpites = Jogar(secreto);
    if (palpites > pior) pior = palpites;
}

Console.WriteLine($"No pior caso: {pior} palpites");

int Jogar(int secreto)
{
    int baixo = 1, alto = 100, palpites = 0;

    while (true)
    {
        int meio = (baixo + alto) / 2;
        palpites++;

        if (meio == secreto) return palpites;
        if (meio < secreto) baixo = meio + 1;
        else alto = meio - 1;
    }
}
```

```bash
dotnet run robo.cs
```

```text saída
No pior caso: 7 palpites
```

Cem jogos, e nenhum passou de sete. Essa estratégia se chama **busca binária**, e é a mesma que um banco de dados usa, com variações, para achar um registro entre milhões.

## Sorteio que se repete

Com uma **semente** (*seed*), o sorteio dá sempre a mesma sequência. Ótimo para testes:

```csharp semente.cs
var a = new Random(42);
var b = new Random(42);

Console.WriteLine($"{a.Next(1, 101)} {a.Next(1, 101)} {a.Next(1, 101)}");
Console.WriteLine($"{b.Next(1, 101)} {b.Next(1, 101)} {b.Next(1, 101)}");
```

```bash
dotnet run semente.cs
```

```text saída
67 15 13
67 15 13
```

Isso mostra que o sorteio do `Random` é uma conta, e não acaso de verdade. Para um jogo, é mais do que suficiente.

## Para você fazer

1. Mostre quantas tentativas ainda restam.
2. Pergunte "jogar de novo?" no fim. Que laço combina?
3. Guarde o recorde da sessão: o menor número de tentativas.
4. Inverta os papéis: **você** pensa em um número, e o programa adivinha com a estratégia do robô.

> [!atencao] Random não serve para segredo
>
> Para senhas, códigos de confirmação ou prêmios em dinheiro, quem descobre a conta prevê o próximo número. Nesses casos use `RandomNumberGenerator`, como mostra [Guid e números aleatórios](/conceitos/guid-e-numeros-aleatorios-em-csharp).
