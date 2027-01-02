> [!definicao]
>
> **bool** guarda verdadeiro ou falso. **char** guarda **um** caractere: uma letra, um dígito, um sinal. **string** guarda um texto inteiro, que é uma fila de caracteres.

> [!analogia] Luz, letra e faixa
>
> Na porta da lavanderia há um **interruptor**: aceso ou apagado, sem meio-termo. É o `bool`. Na máquina de bordar, sai **uma letra por vez** no bolso da camisa. É o `char`. E na fachada há uma **faixa** de pano com a frase toda. É a `string`.

```animacao
luz-letra-e-faixa-cs
```

## bool: sim ou não

```csharp luz.cs
bool lojaAberta = true;
int pecas = 12;
bool pedidoGrande = pecas > 10;

Console.WriteLine(lojaAberta);
Console.WriteLine(pedidoGrande);
Console.WriteLine(!lojaAberta);
```

```bash
dotnet run luz.cs
```

```text saída
True
True
False
```

`pecas > 10` é uma **pergunta**, e a resposta é um `bool`. O `!` inverte: o aceso vira apagado. Quase toda decisão de um programa passa por um `bool`.

Um bom nome de `bool` soa como pergunta de sim ou não: `lojaAberta`, `temDesconto`, `estaPago`.

## char: um caractere

Aspas **simples**:

```csharp letra.cs
char inicial = 'R';
char tamanho = 'G';

Console.WriteLine($"{inicial}{tamanho}");
Console.WriteLine(char.IsDigit('7'));
Console.WriteLine(char.ToLower(inicial));
Console.WriteLine((int)inicial);
```

```bash
dotnet run letra.cs
```

```text saída
RG
True
r
82
```

A última linha mostra o segredo: por dentro, toda letra é um **número**, e `R` é o 82. Existe uma tabela mundial, chamada **Unicode**, que dá um número a cada caractere de cada alfabeto.

## string: um texto

Aspas **duplas**:

```csharp faixa.cs
string nome = "Rute";
string vazia = "";

Console.WriteLine(nome.Length);
Console.WriteLine(nome[0]);
Console.WriteLine("Lavanderia da " + nome);
Console.WriteLine(vazia.Length);
```

```bash
dotnet run faixa.cs
```

```text saída
4
R
Lavanderia da Rute
0
```

- `Length` conta os caracteres.
- `nome[0]` pega o primeiro. A contagem começa no zero, então o último está em `Length - 1`.
- `+` emenda textos.
- `""` é um texto que existe e não tem nada dentro.

| | `char` | `string` |
| --- | --- | --- |
| Aspas | `'R'` | `"Rute"` |
| Quantos caracteres | Um, exatamente | Zero ou mais |
| Pode ser vazio | Não | Sim |

## Caracteres de escape

Como pôr aspas dentro de um texto que é marcado por aspas? Com a **barra invertida**, que muda o sentido do caractere seguinte:

```csharp escape.cs
Console.WriteLine("Ela disse: \"sem goma\"");
Console.WriteLine("Linha 1\nLinha 2");
Console.WriteLine("Peça\tPreço");
Console.WriteLine("C:\\pedidos\\hoje");
Console.WriteLine(@"C:\pedidos\hoje");
```

```bash
dotnet run escape.cs
```

```text saída
Ela disse: "sem goma"
Linha 1
Linha 2
Peça	Preço
C:\pedidos\hoje
C:\pedidos\hoje
```

| Código | Resultado |
| --- | --- |
| `\"` | Aspas |
| `\n` | Pula linha |
| `\t` | Tabulação |
| `\\` | Uma barra invertida |

O `@` antes das aspas desliga os escapes: cada barra vale ela mesma. Ajuda muito em caminhos de arquivo do Windows.

## É número ou é texto?

```ramos
Faz sentido somar dois desses?
Sim, como preços e quantidades -> Número
Não, como CPF, CEP e telefone -> string
```

Guardar o CEP `01310-100` em um `int` perderia o zero da frente e o traço. Ele tem dígitos, mas não é uma quantidade.

> [!nao] O tamanho de um emoji
>
> `"👕".Length` responde **2**. O .NET guarda texto em pedaços de 16 bits, e os emojis precisam de dois. Para contar o que a pessoa enxerga, use `new StringInfo(texto).LengthInTextElements`, que fica em `System.Globalization`.

> [!atencao] 'R' e "R" não são iguais
>
> Um é `char`, o outro é `string`, e o compilador não deixa trocar. `string nome = 'Rute';` ainda rende o erro "Too many characters in character literal": caracteres demais para aspas simples.
