> [!definicao]
>
> O navegador tem uma regra: a página de um endereço **não lê** as respostas de outro. **CORS** é a forma de a sua API dizer "**deste** site, pode". Sem isso, o seu front-end em `app.lavanderia.exemplo` não consegue falar com `api.lavanderia.exemplo`.

> [!analogia] A lista na portaria do condomínio
>
> O porteiro não deixa entregador subir, **a menos** que o morador tenha deixado o nome na lista. Quem faz valer a regra é o **porteiro** (o navegador). O morador (a API) só escreve os nomes. E repare: quem entra pela garagem, sem passar pela portaria, **não encontra porteiro nenhum**. É o caso do `curl`.

```animacao
lista-da-portaria-cs
```

## A lista de quem pode

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("https://app.lavanderia.exemplo", "http://localhost:5173")
    .WithMethods("GET", "POST", "PUT", "DELETE")
    .WithHeaders("Content-Type", "Authorization")
    .WithExposedHeaders("Location")
    .AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromHours(1))));

var app = builder.Build();
app.UseCors();
app.MapGet("/precos", () => "tabela de preços");
app.MapPut("/precos", () => "mudou");
app.Run();
```

```bash
de() { echo "--- página em $1"; curl -s -i "${@:2}" -H "Origin: $1" | tr -d '\r' | grep -iE '^(HTTP|access-control|tabela)'; }

de https://app.lavanderia.exemplo localhost:5000/precos
de https://outro-site.exemplo     localhost:5000/precos
de https://app.lavanderia.exemplo localhost:5000/precos -X OPTIONS -H "Access-Control-Request-Method: PUT"
```

```text saída
--- página em https://app.lavanderia.exemplo
HTTP/1.1 200 OK
Access-Control-Allow-Credentials: true
Access-Control-Allow-Origin: https://app.lavanderia.exemplo
Access-Control-Expose-Headers: Location
tabela de preços
--- página em https://outro-site.exemplo
HTTP/1.1 200 OK
tabela de preços
--- página em https://app.lavanderia.exemplo
HTTP/1.1 204 No Content
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: Content-Type,Authorization
Access-Control-Allow-Methods: GET,POST,PUT,DELETE
Access-Control-Allow-Origin: https://app.lavanderia.exemplo
Access-Control-Max-Age: 3600
```

Olhe bem o segundo. A API **respondeu**, com 200 e a tabela inteira. Só não mandou os cabeçalhos de permissão. Quem joga a resposta fora é o **navegador** do visitante.

## A pergunta antes do pedido

Antes de um `PUT`, ou de um `POST` com JSON, o navegador manda um `OPTIONS` perguntando se pode. É o *preflight*, o terceiro caso acima. O `SetPreflightMaxAge` faz o navegador lembrar da resposta por uma hora, e corta metade das chamadas.

## O que escrever

| Opção | Use quando |
| --- | --- |
| `WithOrigins(…)` | Sempre. Endereço completo, **sem** barra no fim |
| `AllowAnyOrigin()` | API pública, sem login, feita para qualquer site |
| `AllowCredentials()` | O front-end usa cookie |
| `WithExposedHeaders(…)` | O JavaScript precisa ler um cabeçalho seu |

`AllowAnyOrigin` com `AllowCredentials` é proibido, e o ASP.NET estoura na partida. O "jeitinho" que circula na internet, `SetIsOriginAllowed(_ => true)`, passa pela trava e libera **todos os sites do mundo** para agir com o cookie dos seus usuários.

A lista muda por ambiente. Ponha-a na configuração, e deixe o `localhost` só no desenvolvimento.

## Quando o erro aparece

*No 'Access-Control-Allow-Origin' header is present* nem sempre é CORS:

1. Abra a aba **Rede**. O status é 500 ou 404? O problema é **esse**. A resposta de erro saiu sem os cabeçalhos, e o navegador reclamou do sintoma.
2. A origem está escrita igual? `http` ou `https`, a porta e a barra no fim contam.
3. `UseCors` está antes de `UseAuthentication`? O `OPTIONS` chega sem token. Se a autenticação vier antes, ele leva 401.
4. Há um Nginx na frente pondo os **mesmos** cabeçalhos? Repetidos, também falham.

> [!nao] CORS não protege a API
>
> Ele não barra robôs, aplicativos nem o `curl`. Liberar ou não uma origem decide só o que **páginas em navegadores** conseguem ler. Quem protege os dados é o login e a [autorização](/conceitos/autorizacao-por-recurso-no-dotnet).

> [!atencao] O melhor CORS é nenhum
>
> Se o site e a API saem do **mesmo** endereço, com a API em `/api`, não há outra origem, não há preflight e o cookie funciona sem esforço. No desenvolvimento, o proxy do Vite faz o mesmo papel.
