> [!definicao]
>
> São três coisas diferentes. **Compactar** reescreve o dado em menos espaço. **Hash** calcula uma impressão digital dele. **Criptografar** embaralha com uma **chave**, e só quem a tem consegue ler.

> [!analogia] O saco a vácuo e o cofre
>
> O edredom vai para um **saco a vácuo**: fica pequeno, e qualquer pessoa abre. O **lacre numerado** no saco não esconde nada, mas mostra se alguém mexeu. Já o anel da cliente vai para o **cofre**: quem não tem a chave não vê. Saco a vácuo não protege o anel. Cofre não diminui o edredom. E perder a chave do cofre é perder o anel.

```animacao
saco-a-vacuo-e-cofre-cs
```

## Compactar

```csharp vacuo.cs
using System.IO.Compression;

Directory.CreateDirectory("recibos");
for (int i = 1; i <= 3; i++)
    File.WriteAllText($"recibos/{i:000}.txt", string.Concat(Enumerable.Repeat("camisa branca, 9,50\n", 200)));

File.Delete("recibos.zip");
ZipFile.CreateFromDirectory("recibos", "recibos.zip");

long soltos = new DirectoryInfo("recibos").GetFiles().Sum(f => f.Length);
Console.WriteLine($"{soltos} bytes soltos, {new FileInfo("recibos.zip").Length} no zip");

using ZipArchive zip = ZipFile.OpenRead("recibos.zip");
foreach (ZipArchiveEntry e in zip.Entries.OrderBy(e => e.Name)) Console.WriteLine($"{e.Name}: {e.Length} -> {e.CompressedLength}");
```

```bash
dotnet run vacuo.cs
```

```text saída
12000 bytes soltos, 493 no zip
001.txt: 4000 -> 67
002.txt: 4000 -> 67
003.txt: 4000 -> 67
```

O resultado é tão bom porque o texto se repete. Fotos e vídeos **já vêm** compactados, e pô-los em um zip quase não muda nada.

Para um arquivo só, ou para dados na rede, use `GZipStream` ou `BrotliStream`, que se encaixam em um [stream](/conceitos/streams-em-csharp). O .NET 11 acrescentou o `ZstandardStream`, de um formato mais novo, que se usa do mesmo jeito.

## Hash: o lacre numerado

```csharp lacre.cs
using System.Security.Cryptography;
using System.Text;

Console.WriteLine(Digital("pagar 38,00 à Célia"));
Console.WriteLine(Digital("pagar 38,00 à Célia"));
Console.WriteLine(Digital("pagar 98,00 à Célia"));

static string Digital(string texto)
    => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(texto)))[..24] + "...";
```

```bash
dotnet run lacre.cs
```

```text saída
E57BDC272D4CD81A559574AF...
E57BDC272D4CD81A559574AF...
565CCDFB45DD3DD7495C9932...
```

O mesmo texto dá sempre a mesma digital. Um caractere trocado muda **tudo**. E não há conta que faça o caminho de volta. Serve para conferir se um arquivo chegou inteiro, ou se dois são iguais.

Para arquivos grandes, `SHA256.HashData(stream)` lê aos goles.

## Criptografar com AES-GCM

O **AES** é o padrão mundial. O modo **GCM** faz duas coisas: esconde o conteúdo e acusa se alguém alterar um byte.

```csharp cofre.cs
using System.Security.Cryptography;
using System.Text;

byte[] chave = RandomNumberGenerator.GetBytes(32);

byte[] pacote = Trancar("anel de ouro, gaveta 3", chave);
Console.WriteLine($"{pacote.Length} bytes, com o texto à vista? {Encoding.UTF8.GetString(pacote).Contains("anel")}");
Console.WriteLine(Abrir(pacote, chave));

pacote[^1] ^= 1;
try { Abrir(pacote, chave); }
catch (AuthenticationTagMismatchException) { Console.WriteLine("alguém mexeu no pacote"); }

static byte[] Trancar(string texto, byte[] chave)
{
    byte[] dados = Encoding.UTF8.GetBytes(texto);
    byte[] nonce = RandomNumberGenerator.GetBytes(12);
    byte[] marca = new byte[16];
    byte[] cifrado = new byte[dados.Length];

    using AesGcm aes = new(chave, marca.Length);
    aes.Encrypt(nonce, dados, cifrado, marca);

    return [.. nonce, .. marca, .. cifrado];
}

static string Abrir(byte[] pacote, byte[] chave)
{
    byte[] dados = new byte[pacote.Length - 28];

    using AesGcm aes = new(chave, 16);
    aes.Decrypt(pacote.AsSpan(0, 12), pacote.AsSpan(28), pacote.AsSpan(12, 16), dados);

    return Encoding.UTF8.GetString(dados);
}
```

```bash
dotnet run cofre.cs
```

```text saída
50 bytes, com o texto à vista? False
anel de ouro, gaveta 3
alguém mexeu no pacote
```

As peças do pacote:

| Parte | O que é | É segredo? |
| --- | --- | --- |
| Chave, 32 bytes | O que abre o cofre | **Sim** |
| *Nonce*, 12 bytes | Um número usado uma única vez | Não. Vai junto |
| Marca, 16 bytes | O lacre contra alteração | Não. Vai junto |
| Cifrado | O conteúdo embaralhado | Não |

O *nonce* **nunca** pode se repetir com a mesma chave. Sorteá-lo a cada vez, como acima, resolve para volumes comuns.

## Onde fica a chave

No exemplo ela nasce e morre com o programa. De verdade, ela precisa ser guardada, e **não no código nem no Git**. Veja [segredos em produção](/conceitos/segredos-em-producao-no-dotnet). Em um site ASP.NET, a [Data Protection](/conceitos/data-protection-no-aspnet) cuida da chave, da troca periódica e do formato, e é por ela que se deve começar.

```ramos
O que eu preciso?
Ocupar menos espaço -> Compactar
Saber se o arquivo chegou igual -> Hash, com SHA-256
Guardar algo que preciso ler depois, e esconder -> AES-GCM
Guardar senha de usuário -> Hash próprio para senhas. Não precisa ler de volta
Proteger o tráfego na rede -> HTTPS. Não invente o seu
Compactar e criptografar -> Compacte primeiro
```

> [!nao] Por que compactar antes
>
> Dado bem criptografado parece ruído, e ruído não tem repetição para aproveitar. Na ordem inversa, o arquivo sai do mesmo tamanho.

> [!atencao] SHA-256 para senha
>
> Ele é **rápido** demais: uma placa de vídeo testa bilhões por segundo até achar a senha. Para senhas há funções lentas de propósito, com sal, como PBKDF2 e Argon2. O jeito certo está em [guardar senhas](/conceitos/guardar-senhas-em-csharp). E evite MD5, SHA-1 e o modo ECB, que aparecem em exemplos antigos e já não protegem.
