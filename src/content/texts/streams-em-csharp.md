> [!definicao]
>
> Um **stream** (corrente) é um canal por onde passam **bytes**, um pouco de cada vez. De um lado há um arquivo, a rede ou a memória. Do outro, o seu código, que pede "me dê o próximo pedaço".

> [!analogia] Beber de canudo
>
> Para tomar um suco, ninguém vira a **jarra** inteira na boca. Usa-se um **canudo**: um gole, depois outro. Cabe na boca, e não importa se a jarra tem um litro ou vinte. E o canudo é igual para suco, água ou leite. Um [ReadAllText](/conceitos/ler-e-gravar-arquivos-em-csharp) vira a jarra. Um stream é o canudo.

```animacao
suco-de-canudo-cs
```

## Por que não ler tudo

Um arquivo de 4 GB lido de uma vez pede 4 GB de memória. Com dez pessoas enviando arquivos ao mesmo tempo, o servidor cai. Aos goles, o gasto é o **tamanho do gole**, e não o da jarra:

```csharp canudo.cs
using (StreamWriter w = new("vendas.txt"))
{
    for (int i = 1; i <= 50_000; i++) w.WriteLine($"{i};camisa;9,50");
}

Console.WriteLine($"arquivo: {new FileInfo("vendas.txt").Length:N0} bytes");

using FileStream jarra = File.OpenRead("vendas.txt");
byte[] gole = new byte[4096];
long total = 0;
int goles = 0;
int lidos;

while ((lidos = jarra.Read(gole)) > 0)
{
    total += lidos;
    goles++;
}

Console.WriteLine($"{total:N0} bytes em {goles} goles, com um copo de {gole.Length}");
```

```bash
dotnet run canudo.cs
```

```text saída
arquivo: 888.894 bytes
888.894 bytes em 218 goles, com um copo de 4096
```

`Read` enche o copo e diz quantos bytes vieram. Quando responde **0**, acabou. O último gole costuma vir pela metade, e por isso se usa `lidos`, e não o tamanho do copo.

Todo stream precisa ser fechado. O [using](/conceitos/idisposable-e-a-instrucao-using-em-csharp) cuida disso.

## Texto: um leitor por cima

Bytes são números. Para ler **linhas**, encaixa-se um `StreamReader` no stream:

```csharp linhas.cs
File.WriteAllLines("nomes.txt", ["Célia", "Beto", "Ângela"]);

using StreamReader leitor = new("nomes.txt");

while (leitor.ReadLine() is { } linha)
{
    Console.WriteLine($"{linha}: {linha.Length} letras");
}

Console.WriteLine($"{new FileInfo("nomes.txt").Length} bytes no disco");
```

```bash
dotnet run linhas.cs
```

```text saída
Célia: 5 letras
Beto: 4 letras
Ângela: 6 letras
20 bytes no disco
```

São 15 letras e 20 bytes: três quebras de linha, e um byte a mais para cada letra com acento. Quem converte é o leitor.

## O mesmo canudo para tudo

`FileStream`, `MemoryStream` e a resposta de um site são filhos da mesma classe, `Stream`. Um método que pede `Stream` serve a todos:

```csharp tudo.cs
using System.Text;

using MemoryStream memoria = new(Encoding.UTF8.GetBytes("lavar\nsecar\npassar\n"));
Console.WriteLine(ContarLinhas(memoria));

File.WriteAllText("tarefas.txt", "abrir\nfechar\n");
using FileStream arquivo = File.OpenRead("tarefas.txt");
Console.WriteLine(ContarLinhas(arquivo));

static int ContarLinhas(Stream fonte)
{
    using StreamReader leitor = new(fonte, leaveOpen: true);
    int n = 0;
    while (leitor.ReadLine() is not null) n++;
    return n;
}
```

```bash
dotnet run tudo.cs
```

```text saída
3
2
```

Isso ajuda nos testes: em vez de um arquivo no disco, entregue um `MemoryStream`. O `leaveOpen: true` diz ao leitor para não fechar o canal, que é de quem chamou.

## Ligar uma ponta na outra

`CopyTo` passa tudo de um para outro, aos goles, sem você escrever o laço:

```csharp copiar.cs
using System.IO.Compression;

File.WriteAllText("recibos.txt", string.Concat(Enumerable.Repeat("camisa;branco;9,50\n", 1000)));

using (FileStream origem = File.OpenRead("recibos.txt"))
using (FileStream destino = File.Create("recibos.txt.gz"))
using (GZipStream compactador = new(destino, CompressionLevel.Optimal))
{
    origem.CopyTo(compactador);
}

Console.WriteLine($"{new FileInfo("recibos.txt").Length} -> {new FileInfo("recibos.txt.gz").Length} bytes");
```

```bash
dotnet run copiar.cs
```

```text saída
19000 -> 178 bytes
```

O `GZipStream` recebe um stream e **é** um stream. Os canudos se encaixam: o que entra por um sai compactado no outro. Outros encaixes estão em [compactar e criptografar](/conceitos/compactar-e-criptografar-dados-em-csharp).

## A posição

Um stream lembra onde parou. Escrever e ler em seguida, sem voltar, dá a impressão de que está vazio:

```csharp posicao.cs
using MemoryStream m = new();
m.Write([1, 2, 3]);

Console.WriteLine($"posição {m.Position} de {m.Length}");
Console.WriteLine(m.ReadByte());

m.Position = 0;
Console.WriteLine(m.ReadByte());
```

```bash
dotnet run posicao.cs
```

```text saída
posição 3 de 3
-1
1
```

O `-1` quer dizer "não há mais nada à frente". Com `Position = 0`, volta-se ao começo. Nem todo stream permite isso: o que vem da rede só anda para a frente. Pergunte com `CanSeek`.

| Peça | Para quê |
| --- | --- |
| `FileStream` | Arquivo no disco |
| `MemoryStream` | Um pedaço de memória, bom para testes |
| `StreamReader`, `StreamWriter` | Texto por cima de um stream |
| `BinaryReader`, `BinaryWriter` | Números em formato binário |
| `GZipStream`, `BrotliStream` | Compactar no caminho |

```ramos
ReadAllText ou stream?
Arquivo pequeno, de configuração -> File.ReadAllText
Arquivo grande, lido linha a linha -> File.ReadLines
Envio ou recebimento pela rede -> Stream
Não sei o tamanho que vem -> Stream, com um limite
```

> [!nao] Em servidores, com Async
>
> `ReadAsync` e `CopyToAsync` fazem o mesmo sem prender uma thread enquanto o disco ou a rede respondem. O porquê está em [assíncrono](/conceitos/por-que-assincrono-em-csharp).

> [!atencao] O arquivo que saiu cortado
>
> `StreamWriter` junta o texto em um copo e só despeja quando enche. Sem o `using`, o último copo fica na mesa, e o arquivo termina no meio de uma linha. Não dá erro nenhum. É o sintoma mais comum de um `Dispose` esquecido.
