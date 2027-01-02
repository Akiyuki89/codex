> [!definicao]
>
> Um **cliente gerado** é o código que faz os pedidos HTTP, escrito por uma ferramenta a partir do documento [OpenAPI](/conceitos/openapi-no-aspnet). Em vez de montar endereços à mão, você chama métodos com nome e tipos.

> [!analogia] A chave copiada do molde
>
> Fazer uma chave **no olho**, lixando até entrar, dá trabalho e às vezes emperra. O chaveiro põe a original na máquina e sai uma cópia exata. Trocou a fechadura? Ninguém remenda a chave velha: **copia-se de novo**. O documento OpenAPI é a chave original.

```animacao
chave-copiada-do-molde-cs
```

## Antes: tudo à mão

```csharp trecho
var texto = await http.GetStringAsync($"/pedidos/{id}");
var pedido = JsonSerializer.Deserialize<Pedido>(texto);   // o tipo foi redigitado aqui
```

O endereço é um texto solto, e o tipo `Pedido` foi copiado de outro projeto. Se a API renomear `pecas` para `quantidade`, este código **compila** e passa a mostrar zero.

## Gerar com o NSwag

O NSwag é uma ferramenta que se instala no projeto. Primeiro, o documento da API, salvo em um arquivo:

```json lavanderia.json
{
  "openapi": "3.0.4",
  "info": { "title": "Lavanderia", "version": "1.0" },
  "paths": {
    "/pedidos/{id}": {
      "get": {
        "operationId": "VerPedido",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer", "format": "int32" } }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/Pedido" } } }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Pedido": {
        "type": "object",
        "properties": { "id": { "type": "integer", "format": "int32" }, "cliente": { "type": "string" } }
      }
    }
  }
}
```

```bash
dotnet new tool-manifest
dotnet tool install NSwag.ConsoleCore
dotnet nswag openapi2csclient /input:lavanderia.json /output:LavanderiaClient.cs \
  /namespace:Clientes /classname:LavanderiaClient /jsonLibrary:SystemTextJson
```

```text trechos do que foi gerado
public partial class LavanderiaClient 
public virtual System.Threading.Tasks.Task<Pedido> VerPedidoAsync(int id)
public virtual async System.Threading.Tasks.Task<Pedido> VerPedidoAsync(int id, System.Threading.CancellationToken cancellationToken)
public partial class Pedido
public int Id { get; set; }
public string Cliente { get; set; }
public partial class ApiException : System.Exception
```

Usar fica assim:

```csharp trecho
var cliente = new LavanderiaClient("https://api.lavanderia.exemplo", http);
Pedido pedido = await cliente.VerPedidoAsync(7);
Console.WriteLine(pedido.Cliente);
```

O nome do método veio do `operationId`, que na API é o `.WithName("VerPedido")`. Agora, se o campo for renomeado e você gerar de novo, o erro aparece **ao compilar**, na linha certa.

## As ferramentas

| Ferramenta | Gera | Bom para |
| --- | --- | --- |
| NSwag | C#, TypeScript | Um cliente só, em um arquivo |
| Kiota, da Microsoft | C#, Java, Go, Python, TypeScript e outras | API pública com clientes em várias linguagens |
| openapi-typescript | Tipos de TypeScript | O front-end, com `fetch` tipado |
| [Refit](/conceitos/refit-api-como-interface-no-dotnet) | A implementação, a partir de uma interface sua | Quando não há documento, ou você quer só três endereços |

## Gerar sempre, e não uma vez

Guarde o comando em um script ou no build. O caminho ideal:

**Quando a API muda**

```fluxo
O build da API escreve o documento | openapi.json atualizado
O cliente é gerado de novo | Um comando
O compilador reclama | Exatamente do que mudou
A equipe conserta | Antes de publicar
```

> [!nao] Editar o arquivo gerado
>
> A próxima geração apaga a sua mudança, sem avisar. As classes geradas são `partial`: escreva os seus acréscimos em **outro** arquivo, com a mesma classe.

> [!atencao] O cliente gerado não sabe esperar
>
> Ele faz o pedido, e só. Tempo limite, nova tentativa e token entram pelo `HttpClient` que você passa a ele, como em [HttpClient e IHttpClientFactory](/conceitos/httpclient-e-ihttpclientfactory-no-dotnet).
