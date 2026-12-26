> [!definicao]
>
> *Hardening* é **fechar o que não precisa estar aberto**. No GraphQL, a porta é uma só, mas aceita infinitos pedidos.

> [!analogia] Viajar de férias
>
> Você tranca a porta, fecha as janelas, desliga o gás e não deixa a chave no tapete. **Uma** medida só não basta, e cada uma custa pouco.

## A lista

| O quê | Como | Já vem no Apollo Server 6? |
| --- | --- | --- |
| Consultas conhecidas | [Lista fechada](/conceitos/persisted-queries) | Não |
| Tamanho da consulta | [Tokens, profundidade e custo](/conceitos/limites-no-graphql) | Não |
| Uso por pessoa | Rate limit por usuário e IP | Não |
| Permissão no dado | [No serviço](/conceitos/autorizacao-no-graphql) | Não |
| Mensagem de erro interna | [formatError](/conceitos/estrategia-de-erros-no-graphql) | **Não** |
| Sugestões "Did you mean" | `hideSuggestions` | **Não** |
| Introspecção | `introspection: false` | Desligada com `NODE_ENV=production` |
| Várias operações por requisição | `allowBatchedHttpRequests` | Já desligado |
| CSRF | `csrfPrevention` | Já ligado |

```ts servidor.ts
import { ApolloServer } from "@apollo/server";

const producao = process.env.NODE_ENV === "production";

const servidor = new ApolloServer({
  schema,
  introspection: !producao,
  includeStacktraceInErrorResponses: !producao,
  validationOptions: { hideSuggestions: producao },
  parseOptions: { maxTokens: 1000 },
  validationRules: [profundidadeMaxima(8)],
  plugins: [limitarCusto, registrarErros],
  formatError: esconderErrosInternos,
});
```

> [!atencao] NODE_ENV esquecido
>
> Sem `NODE_ENV=production`, a introspecção fica **ligada** e a *stack trace* vai para o cliente. Escreva as opções de forma explícita, como acima.

## Introspecção: tirar ou não?

Desligar é bom, mas não é a defesa. Os nomes dos campos estão no **código do seu site**, e as sugestões de erro entregam o resto. Quem protege é a permissão e o limite.

> [!nao] API do time aberta "por um tempo"
>
> Ambiente de homologação com introspecção, dados reais e sem limite é o alvo mais fácil. Ele merece a **mesma lista**.

> [!sim] Continue por aqui
>
> Os riscos comuns a qualquer API, como SSRF e exposição de dados, estão em [OWASP para APIs](/conceitos/owasp-para-apis).
