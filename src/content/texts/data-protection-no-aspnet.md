> [!definicao]
>
> **Data Protection** é o serviço do ASP.NET que **cifra e lacra** dados pequenos que vão para fora e precisam voltar intactos. O [cookie de login](/conceitos/cookies-no-aspnet) usa. Você também pode usar, em links de confirmação, por exemplo. Ele cria e troca as chaves sozinho.

> [!analogia] O envelope lacrado da professora
>
> A professora manda um bilhete aos pais **pela própria criança**. Fecha o envelope e carimba com um **sinete** que só a escola tem. A criança carrega, e não consegue ler nem trocar. Na volta, a escola confere o lacre. Se perder o sinete, **nenhum** envelope antigo pode mais ser conferido.

```animacao
envelope-lacrado-cs
```

## Lacrar e abrir

```csharp lacre.cs
#:package Microsoft.AspNetCore.DataProtection.Extensions@10.*
#:property PublishAot=false
using System.Security.Cryptography;
using Microsoft.AspNetCore.DataProtection;

var pasta = Directory.CreateTempSubdirectory();
var fabrica = DataProtectionProvider.Create(pasta, o => o.SetApplicationName("lavanderia"));

var links = fabrica.CreateProtector("retirada").ToTimeLimitedDataProtector();

var curto = links.Protect("pedido=7", TimeSpan.FromSeconds(1));
Console.WriteLine($"lacrado: {curto[..12]}… ({curto.Length} letras)");
Console.WriteLine($"aberto:  {links.Unprotect(curto)}");

Tentar("mexido", () => links.Unprotect(curto[..40] + "A" + curto[41..]));
Tentar("outro propósito", () => fabrica.CreateProtector("desconto").Unprotect(curto));
Thread.Sleep(1500);
Tentar("vencido", () => links.Unprotect(curto));

static void Tentar(string nome, Action abrir)
{
    try { abrir(); Console.WriteLine($"{nome}: abriu"); }
    catch (CryptographicException) { Console.WriteLine($"{nome}: recusado"); }
}
```

O resultado:

```text saída
lacrado: CfDJ8Nu3PqI0… (155 letras)
aberto:  pedido=7
mexido: recusado
outro propósito: recusado
vencido: recusado
```

Um link assim vai por e-mail: `https://…/retirada?t=CfDJ8…`. O servidor **não precisa guardar nada** para conferir depois.

O **propósito** (`"retirada"`, `"desconto"`) separa os usos. Um texto lacrado para um não abre no outro, mesmo com a mesma chave.

## O problema do contêiner

As chaves ficam, por padrão, em uma pasta do usuário. Em um contêiner, essa pasta **some** a cada publicação. Os sintomas:

- depois de cada deploy, **todo mundo é deslogado**;
- com duas cópias, a pessoa cai de vez em quando;
- formulários falham com *The antiforgery token could not be decrypted*;
- na partida, o log avisa *No XML encryptor configured. Key {…} may be persisted to storage in unencrypted form*.

A solução é guardar as chaves em um lugar que dura e é comum a todas as cópias:

```csharp trecho
builder.Services.AddDataProtection()
    .SetApplicationName("lavanderia")                       // igual em todas as cópias
    .PersistKeysToDbContext<LavanderiaDb>()                 // ou Redis, pasta compartilhada, Azure
    .ProtectKeysWithCertificate(certificado);               // as chaves, cifradas
```

| Lugar | Pacote |
| --- | --- |
| Banco, com EF Core | `Microsoft.AspNetCore.DataProtection.EntityFrameworkCore` |
| Redis | `Microsoft.AspNetCore.DataProtection.StackExchangeRedis`. Com persistência em disco ligada |
| Pasta em um volume | Já vem: `PersistKeysToFileSystem` |
| Azure | `Azure.Extensions.AspNetCore.DataProtection.Blobs` e `.Keys` |

O `SetApplicationName` evita outra surpresa: sem ele, mudar a aplicação de pasta muda o lacre.

## Não use para guardar

As chaves são trocadas a cada 90 dias. As antigas ficam para abrir o que já foi lacrado. Se alguém as apagar, o dado **acabou**. Por isso ele é para o que sai e volta em dias, e não para cifrar o CPF no banco por dez anos. Para isso, use um cofre de chaves, com cópia e controle próprios.

> [!nao] As chaves são o tesouro
>
> Quem tiver o arquivo das chaves **fabrica** um cookie de qualquer usuário, inclusive o do administrador. Trate-o como senha: fora do Git, fora da imagem, com acesso restrito.

> [!atencao] Duas aplicações, um login
>
> Dois sites da mesma empresa, no mesmo domínio, podem dividir o cookie: mesmas chaves, mesmo `SetApplicationName` e mesmo nome de cookie.
