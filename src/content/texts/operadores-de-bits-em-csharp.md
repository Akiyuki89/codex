> [!definicao]
>
> Um **bit** é a menor informação do computador: 0 ou 1. Todo número é uma fila deles. Os **operadores de bits** mexem nessa fila diretamente, um bit de cada vez.

> [!analogia] O quadro de luz
>
> No corredor da lavanderia há um quadro com **quatro interruptores**: lâmpada, ventilador, letreiro e rádio. Em vez de anotar quatro "sim ou não", Rute olha a posição das chaves: **1 0 1 1**. Uma olhada, quatro respostas. Um número guarda do mesmo jeito: cada bit é uma chave do quadro.

```animacao
quadro-de-luz-com-quatro-chaves-cs
```

## Você vai precisar disso?

Para uma API comum, raramente. Este artigo ajuda a **reconhecer** os sinais quando aparecerem: em permissões, em cores, em redes e nos [enums com Flags](/conceitos/enum-e-flags-em-csharp). Leia uma vez e volte quando precisar.

## Contar em binário

Na base 10, cada casa vale dez vezes a anterior. Em binário, vale **duas** vezes:

| Casa | 8 | 4 | 2 | 1 |
| --- | --- | --- | --- | --- |
| Bits | 1 | 0 | 1 | 1 |
| Vale | 8 | 0 | 2 | 1 |

Some: 8 + 2 + 1 = **11**. No C#, `0b` na frente quer dizer "estou escrevendo em binário", e `:B4` mostra com quatro casas:

```csharp binario.cs
int quadro = 0b1011;

Console.WriteLine(quadro);
Console.WriteLine($"{quadro:B4}");
Console.WriteLine($"{5:B4}");
```

```bash
dotnet run binario.cs
```

```text saída
11
1011
0101
```

## Dar nome às chaves

```csharp chaves.cs
const int Radio = 0b0001;
const int Letreiro = 0b0010;
const int Ventilador = 0b0100;
const int Lampada = 0b1000;

int quadro = 0;

quadro |= Lampada;
quadro |= Radio;
Console.WriteLine($"liguei dois:        {quadro:B4}");

bool radioLigado = (quadro & Radio) != 0;
bool ventiladorLigado = (quadro & Ventilador) != 0;
Console.WriteLine($"rádio {radioLigado}, ventilador {ventiladorLigado}");

quadro &= ~Radio;
Console.WriteLine($"desliguei o rádio:  {quadro:B4}");

quadro ^= Letreiro;
Console.WriteLine($"inverti o letreiro: {quadro:B4}");
```

```bash
dotnet run chaves.cs
```

```text saída
liguei dois:        1001
rádio True, ventilador False
desliguei o rádio:  1000
inverti o letreiro: 1010
```

Cada constante tem **um** bit ligado, em uma casa diferente.

| Sinal | Nome | Regra, casa por casa | Serve para |
| --- | --- | --- | --- |
| `\|` | OU | 1 se algum for 1 | **Ligar** |
| `&` | E | 1 se os dois forem 1 | **Conferir** |
| `^` | OU exclusivo | 1 se forem diferentes | **Inverter** |
| `~` | NÃO | Troca todos | Ajudar a **desligar** |

Veja a conferência no papel. O `&` apaga tudo, menos a casa que interessa:

```text
quadro      1 0 0 1
Radio       0 0 0 1
            -------
&           0 0 0 1   não é zero: está ligado
```

## Empurrar os bits

`<<` empurra para a esquerda e põe zeros no fim. `>>` empurra para a direita:

```csharp empurra.cs
Console.WriteLine(3 << 1);
Console.WriteLine(3 << 2);
Console.WriteLine(12 >> 1);
Console.WriteLine(1 << 3);
```

```bash
dotnet run empurra.cs
```

```text saída
6
12
6
8
```

Cada passo para a esquerda **dobra**. Cada passo para a direita **divide por dois**. Por isso `1 << 3` é um jeito comum de escrever "a quarta chave", que vale 8.

## Um caso real: cor

Uma cor na web, como `#1E90FF`, são três números juntos: vermelho, verde e azul, com 8 bits cada. Para separá-los, empurra-se e confere-se:

```csharp cor.cs
int cor = 0x1E90FF;

int vermelho = (cor >> 16) & 0xFF;
int verde = (cor >> 8) & 0xFF;
int azul = cor & 0xFF;

Console.WriteLine($"{vermelho}, {verde}, {azul}");
```

```bash
dotnet run cor.cs
```

```text saída
30, 144, 255
```

`0x` escreve em **hexadecimal**, a base 16, em que cada letra ou dígito vale quatro bits. `0xFF` são oito bits ligados: um molde que deixa passar só os últimos oito.

> [!nao] Permissões de arquivo no Linux
>
> O famoso `chmod 755` é isso: cada dígito guarda três chaves, ler (4), escrever (2) e executar (1). `7` é 4+2+1, tudo ligado. `5` é 4+1, ler e executar.

> [!atencao] & não é &&
>
> `&` com números trabalha nos bits. `&&` só aceita `bool` e faz curto-circuito. E o `&` é resolvido **depois** do `!=`: sem os parênteses em `(quadro & Radio) != 0`, o código nem compila.
