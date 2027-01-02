> [!definicao]
>
> Variáveis somem quando o programa termina. Um **arquivo** fica. A classe **File** lê e grava, a **Directory** cuida das pastas, e a **Path** monta os caminhos.

> [!analogia] A gaveta da escrivaninha
>
> O que está em cima da mesa, a faxina leva à noite. O que foi para a **gaveta** está lá amanhã. Há dois jeitos de guardar: **trocar a folha** que estava na gaveta por outra, ou **escrever mais uma linha** na mesma folha. Quem confunde os dois joga fora o mês inteiro. E "gaveta de cima" só ajuda se todos souberem **de qual** escrivaninha se fala.

```animacao
gaveta-da-escrivaninha-cs
```

## Gravar, acrescentar, ler

```csharp gaveta.cs
File.WriteAllText("avisos.txt", "Fechado na segunda\n");
File.AppendAllText("avisos.txt", "Promoção de edredom\n");

Console.Write(File.ReadAllText("avisos.txt"));
Console.WriteLine(File.Exists("avisos.txt"));

string[] linhas = File.ReadAllLines("avisos.txt");
Console.WriteLine($"{linhas.Length} linhas, a segunda é \"{linhas[1]}\"");

File.WriteAllLines("nomes.txt", ["Célia", "Beto", "Ângela"]);
Console.WriteLine(File.ReadLines("nomes.txt").Count(n => n.StartsWith('B')));

File.Delete("avisos.txt");
Console.WriteLine(File.Exists("avisos.txt"));
```

```bash
dotnet run gaveta.cs
```

```text saída
Fechado na segunda
Promoção de edredom
True
2 linhas, a segunda é "Promoção de edredom"
1
False
```

| Método | O que faz | Cuidado |
| --- | --- | --- |
| `WriteAllText` | Troca a folha | Apaga o que havia, sem perguntar |
| `AppendAllText` | Acrescenta no fim | Cria o arquivo se não existir |
| `ReadAllText` | Traz tudo em um texto | Arquivo enorme, memória enorme |
| `ReadAllLines` | Traz tudo, separado por linha | Idem |
| `ReadLines` | Entrega uma linha por vez | Bom para arquivos grandes |

O texto é gravado em UTF-8, com os acentos certos. Cada um tem a versão `...Async`, usada em servidores.

## O caminho

`"avisos.txt"` é um caminho **relativo**: fica na pasta de onde o programa foi **chamado**, que nem sempre é a pasta do programa. Monte os caminhos com `Path`:

```csharp caminho.cs
string arquivo = Path.Combine("dados", "2027", "janeiro.csv");

Console.WriteLine(arquivo);
Console.WriteLine(Path.GetFileName(arquivo));
Console.WriteLine(Path.GetExtension(arquivo));
Console.WriteLine(Path.GetFileNameWithoutExtension(arquivo));
Console.WriteLine(Path.ChangeExtension(arquivo, ".json"));

Console.WriteLine(Path.Combine("dados", "/outra/coisa"));
```

```bash
dotnet run caminho.cs
```

```text saída
dados/2027/janeiro.csv
janeiro.csv
.csv
janeiro
dados/2027/janeiro.json
/outra/coisa
```

`Combine` põe a barra certa para o sistema: `/` no Linux e no macOS, `\` no Windows. Escrever a barra à mão é o motivo clássico de "na minha máquina funcionava".

Olhe a última linha. Se o segundo pedaço começa com barra, ele é um caminho **completo**, e o primeiro é descartado. Guarde essa para o fim do artigo.

## Pastas

```csharp pastas.cs
Directory.CreateDirectory(Path.Combine("recibos", "2027"));

File.WriteAllText(Path.Combine("recibos", "2027", "001.txt"), "38,00");
File.WriteAllText(Path.Combine("recibos", "2027", "002.txt"), "12,00");
File.WriteAllText(Path.Combine("recibos", "leia.md"), "pasta de recibos");

foreach (string f in Directory.EnumerateFiles("recibos", "*.txt", SearchOption.AllDirectories).Order())
{
    FileInfo info = new(f);
    Console.WriteLine($"{info.Name}: {info.Length} bytes");
}

Directory.Delete("recibos", recursive: true);
Console.WriteLine(Directory.Exists("recibos"));
```

```bash
dotnet run pastas.cs
```

```text saída
001.txt: 5 bytes
002.txt: 5 bytes
False
```

`CreateDirectory` cria o caminho inteiro e não reclama se já existir. `Delete` com `recursive: true` apaga tudo que há dentro, **sem lixeira**.

## O que pode dar errado

```csharp falhas.cs
try { File.ReadAllText("naoexiste.txt"); }
catch (FileNotFoundException) { Console.WriteLine("arquivo não achado"); }

try { File.WriteAllText(Path.Combine("pasta-que-nao-ha", "a.txt"), "x"); }
catch (DirectoryNotFoundException) { Console.WriteLine("a pasta não existe"); }
```

```bash
dotnet run falhas.cs
```

```text saída
arquivo não achado
a pasta não existe
```

Outras duas comuns são `UnauthorizedAccessException`, sem permissão, e `IOException`, quando outro programa está com o arquivo aberto.

Perguntar `File.Exists` antes ajuda a dar uma mensagem melhor, e não substitui o `try`: entre a pergunta e a leitura, alguém pode apagar o arquivo.

## Trocar a folha sem risco

Se a luz cair **durante** um `WriteAllText`, sobra um arquivo pela metade, e o antigo já se foi. O jeito seguro é escrever em outro e trocar no fim:

```csharp seguro.cs
Salvar("precos.txt", "camisa=9,50");
Salvar("precos.txt", "camisa=10,00");

Console.WriteLine(File.ReadAllText("precos.txt"));
Console.WriteLine(File.Exists("precos.txt.novo"));

static void Salvar(string caminho, string conteudo)
{
    string novo = caminho + ".novo";
    File.WriteAllText(novo, conteudo);
    File.Move(novo, caminho, overwrite: true);
}
```

```bash
dotnet run seguro.cs
```

```text saída
camisa=10,00
False
```

A troca de nome é quase instantânea. Quem abrir o arquivo verá o antigo ou o novo, e nunca um meio-termo.

```ramos
Arquivo ou banco de dados?
Configuração, exportação, relatório -> Arquivo
Um usuário por vez, poucos dados -> Arquivo
Vários ao mesmo tempo, ou buscas -> Banco de dados
Fotos e PDFs enviados por clientes -> Armazenamento próprio para arquivos
```

> [!nao] Onde guardar
>
> Para um programa de computador, use `Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)`, a pasta de dados da pessoa. Para algo passageiro, `Path.GetTempFileName()`. Em contêiner, o disco some quando ele é trocado: o que precisa ficar vai para um volume ou para fora.

> [!atencao] Nome de arquivo que vem de fora
>
> Se o nome chega pela internet e você faz `Path.Combine("recibos", nome)`, um `../../senhas.txt`, ou um caminho começado por barra, leva para **fora** da pasta. Nunca use o nome recebido. Crie um seu, como um [Guid](/conceitos/guid-e-numeros-aleatorios-em-csharp), e guarde o original só como texto. Mais em [upload seguro](/conceitos/upload-seguro-no-aspnet).
