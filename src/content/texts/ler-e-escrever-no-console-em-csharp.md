> [!definicao]
>
> O **console** é a janela de texto do terminal. `Console.WriteLine` fala com a pessoa. `Console.ReadLine` **escuta**: o programa para, espera alguém digitar e apertar Enter, e devolve o que foi escrito.

> [!analogia] A conversa no balcão
>
> "Nome, por favor?" Rute pergunta e **fica em silêncio**, de caneta na mão. Enquanto o cliente não fala, ela não escreve nada. Quando ele diz, ela anota do jeito que ouviu. Se ele disser "três e pouco" no campo de quantidade, a anotação vai ser "três e pouco". Interpretar é **outro** trabalho, que vem depois.

```animacao
conversa-no-balcao-cs
```

## Perguntar e escutar

```csharp balcao.cs
Console.Write("Nome: ");
string? nome = Console.ReadLine();

Console.WriteLine();
Console.WriteLine($"Obrigada, {nome}!");
```

Rode com `dotnet run balcao.cs`, digite um nome e aperte Enter.

Para mostrar a saída aqui, mandamos a resposta pelo próprio comando. O `echo` escreve "Célia", e o `|` entrega isso ao programa, como se alguém tivesse digitado:

```bash
echo "Célia" | dotnet run balcao.cs
```

```text saída
Nome: 
Obrigada, Célia!
```

No seu terminal, o nome digitado aparece ao lado de `Nome:`.

Usamos `Write` na pergunta para o cursor ficar na mesma linha. E o tipo é `string?`, com interrogação, porque pode não vir nada.

## Tudo chega como texto

```csharp soma.cs
Console.Write("Camisas: ");
string? camisas = Console.ReadLine();

Console.Write("Calças: ");
string? calcas = Console.ReadLine();

Console.WriteLine();
Console.WriteLine($"Errado: {camisas + calcas}");
Console.WriteLine($"Certo:  {int.Parse(camisas!) + int.Parse(calcas!)}");
```

```bash
printf '4\n3\n' | dotnet run soma.cs
```

```text saída
Camisas: Calças: 
Errado: 43
Certo:  7
```

Com textos, o `+` emendou: 43. É preciso transformar em número antes. O `int.Parse` faz isso, mas **derruba o programa** se a pessoa escrever "quatro". O jeito seguro é o [TryParse](/conceitos/converter-com-tryparse-em-csharp).

## Insistir até vir algo

O `while` repete enquanto a condição for verdadeira:

```csharp insiste.cs
string? nome = "";

while (string.IsNullOrWhiteSpace(nome))
{
    Console.WriteLine("Seu nome?");
    nome = Console.ReadLine();
    if (nome is null) return;
}

Console.WriteLine($"Anotado: {nome.Trim()}");
```

```bash
printf '\n   \nCélia\n' | dotnet run insiste.cs
```

```text saída
Seu nome?
Seu nome?
Seu nome?
Anotado: Célia
```

Foram três tentativas: uma vazia, uma só com espaços e a boa. A linha do `is null` cuida de um caso especial: se a entrada **acabou**, `ReadLine` devolve `null` para sempre, e sem ela o laço nunca pararia.

## Cores

```csharp cores.cs
Console.ForegroundColor = ConsoleColor.Yellow;
Console.WriteLine("Atenção: peça delicada");
Console.ResetColor();
Console.WriteLine("Texto comum");
```

Rode este na sua máquina: a primeira linha sai amarela. O `ResetColor` é importante, porque a cor fica ligada até alguém desligar.

## Outras ferramentas

| Ferramenta | O que faz |
| --- | --- |
| `Console.ReadKey()` | Espera **uma tecla**, sem Enter |
| `Console.ReadKey(true)` | Igual, sem mostrar a tecla |
| `Console.Clear()` | Limpa a tela |
| `Console.Title` | Muda o título da janela |
| `Console.Error.WriteLine` | Escreve no canal de erros |

## Dois canais de saída

O terminal tem um canal para **resultados** e outro para **erros**. Na tela os dois se misturam. A separação aparece quando alguém guarda o resultado em um arquivo:

```csharp canais.cs
Console.WriteLine("4 camisas");
Console.Error.WriteLine("aviso: impressora sem papel");
```

```bash
dotnet run canais.cs > resultado.txt
echo "--- no arquivo:"
cat resultado.txt
```

```text saída
aviso: impressora sem papel
--- no arquivo:
4 camisas
```

O aviso foi para a tela, e o arquivo ficou limpo. Por isso mensagens de problema vão em `Console.Error`.

> [!nao] E em uma API?
>
> Um servidor não tem ninguém na frente do teclado. Lá, os dados chegam pela rede, e as mensagens vão para os *logs*. O console serve para estudar, para ferramentas de terminal e para tarefas automáticas.

> [!atencao] Senha não se lê com ReadLine
>
> O que a pessoa digita aparece na tela, e quem está atrás lê. Para segredos, use `ReadKey(true)` em um laço, que não mostra as teclas. E nunca escreva a senha de volta no console nem no log.
