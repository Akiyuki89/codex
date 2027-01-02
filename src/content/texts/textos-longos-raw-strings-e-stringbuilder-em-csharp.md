> [!definicao]
>
> **Raw string** (texto cru) é um texto entre **três aspas**: o que você escreve é o que sai, com linhas, aspas e barras. **StringBuilder** é um montador: você vai acrescentando pedaços e, no fim, pede o texto pronto.

> [!analogia] Passar a limpo
>
> Para escrever um aviso grande, dá para copiar a folha inteira **a cada palavra nova**: escreve "Prezados", joga fora, escreve "Prezados clientes", joga fora… Ou dá para rabiscar tudo em uma **prancheta de rascunho** e passar a limpo **uma vez**, no fim. O `+` dentro de um laço copia a folha toda hora. O `StringBuilder` é a prancheta.

```animacao
prancheta-de-rascunho-cs
```

## Três aspas

```csharp aviso.cs
string aviso = """
    AVISO
    Peças com "goma" saem amanhã.
    Pasta: C:\avisos
    """;

Console.WriteLine(aviso);
```

```bash
dotnet run aviso.cs
```

```text saída
AVISO
Peças com "goma" saem amanhã.
Pasta: C:\avisos
```

As aspas e a barra entraram sem escape nenhum. As regras:

- as três aspas de abertura ficam **no fim** de uma linha;
- as de fechamento ficam **sozinhas** na última linha;
- o texto é o que está no meio.

Os quatro espaços da esquerda sumiram. Quem manda nisso são as **aspas de fechamento**: o que estiver à esquerda delas é retirado de todas as linhas. Assim o texto acompanha o recuo do código e sai limpo.

Se alguma linha começar **antes** das aspas finais, o compilador reclama.

## Encaixar valores

Com um `$` na frente, as chaves funcionam como na interpolação comum. Mas formatos como o **JSON** já usam chaves. Para eles, ponha **dois** cifrões, e cada lacuna passa a pedir duas chaves:

```csharp json.cs
string cliente = "Célia";
int pecas = 3;

string json = $$"""
    {
      "cliente": "{{cliente}}",
      "pecas": {{pecas}}
    }
    """;

Console.WriteLine(json);
```

```bash
dotnet run json.cs
```

```text saída
{
  "cliente": "Célia",
  "pecas": 3
}
```

Uma chave sozinha é texto. Duas são lacuna. Isso é ótimo para exemplos e testes. Em um programa de verdade, quem monta JSON é o [System.Text.Json](/conceitos/json-com-system-text-json-em-csharp).

## StringBuilder

```csharp lista.cs
using System.Text;

var rascunho = new StringBuilder();

rascunho.AppendLine("PEÇAS DE HOJE");

for (int i = 1; i <= 3; i++)
{
    rascunho.Append("- peça ").Append(i).AppendLine();
}

rascunho.Replace("peça 2", "peça 2 (urgente)");

string pronto = rascunho.ToString();
Console.Write(pronto);
```

```bash
dotnet run lista.cs
```

```text saída
PEÇAS DE HOJE
- peça 1
- peça 2 (urgente)
- peça 3
```

| Ferramenta | O que faz |
| --- | --- |
| `Append(x)` | Põe no fim |
| `AppendLine(x)` | Põe no fim e pula linha |
| `Insert(0, x)` | Põe em uma posição |
| `Replace(a, b)` | Troca **no próprio** rascunho |
| `Clear()` | Recomeça |
| `ToString()` | Passa a limpo |

Diferente da `string`, o rascunho **muda**. Não é preciso escrever `rascunho = rascunho.Replace(...)`.

## Quanto isso faz diferença?

Vamos emendar 50 mil letras dos dois jeitos e medir o tempo:

```csharp medir.cs
using System.Diagnostics;
using System.Text;

const int Vezes = 50_000;

var relogio = Stopwatch.StartNew();
string texto = "";
for (int i = 0; i < Vezes; i++) texto += "x";
double comMais = relogio.Elapsed.TotalMilliseconds;

relogio.Restart();
var rascunho = new StringBuilder();
for (int i = 0; i < Vezes; i++) rascunho.Append('x');
string outro = rascunho.ToString();
double comRascunho = relogio.Elapsed.TotalMilliseconds;

Console.WriteLine(texto == outro);
Console.WriteLine($"com +:          {comMais,8:N1} ms");
Console.WriteLine($"StringBuilder:  {comRascunho,8:N1} ms");
```

```bash
dotnet run medir.cs
```

```text saída
True
com +:             145,1 ms
StringBuilder:       0,3 ms
```

Os números da sua máquina serão outros, mas a distância continua enorme. No primeiro laço, cada `+=` copia **tudo** o que já havia. Na última volta, são 49.999 letras copiadas para acrescentar uma.

```ramos
Como eu monto este texto?
Três ou quatro pedaços -> $"..." com chaves
Uma lista com separador -> string.Join
Um laço com muitos pedaços -> StringBuilder
Um texto fixo de várias linhas -> Três aspas
```

> [!nao] O compilador já ajuda
>
> Em uma linha só, como `a + b + c + d`, o compilador junta tudo de uma vez, sem cópias no meio. O problema é só o `+=` **repetido** em um laço.

> [!atencao] StringBuilder para tudo
>
> Trocar `$"Olá, {nome}"` por três `Append` deixa o código mais comprido e não ganha nada. Use quando houver repetição de verdade.
