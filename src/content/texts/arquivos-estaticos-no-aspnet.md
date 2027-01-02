> [!definicao]
>
> **Arquivo estático** é o que o servidor entrega **do jeito que está**: imagem, CSS, JavaScript, PDF. Ninguém calcula nada. No ASP.NET eles moram na pasta `wwwroot`.

> [!analogia] Os folhetos do balcão
>
> Em cima do balcão há uma pilha de folhetos com os preços. Quem passa pega um, sem falar com ninguém e sem dar o nome. O **caderno de clientes** não fica ali. A pasta `wwwroot` é o tampo do balcão: **o que você deixar em cima, qualquer um leva**.

```animacao
folhetos-do-balcao-cs
```

## Pôr no balcão

```html wwwroot/index.html
<h1>Lavanderia da Rute</h1>
<link rel="stylesheet" href="estilo.css">
```

```css wwwroot/estilo.css
h1 { color: teal; }
```

```csharp Program.cs
var app = WebApplication.Create(args);

app.UseDefaultFiles();   // "/" vira "/index.html"
app.UseStaticFiles();    // entrega o que está em wwwroot

app.MapGet("/api/preco", () => new { camisa = 9.5m });

app.Run();
```

```bash
for r in "" estilo.css appsettings.json api/preco; do
  curl -s -o /dev/null -w "/$r: %{http_code} %{content_type}\n" localhost:5000/$r
done
```

```text saída
/: 200 text/html
/estilo.css: 200 text/css
/appsettings.json: 404 
/api/preco: 200 application/json; charset=utf-8
```

O `appsettings.json` deu 404 porque está **fora** de `wwwroot`. O tipo de cada arquivo saiu da extensão.

`UseDefaultFiles` só troca o endereço. Quem entrega é o `UseStaticFiles`, e por isso ele vem depois.

## MapStaticAssets: o jeito novo

Os projetos com páginas já nascem com `app.MapStaticAssets()`. Ele faz na hora do build o que antes dava trabalho:

| | `UseStaticFiles` | `MapStaticAssets` |
| --- | --- | --- |
| Compressão | Não faz | Arquivos já comprimidos no build |
| Cache | Você configura | Nome com impressão digital do conteúdo, guardado por muito tempo |
| Arquivos criados com o programa ligado | Entrega | Não conhece |

Use `MapStaticAssets` para o que faz parte do projeto e `UseStaticFiles` para pastas que mudam.

## Junto com React, Angular ou Vue

Um site desses é uma página só, que troca de tela pelo JavaScript. Se a pessoa recarrega em `/pedidos/7`, o servidor procuraria esse arquivo e daria 404. Esta linha devolve a página inicial para todo endereço que ninguém atendeu:

```csharp trecho
app.MapFallbackToFile("index.html");
```

## O que é de um cliente só

Recibos e fotos de clientes **não** vão para `wwwroot`. Guarde fora e entregue por um endereço protegido:

```csharp trecho
app.MapGet("/recibos/{id:int}", (int id) =>
        Results.File(Path.Combine(pastaPrivada, $"{id}.pdf"), "application/pdf"))
   .RequireAuthorization();
```

O `id` é um número, e não o nome do arquivo escrito pela pessoa. Aceitar o nome direto abre a porta para alguém pedir arquivos de outras pastas. Veja [upload seguro](/conceitos/upload-seguro-no-aspnet).

> [!nao] Listar a pasta
>
> `UseDirectoryBrowser` mostra todos os arquivos de uma pasta. Fica desligado por padrão, e deve continuar assim.

> [!atencao] Site com muito movimento
>
> Entregar imagem ocupa o servidor com trabalho que não precisa dele. Com muito acesso, ponha uma CDN na frente, que guarda cópias perto do visitante.
