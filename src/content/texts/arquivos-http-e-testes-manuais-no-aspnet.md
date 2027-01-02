> [!definicao]
>
> Um arquivo **`.http`** é um texto com pedidos HTTP escritos por extenso. O editor mostra um botão ao lado de cada um, envia e exibe a resposta. Ele mora **no projeto**, vai para o Git e serve para a equipe toda.

> [!analogia] O caderno de testes da receita
>
> Cada vez que muda o sabão, a Rute lava as mesmas três peças: uma camisa com batom, uma toalha com café, um lenço de seda. Ela não inventa o teste na hora. Está **anotado**, e qualquer ajudante repete igual.

```animacao
caderno-de-testes-cs
```

## O arquivo

```http Lavanderia.http
@api = http://localhost:5000
@json = application/json

### Criar um pedido
# @name novo
POST {{api}}/pedidos
Content-Type: {{json}}

{
  "cliente": "Célia",
  "pecas": 4
}

### Ver o pedido que acabou de nascer
GET {{api}}/pedidos/{{novo.response.body.$.id}}

### Pedido que não existe: esperamos 404
GET {{api}}/pedidos/999
```

- `###` separa os pedidos, e o texto depois dele é o título.
- `@api` é uma variável do arquivo.
- `# @name novo` dá nome ao pedido, e o seguinte usa a resposta dele.

O Visual Studio e o Rider leem esse formato sem instalar nada. No VS Code, a extensão REST Client faz o papel. A forma de usar a resposta anterior varia um pouco entre eles, então confira na ajuda do seu editor.

## Endereço e token por ambiente

Um arquivo ao lado, `http-client.env.json`, guarda o que muda:

```json http-client.env.json
{
  "local": { "api": "http://localhost:5000" },
  "ensaio": { "api": "https://ensaio.lavanderia.exemplo" }
}
```

Token e senha vão em `http-client.env.json.user`, que **não entra no Git**.

## As outras opções

| Ferramenta | Boa para | Cuidado |
| --- | --- | --- |
| `.http` | Ficar junto do código | Depende do editor |
| `curl` | Scripts, servidor sem tela, ajuda a colegas | Aspas mudam no Windows |
| [Scalar](/conceitos/scalar-e-swagger-ui-no-aspnet) | Descobrir a API | Não guarda os pedidos |
| Postman, Insomnia, Bruno | Coleções grandes, equipe sem código | Coleção longe do código envelhece |

Estes são os mesmos três pedidos, com `curl`, contra uma API pequena:

```bash
id=$(curl -s localhost:5000/pedidos -H "Content-Type: application/json" \
       -d '{"cliente":"Célia","pecas":4}' | grep -oE '"id":[0-9]+' | cut -d: -f2)
curl -s localhost:5000/pedidos/$id; echo
curl -s -o /dev/null -w "%{http_code}\n" localhost:5000/pedidos/999
```

```text saída
{"id":1,"cliente":"Célia","pecas":4}
404
```

## Exploração não é teste

Clicar e olhar responde "está funcionando **agora**?". Um [teste automático](/conceitos/testar-a-api-com-webapplicationfactory-no-dotnet) responde "**continua** funcionando?" a cada mudança, sem ninguém lembrar de clicar. Use o `.http` para descobrir o comportamento e, quando ele estiver certo, escreva o teste.

> [!nao] Segredo no Git
>
> O jeito mais comum de vazar um token é deixá-lo escrito em um arquivo `.http`. Se aconteceu, troque o token no serviço antes de qualquer outra coisa.

> [!atencao] Documente o caso difícil
>
> Os pedidos felizes qualquer um escreve. Guarde no arquivo os estranhos: o corpo que causou aquele defeito, a data de 29 de fevereiro, o nome com apóstrofo. Da próxima vez, o teste já está pronto.
