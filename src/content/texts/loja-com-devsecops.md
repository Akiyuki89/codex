> [!definicao]
>
> **DevSecOps** é cuidar da segurança junto com o código e com a publicação, todos os dias, em vez de chamar alguém no fim. O projeto pega uma loja descuidada e a conserta em ordem: entender o risco, provar a falha, corrigir, e impedir que ela volte.

> [!analogia] O barco na água rasa
>
> O dono do barco não espera a tempestade para descobrir os furos. Ele leva o barco para a parte **rasa**, com os amigos por perto, e procura onde entra água. Marca cada furo com giz, tapa, e molha de novo para conferir.

```animacao
barco-na-agua-rasa-devsecops
```

## A regra do jogo

Tudo aqui acontece contra a **nossa loja**, em `127.0.0.1`. O teste sobe o próprio servidor e nem aceita outro endereço. Testar o sistema dos outros sem autorização escrita pode ser crime no Brasil (Lei 12.737), mesmo com boa intenção.

## As oito falhas

| | Falha | O que acontece | Onde se corrige |
| --- | --- | --- | --- |
| 1 | Busca colada na pergunta ao banco | Um produto escondido aparece | Entrada |
| 2 | Avaliação entra na página como veio | O texto de um visitante vira código para os outros | Entrada |
| 3 | Visitante escolhe o caminho da foto | Ele lê outros arquivos do servidor | Entrada |
| 4 | Senha sem limite de tentativas | Basta insistir | Identidade |
| 5 | Preço vem do navegador | Camiseta por um centavo | Identidade |
| 6 | Pedido abre pelo número | Um cliente lê a compra do outro | Identidade |
| 7 | Chave escrita no código | Quem lê o código assina sessões | Esteira |
| 8 | Erro mostra a pilha | O servidor conta como é por dentro | Entrada |

## A primeira versão

Ela cabe numa tela, e cada falha está marcada:

```ts antes/loja.ts
// A PRIMEIRA VERSÃO, com oito falhas plantadas. Existe só para os testes, em 127.0.0.1. Nunca publique.
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { abrir } from '../src/banco.ts'
import { sessoes } from '../src/sessao.ts'

const CHAVE = 'k1:camisetas-2024-chave-super-secreta-da-loja' // falha 7: segredo dentro do código

export function criarLoja({ banco, fotos }: { banco: ReturnType<typeof abrir>; fotos: string; chaves: string; origem: string }) {
  const sessao = sessoes(CHAVE)
  return createServer(async (pedido, resposta) => {
    const url = new URL(pedido.url!, 'http://loja'), busca = (nome: string) => url.searchParams.get(nome) ?? ''
    const lida = sessao.ler(pedido.headers.cookie?.split('sessao=')[1]), pessoa = 'pessoa' in lida ? lida.pessoa : null
    const responder = (status: number, corpo: unknown, extra = {}) =>
      resposta.writeHead(status, extra).end(typeof corpo === 'string' ? corpo : JSON.stringify(corpo))
    let texto = ''
    for await (const parte of pedido) texto += parte
    try {
      const corpo = texto ? JSON.parse(texto) : {}
      switch (`${pedido.method} ${url.pathname}`) {
        case 'GET /produtos': // falha 1: o texto da busca vira pedaço da pergunta ao banco
          return responder(200, banco.db.prepare(`SELECT id, nome, preco FROM produtos WHERE publicado = 1 AND nome LIKE '%${busca('busca')}%'`).all())
        case 'GET /produto': // falha 2: a avaliação entra na página como veio
          return responder(200, `<ul>${banco.avaliacoes(Number(busca('id'))).map((a) => `<li>${a.texto}</li>`).join('')}</ul>`, { 'content-type': 'text/html' })
        case 'GET /foto': // falha 3: o visitante escolhe o caminho no disco
          return responder(200, readFileSync(`${fotos}/${busca('nome')}`, 'utf8'))
        case 'POST /entrar': { // falha 4: tentativas sem fim, e biscoito que qualquer código da página lê
          const achada = banco.conferirSenha(corpo.email, corpo.senha)
          return achada ? responder(200, { ok: true }, { 'set-cookie': `sessao=${sessao.abrir(achada).texto}` }) : responder(401, { motivo: 'não confere' })
        }
        case 'POST /avaliacoes':
          return banco.avaliar(corpo.produto, corpo.texto), responder(201, { ok: true })
        case 'POST /pedidos': { // falha 5: o preço vem do navegador
          const total = corpo.itens.reduce((s: number, i: any) => s + (i.preco ?? banco.preco(i.produto)) * i.quantidade, 0)
          return responder(201, { id: banco.criarPedido(pessoa!.id, total), total })
        }
        case 'GET /pedido': // falha 6: basta trocar o número para ver o pedido dos outros
          return responder(200, banco.pedido(Number(busca('id'))) ?? {})
        case 'GET /gerencia/vendas':
          return pessoa ? responder(200, banco.vendas() as object) : responder(401, {})
      }
      responder(404, {})
    } catch (erro) {
      responder(500, (erro as Error).stack!) // falha 8: a pilha do erro mostra a casa por dentro
    }
  })
}
```

Leia com calma. Nenhuma linha parece maldosa. São atalhos que funcionam no dia da demonstração.

## As pastas

```arvore
loja/
├── antes/  # a versão com falhas, só para os testes
├── src/
│   ├── nucleo.ts  # preço e dono do pedido
│   ├── banco.ts
│   ├── sessao.ts
│   ├── borda.ts  # texto limpo, cabeçalhos, freio, diário
│   ├── loja.ts
│   └── main.ts
├── testes/
├── esteira/  # as portas antes de publicar
├── incidente/  # procurar, conter, treinar
├── Dockerfile
└── compose.yaml
```

A loja usa só o Node.js 24, sem nenhuma biblioteca de fora. Menos peças, menos portas.

> [!nao] Oito de quantas?
>
> Oito é o que coube aqui. A lista da OWASP tem dez **famílias** de risco, e a sua loja de verdade tem os seus próprios. Passar nestes testes não significa que a loja é segura. Significa que estas oito portas estão fechadas.

> [!atencao] Por que o teste antes da correção
>
> Quem corrige primeiro nunca sabe se o teste pega a falha. Ele pode estar passando por outro motivo. Um teste que você **viu falhar** vale por dez que nasceram verdes.
