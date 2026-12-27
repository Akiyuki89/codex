import type { Concept } from "../types";

export const http: Concept = {
  slug: "http",
  title: "HTTP",
  domain: "back-end",
  aliases: ["HyperText Transfer Protocol", "HTTPS", "Protocolo HTTP"],
  keywords: ["redes", "internet", "requisição", "resposta", "método", "status", "cabeçalho", "GET", "POST", "REST", "web", "API"],
  summary: "Protocolo de requisição e resposta que navegadores, aplicativos e servidores usam para trocar recursos.",
  visual: "http",
  visualCaption: "O cliente sempre inicia a conversa. Cada requisição recebe uma resposta com um código de status.",
  whatItIs: [
    "HTTP é um protocolo da camada de aplicação. O cliente envia uma requisição com método, caminho e cabeçalhos. O servidor devolve uma resposta com status, cabeçalhos e, em geral, um corpo.",
    "HTTPS é o mesmo protocolo sobre uma conexão cifrada com TLS.",
  ],
  problem: [
    "Programas escritos em linguagens diferentes, por equipes que não se conhecem, precisam se entender. O HTTP padroniza como pedir um recurso, informar o formato e comunicar sucesso ou erro.",
  ],
  howItWorks: [
    "O cliente descobre o endereço IP do servidor e abre uma conexão.",
    "Envia o método, que indica a intenção: `GET` lê, `POST` envia dados para processamento, `PUT` substitui, `DELETE` remove.",
    "O servidor processa e responde com um status: 2xx para sucesso, 3xx para redirecionamento, 4xx para erro do cliente e 5xx para erro do servidor.",
    "O protocolo não guarda estado entre requisições. Informações como a sessão precisam ser enviadas em cada uma, por exemplo, em cookies.",
  ],
  whenToUse: [
    "Páginas web e APIs consumidas por clientes variados.",
    "Comunicação em que o cliente pede e espera uma resposta.",
    "Conteúdo que se beneficia de cache em navegadores e CDNs.",
  ],
  limitations: [
    "O servidor não inicia a conversa. Para atualizações contínuas, considere Server-Sent Events ou WebSocket.",
    "Cada requisição paga o tempo de ida e volta na rede.",
    "HTTP sem TLS pode ser lido e alterado no caminho. Use HTTPS.",
  ],
  example: {
    intro: "Uma requisição para consultar um livro em uma API, na forma textual do HTTP/1.1.",
    samples: [
      {
        language: "HTTP",
        code: `GET /livros/42 HTTP/1.1
Host: api.exemplo.com
Accept: application/json`,
      },
    ],
    result: `HTTP/1.1 200 OK
Content-Type: application/json

{"id":42,"titulo":"Dom Casmurro"}`,
    explanation:
      "O status 200 informa que o recurso foi encontrado, e o cabeçalho `Content-Type` diz como interpretar o corpo. Se o livro não existisse, a resposta adequada seria `404 Not Found`.",
  },
  commonMistake: {
    title: "Responder 200 para tudo",
    description:
      "Devolver status 200 com uma mensagem de erro no corpo engana clientes, caches e ferramentas de monitoramento. Use o código que descreve o resultado.",
    sample: {
      language: "HTTP",
      code: `HTTP/1.1 200 OK
Content-Type: application/json

{"erro":"Livro não encontrado"}`,
    },
  },
  related: ["api-gateway", "idempotencia", "conteineres"],
};
