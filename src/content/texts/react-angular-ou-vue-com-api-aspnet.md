> [!definicao]
>
> Muitas equipes fazem a tela em **React, Angular ou Vue**, e o ASP.NET cuida da **API**. São dois projetos, com duas ferramentas. Três decisões evitam quase todas as dores: o **endereço**, o **contrato** e o **login**.

> [!analogia] A loja e o depósito
>
> A vitrine e o depósito podem ficar em **ruas diferentes**: cada um cresce do seu jeito, e toda entrega passa pelo portão, com crachá. Ou ficar no **mesmo prédio**: uma porta interna, sem portão. E, nos dois casos, a lista do que existe no depósito precisa ser **uma só**. Duas listas, e a vitrine anuncia o que acabou.

```animacao
loja-e-deposito-cs
```

## No mesmo endereço

O front é compilado para arquivos comuns e copiado para `wwwroot`. O ASP.NET entrega os dois:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

var api = app.MapGroup("/api");
api.MapGet("/pedidos/{id:int}", (int id) => new { id, cliente = "Ana" });
api.MapFallback(() => Results.NotFound());          // /api errado é 404, e não a página

app.MapFallbackToFile("index.html");                // o resto é rota do front
app.Run();
```

```html wwwroot/index.html
<!doctype html><title>Lavanderia</title><div id="raiz"></div><script type="module" src="/assets/app.js"></script>
```

```bash
curl -s localhost:5000/api/pedidos/7; echo
curl -s -o /dev/null -w "rota do front:  %{http_code} %{content_type}\n" localhost:5000/pedidos/7/editar
curl -s -o /dev/null -w "api errada:     %{http_code}\n" localhost:5000/api/nao-existe
```

```text saída
{"id":7,"cliente":"Ana"}
rota do front:  200 text/html
api errada:     404
```

`/pedidos/7/editar` não existe no servidor: quem conhece é o roteador do **React**. Por isso o servidor devolve o `index.html`, e o front assume. Sem o `MapFallbackToFile`, apertar F5 em uma tela de dentro daria 404.

E o `api.MapFallback` evita outra confusão: sem ele, um endereço de API errado devolveria **HTML com 200**, e o front reclamaria de "JSON inválido".

## Durante o desenvolvimento

O Vite roda na porta 5173, e a API, em outra. Em vez de abrir o [CORS](/conceitos/cors-no-aspnet), faça o Vite repassar:

```js trecho de vite.config.js
export default { server: { proxy: { '/api': 'http://localhost:5000' } } }
```

O navegador enxerga **um** endereço, igual à produção.

## Um contrato só

Não escreva os tipos à mão dos dois lados. A API já publica um [documento OpenAPI](/conceitos/openapi-no-aspnet), e uma ferramenta gera o TypeScript:

```bash terminal
npx openapi-typescript http://localhost:5000/openapi/v1.json -o src/api.d.ts
```

Renomeou um campo no C#? O front **não compila** até ser corrigido. Ponha isso no CI, e a quebra aparece antes do cliente.

## O login

| Jeito | Avaliação |
| --- | --- |
| Cookie `HttpOnly`, no mesmo endereço | O melhor: o JavaScript nem vê |
| **BFF**: um back-end só do front, que guarda o token | Para quem usa um provedor de identidade |
| Token no `localStorage` | Evite: qualquer script na página o lê |

Com cookie, lembre da proteção contra CSRF nas chamadas que mudam dados.

## Separados ou juntos?

```ramos
Como as equipes trabalham?
A mesma equipe cuida dos dois -> Juntos: uma publicação, um endereço
Equipes diferentes, ritmos diferentes -> Separados, com um proxy na frente
Precisa aparecer no Google -> Next.js, Nuxt ou Angular com renderização no servidor
```

Mesmo separados, ponha os dois atrás do **mesmo domínio**, com [YARP](/conceitos/yarp-um-gateway-em-dotnet), Nginx ou a rede de entrega. O navegador agradece.

## Qual dos três?

Os três servem. Olhe para a **sua** equipe e para as vagas da sua cidade. O **Angular** já vem completo e agrada quem gosta da organização do .NET. O **React** tem mais bibliotecas e vagas. O **Vue** costuma ser o mais leve de aprender.

> [!nao] Variável de ambiente no front
>
> `VITE_CHAVE` vai **dentro** do JavaScript, e qualquer pessoa lê. Endereço de API, sim. Segredo, jamais.

> [!atencao] Cache do index.html
>
> Os arquivos com nome embaralhado, como `app.3f2a.js`, podem ficar em cache por um ano. O `index.html`, não: se ele ficar velho, aponta para arquivos que a nova versão apagou, e a tela fica branca.
