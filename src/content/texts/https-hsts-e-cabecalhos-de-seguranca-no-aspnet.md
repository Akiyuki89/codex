> [!definicao]
>
> **HTTPS** fecha o caminho entre o navegador e o servidor: ninguém no meio lê nem muda. Os **cabeçalhos de segurança** são avisos que o servidor dá ao **navegador**: "só me visite por aqui", "não deixe ninguém me pôr dentro de um quadro", "só rode scripts meus".

> [!analogia] O carro-forte e as instruções ao guarda
>
> O dinheiro vai em **carro-forte**, e não em sacola transparente: é o HTTPS. Junto vai um papel para o guarda do destino: "não abra para quem não tiver este uniforme; não deixe ninguém filmar; da próxima vez, **só aceite carro-forte**". O guarda é o navegador, e ele segue as instruções à risca.

```animacao
carro-forte-cs
```

## Pôr em todas as respostas

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(k => k.AddServerHeader = false);   // não anuncia o servidor
var app = builder.Build();

app.Use(async (http, proximo) =>
{
    var c = http.Response.Headers;
    c.ContentSecurityPolicy = "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
    c.XContentTypeOptions = "nosniff";
    c["Referrer-Policy"] = "strict-origin-when-cross-origin";
    c["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    await proximo(http);
});

app.MapGet("/", () => "ok");
app.Run();
```

```bash
curl -s -I localhost:5000/ -X GET | tr -d '\r' | grep -viE '^(date|content-type|transfer|$)'
```

```text saída
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## O que cada um diz

| Cabeçalho | Diz ao navegador |
| --- | --- |
| `Strict-Transport-Security` | Por um ano, nem tente sem HTTPS |
| `Content-Security-Policy` | Scripts, imagens e estilos só destes lugares |
| `frame-ancestors 'none'`, dentro da CSP | Ninguém me põe dentro de um quadro. Substitui o antigo `X-Frame-Options` |
| `X-Content-Type-Options: nosniff` | Não adivinhe o tipo do arquivo |
| `Referrer-Policy` | Não conte a outros sites o endereço completo de onde a pessoa veio |
| `Permissions-Policy` | Câmera, microfone e localização, não |

## HTTPS e HSTS

```csharp trecho
if (!app.Environment.IsDevelopment()) app.UseHsts();
app.UseHttpsRedirection();
```

O redirecionamento manda quem chegou por `http://` para `https://`. O primeiro contato ainda foi aberto. O **HSTS** resolve da segunda vez em diante: o navegador troca sozinho, antes de sair.

Comece com um prazo curto (`MaxAge` de um dia) e aumente. Enquanto durar, o navegador **se recusa** a abrir o site sem HTTPS. Se o certificado vencer, não há botão de "continuar assim mesmo".

No seu computador, o .NET cria um certificado de teste:

```bash terminal
dotnet dev-certs https --trust
```

Em produção, costuma ser o [Nginx](/conceitos/aspnet-em-um-servidor-linux-com-nginx), o balanceador ou a plataforma que cuida do certificado, com renovação automática.

## Ligar a CSP sem quebrar o site

Uma CSP forte bloqueia scripts escritos no meio da página, e muitos sites têm vários. O caminho:

**Ligar aos poucos**

```fluxo
Content-Security-Policy-Report-Only | Só avisa o que seria bloqueado
Ler os avisos por alguns dias | No console e no endereço de relatório
Mover scripts para arquivos | Ou marcar cada um com um nonce, um número sorteado por página
Trocar pelo cabeçalho de verdade | Agora bloqueia
```

Evite `'unsafe-inline'` em `script-src`. Ele desliga justo a proteção contra [XSS](/conceitos/xss-e-csrf-no-aspnet).

## Uma API só de JSON precisa disso?

Precisa de HTTPS, HSTS e `nosniff`. A CSP pode ser curta: `default-src 'none'; frame-ancestors 'none'`. Ela só importa se alguém abrir o endereço da API no navegador.

> [!nao] Atrás do proxy
>
> Se o Nginx recebe HTTPS e fala HTTP com a sua API, o `UseHttpsRedirection` pode entrar em **laço infinito**, porque para ela todo pedido chega sem HTTPS. O conserto é `UseForwardedHeaders`, para ela acreditar no que o proxy informa.

> [!atencao] Confira de fora
>
> Depois de publicar, passe o endereço em um verificador de cabeçalhos, como o Mozilla Observatory. Ele dá uma nota e diz o que falta.
