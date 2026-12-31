> [!definicao]
>
> **Cache Rules** são regras em que você escolhe **quais pedidos** podem ir para o cache e **com que ajustes**: tempo na borda, tempo no navegador e chave. Elas passam por cima do comportamento padrão.

> [!analogia] O bilhete para o porteiro
>
> "**Encomenda pequena**, pode guardar na portaria. **Comida**, não guarde: interfone. **Flores**, guarde só até a noite." O porteiro segue os bilhetes em ordem. Se dois falam da mesma coisa, ele obedece ao **último**.

```animacao
bilhete-do-porteiro-cloudflare
```

## As duas metades

Toda regra responde a duas perguntas.

**Quando?** Um filtro sobre o pedido: nome do site, caminho, extensão, cookie, país do visitante e outros. A linguagem é a das [expressões](/conceitos/expressoes-de-regras-da-cloudflare).

**O quê?** Primeiro, a escolha principal:

| Escolha | Efeito |
| --- | --- |
| **Bypass cache** | Não guarda e não procura cópia |
| **Eligible for cache** | Trata como candidato, mesmo sendo HTML ou JSON |

Com **Eligible for cache**, aparecem os ajustes finos:

| Ajuste | Para que serve |
| --- | --- |
| Edge TTL | Tempo na borda: seguir a origem ou ignorá-la |
| Browser TTL | Tempo no navegador |
| Cache key | O que diferencia uma cópia da outra |
| Serve stale content while revalidating | Permitir ou proibir a entrega de cópia vencida |
| Status code TTL | Um tempo para cada código de resposta |

## No painel

O caminho, segundo a documentação de dezembro de 2026, é **Caching > Cache Rules > Create rule**. Dê um nome claro, monte o filtro, escolha os ajustes, a posição na lista e clique em **Deploy**. Há modelos prontos para os casos comuns. **Save as Draft** guarda sem ligar.

Quantas regras cabem, por domínio: **10** no Free, **25** no Pro, **50** no Business e **300** no Enterprise.

## Um trio que atende quase todo site

| Ordem | Filtro | Ajuste |
| --- | --- | --- |
| 1 | `starts_with(http.request.uri.path, "/blog/")` | Eligible, Edge TTL de 2 horas |
| 2 | `http.request.uri.path.extension in {"jpg" "png" "webp"}` | Eligible, Edge TTL de 30 dias |
| 3 | `starts_with(http.request.uri.path, "/admin")` | Bypass cache |

O `/admin` fica **por último** de propósito. As regras se somam e, quando discordam, vale a última. Assim nenhuma regra de cima consegue guardar o painel sem querer.

## Pela API

O mesmo trio em um arquivo, que dá para deixar no Git. O formato e o endereço vêm da documentação; o comando precisa de uma conta e não foi executado aqui:

```json regras-de-cache.json
{
  "rules": [
    {
      "description": "Blog por 2 horas",
      "expression": "starts_with(http.request.uri.path, \"/blog/\")",
      "action": "set_cache_settings",
      "action_parameters": { "cache": true, "edge_ttl": { "mode": "override_origin", "default": 7200 } }
    },
    {
      "description": "Imagens por 30 dias",
      "expression": "http.request.uri.path.extension in {\"jpg\" \"png\" \"webp\"}",
      "action": "set_cache_settings",
      "action_parameters": { "cache": true, "edge_ttl": { "mode": "override_origin", "default": 2592000 } }
    },
    {
      "description": "Painel nunca",
      "expression": "starts_with(http.request.uri.path, \"/admin\")",
      "action": "set_cache_settings",
      "action_parameters": { "cache": false }
    }
  ]
}
```

```bash
curl -X PUT \
  "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/rulesets/phases/http_request_cache_settings/entrypoint" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json @regras-de-cache.json
```

O `PUT` **troca a lista inteira**. Regra que não estiver no arquivo é apagada. Antes de usar, conferir se o arquivo é um JSON certo evita susto:

```text conferindo o arquivo
1 Blog por 2 horas     2 horas
2 Imagens por 30 dias  720 horas
3 Painel nunca         pular o cache
```

## Seguir ou ignorar a origem

O **Edge TTL** tem três modos, e a diferença é importante:

- **Usar o cabeçalho; sem ele, não guardar.** O mais cauteloso.
- **Usar o cabeçalho; sem ele, usar o tempo padrão.** O equilíbrio.
- **Ignorar o cabeçalho e usar este tempo.** Guarda até o que a origem marcou como `private`, e apaga o `Set-Cookie` da resposta guardada.

O terceiro só serve para o que você tem certeza de que é igual para todos.

## Regras sobre a resposta

As Cache Rules olham o **pedido**, antes de ir à origem. Existem também as **Cache Response Rules**, que olham a **resposta**, antes de guardar. Com elas dá para corrigir o `Cache-Control` que a origem manda, tirar um `Set-Cookie` teimoso ou pôr etiquetas de limpeza. As quantidades por plano são as mesmas: 10, 25, 50 e 300.

**Quem age em cada momento**

```fluxo
O pedido chega
Cache Rules decidem se ele é candidato
Se não há cópia, a origem responde
Cache Response Rules ajustam a resposta
A borda guarda e entrega
```

> [!nao] Guardar o site inteiro em uma regra
>
> O filtro "todos os pedidos" com **Eligible for cache** e tempo fixo guarda também carrinho, conta e painel. Um cliente vê a página do outro. Comece por um caminho, como `/blog/`, e aumente aos poucos.

> [!atencao] A regra pegou mesmo?
>
> No **Trace**, do painel, você digita um endereço e ele lista as regras que combinam, sem afetar os visitantes. Depois confirme com duas visitas e o [cf-cache-status](/conceitos/cf-cache-status).
