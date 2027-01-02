> [!definicao]
>
> Você **não precisa saber** a senha do cliente. Precisa só conferir se a digitada é a mesma. Por isso se guarda um **resumo** (*hash*): uma conta que só vai em um sentido. Da senha se chega ao resumo; do resumo, não se volta à senha.

> [!analogia] A receita do bolo
>
> Com a receita, qualquer um faz o bolo. Com o **bolo pronto**, ninguém descobre a receita exata. Para conferir se você sabe a receita, peço que faça **outro** bolo e comparo os dois. O **tempero** sorteado garante que dois clientes com a mesma receita tenham bolos diferentes, e assim ninguém descobre dois de uma vez.

```animacao
receita-do-bolo-cs
```

## Com a classe pronta

```csharp senhas.cs
#:package Microsoft.Extensions.Identity.Core@10.*
#:property PublishAot=false
using Microsoft.AspNetCore.Identity;

var cofre = new PasswordHasher<string>();

var a = cofre.HashPassword("ana", "lavar roupa 7 vezes");
var b = cofre.HashPassword("davi", "lavar roupa 7 vezes");

Console.WriteLine($"Ana:  {a[..40]}…");
Console.WriteLine($"Davi: {b[..40]}…");
Console.WriteLine($"mesma senha, resumos iguais? {a == b}");
Console.WriteLine($"certa:  {cofre.VerifyHashedPassword("ana", a, "lavar roupa 7 vezes")}");
Console.WriteLine($"errada: {cofre.VerifyHashedPassword("ana", a, "lavar roupa 8 vezes")}");
```

O resultado:

```text saída
Ana:  AQAAAAIAAYagAAAAEGaSFZ1a1xQstJ3PS4tiXefT…
Davi: AQAAAAIAAYagAAAAEEXyjeIUkZ/gn8PHyvFpVAeR…
mesma senha, resumos iguais? False
certa:  Success
errada: Failed
```

A Ana e o Davi escolheram a mesma senha, e os resumos são diferentes, por causa do tempero (*salt*). O começo igual não é segredo: ele diz **qual conta foi usada** e quantas voltas ela deu. Tempero, voltas e resumo ficam todos em um texto só, e você guarda em uma coluna.

Um terceiro resultado possível é `SuccessRehashNeeded`: a senha está certa, e foi guardada com uma regra antiga. Aproveite que ela acabou de ser digitada e guarde de novo com a regra nova.

## Por que não SHA-256

```csharp velocidade.cs
using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;

var senha = Encoding.UTF8.GetBytes("lavar roupa 7 vezes");
var tempero = RandomNumberGenerator.GetBytes(16);

var t = Stopwatch.StartNew();
var voltas = 0;
while (t.ElapsedMilliseconds < 500) { SHA256.HashData(senha); voltas++; }
Console.WriteLine($"SHA-256: cerca de {voltas * 2 / 100_000 * 100_000:N0} por segundo");

t.Restart();
voltas = 0;
while (t.ElapsedMilliseconds < 500) { Rfc2898DeriveBytes.Pbkdf2(senha, tempero, 600_000, HashAlgorithmName.SHA256, 32); voltas++; }
Console.WriteLine($"PBKDF2 com 600 mil voltas: cerca de {voltas * 2} por segundo");
```

O resultado:

```text saída
SHA-256: cerca de 2.600.000 por segundo
PBKDF2 com 600 mil voltas: cerca de 16 por segundo
```

Isso em **um** núcleo comum. Placas de vídeo fazem bilhões de SHA-256 por segundo. Para quem roubou a tabela e tenta adivinhar, a conta lenta é a diferença entre minutos e séculos. Para quem entra com a senha certa, é uma fração de segundo que ninguém nota.

## As opções

| Conta | Situação |
| --- | --- |
| Argon2id | A primeira recomendação da OWASP. Em C#, com pacote, como `Konscious.Security.Cryptography.Argon2` |
| bcrypt | Antigo e confiável. Corta senhas acima de 72 bytes |
| PBKDF2 | Já vem no .NET, e o Identity usa. A OWASP pede 600 mil voltas com SHA-256 |
| SHA-256, MD5, sem tempero | **Não** para senhas |

O Identity usa PBKDF2 com SHA-512 e 100 mil voltas. Para aumentar:

```csharp trecho
builder.Services.Configure<PasswordHasherOptions>(o => o.IterationCount = 210_000);
```

Os 210 mil são a recomendação atual da OWASP para SHA-512. As senhas antigas continuam valendo e são atualizadas quando cada pessoa entra, com o `SuccessRehashNeeded`.

## Em volta da senha

- **Limite de tentativas** por conta: o [Identity](/conceitos/aspnet-identity) já traz.
- **Recusar senhas vazadas**, consultando uma lista conhecida.
- **Mesmo tempo de resposta** para conta que existe e que não existe. Faça a conta do resumo nos dois casos.
- **Nunca** no log. Cuidado com quem registra o corpo inteiro dos pedidos.

> [!nao] Cifrar não é resumir
>
> Uma senha **cifrada** tem uma chave que a abre. Quem levar o banco e a chave leva todas. Resumo não tem chave. Se o seu sistema consegue mandar "a sua senha é…" por e-mail, ele está guardando errado.

> [!atencao] A melhor senha é não ter
>
> [Passkeys](/conceitos/passkeys-no-aspnet) e [login por um provedor](/conceitos/login-com-google-e-openid-connect-no-aspnet) tiram esse peso de você. O que não se guarda não vaza.
