> [!definicao]
>
> O Nuxt traz um **servidor completo**, chamado **Nitro**. Ele monta as páginas, responde à API do site, lê arquivos, guarda cache e roda tarefas agendadas. Tudo isso mora na pasta `server/`.

> [!analogia] A cozinha da pousada
>
> O salão é o que o hóspede vê: mesas, cardápio, garçom. Isso é a pasta `app/`. Atrás da porta fica **a cozinha**: fogão, estoque, faca. O hóspede não entra. Ele pede, e o prato sai. É lá que ficam as receitas secretas, as senhas e o banco de dados.

```animacao
porta-da-cozinha-nuxtjs
```

## Uma API no mesmo projeto

```ts server/api/ola.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  return { mensagem: 'Bem-vindo à pousada' }
})
```

```bash
curl -s -w '\n' http://localhost:3000/api/ola
```

```text Resposta
{"mensagem":"Bem-vindo à pousada"}
```

Sem instalar Express, sem outro projeto, sem [CORS](/conceitos/cors-helmet-rate-limit-e-compression). O nome do arquivo virou o endereço, e o objeto virou JSON.

## O que há na pasta server

```arvore
server/
  api/          # rotas que começam com /api
  routes/       # rotas sem prefixo, como /sitemap.xml
  middleware/   # roda antes de cada pedido
  plugins/      # roda uma vez, quando o servidor liga
  utils/        # funções importadas sozinhas
  tasks/        # trabalhos agendados
  assets/       # arquivos que só o servidor lê
```

## app e server são mundos separados

| | `app/` | `server/` |
|---|---|---|
| Onde roda | Servidor e navegador | Só no servidor |
| Pode ter senha | Não | Sim |
| Usa Vue | Sim | Não |
| Auto-imports | `ref`, `useFetch`, `useState`… | O que está em `server/utils` |

Um componente não importa nada de `server/`, e uma rota não importa um componente. O que os dois precisam vai para a [pasta shared](/conceitos/pasta-shared-no-nuxt).

## De onde vêm as funções

Este é o ponto que mais confunde quem lê tutoriais antigos:

| Origem | O que tem |
|---|---|
| `'nuxt/server'` | O básico: `defineHandler`, `getQuery`, `readBody`, `createError`, cookies, sessão |
| `'nitropack/runtime'` | O que só o Nitro oferece: storage, cache, tarefas, banco |
| `'h3'` | A biblioteca de HTTP por baixo. Você só precisa dela para WebSocket e eventos |

> [!atencao] E o defineEventHandler?
>
> Funciona, e está em quase todo exemplo da internet. Ele vem do h3 e é importado sozinho. O `nuxt/server` existe desde a versão 4.6 e continua valendo no Nuxt 5, com o objeto `event` no formato novo. Não misture os dois no mesmo arquivo.

## Um código, vários lugares

O Nitro se adapta a onde vai rodar. Você escolhe um *preset* (uma receita de publicação), e ele gera a pasta certa:

```ramos
nuxt build
- node-server -> um servidor Node, o padrão
- vercel ou netlify -> funções na nuvem
- cloudflare -> código na borda da rede
- static -> só arquivos prontos
```

O resultado fica em `.output/`, com tudo o que precisa dentro. O servidor nem precisa de `node_modules`. Veja [build do Nuxt](/conceitos/build-do-nuxt).

## Chamar a API sem sair de casa

Quando uma página é montada no servidor e usa `useFetch('/api/ola')`, o Nitro chama a função **direto**, sem abrir conexão de rede. No navegador, o mesmo código faz um pedido HTTP comum.

## O Nitro serve como meu back-end?

> [!sim] Sim
>
> Para o site e o que ele precisa: formulários, painel, login, integração com pagamento, leitura de banco.

> [!nao] Pense melhor
>
> Se vários aplicativos usam a mesma API, se há processamento pesado ou uma equipe só de back-end. Aí um serviço separado, em [NestJS](/tecnologias/nestjs) ou [Go](/tecnologias/go), facilita. O Nitro ainda serve de intermediário entre o site e ele.
