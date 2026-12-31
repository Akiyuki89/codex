> [!definicao]
>
> O projeto é uma **bilheteria na internet**. A pessoa vê o mapa, escolhe o lugar, paga e recebe o ingresso. Parece pouco. O difícil é fazer isso certo quando **dez mil pessoas** querem a mesma cadeira no mesmo segundo.

> [!analogia] A bilheteria do circo
>
> Chegou o circo. Há uma **corda** na entrada, para ninguém se amassar. Um bilheteiro com o **mapa de papel**, só ele, risca as cadeiras. Quem separou o lugar e foi buscar dinheiro tem dez minutos. O **carimbador** só carimba o que está pago. Cada um faz uma coisa, e a lona enche sem briga.

```animacao
bilheteria-do-circo-cloudflare
```

## As quatro promessas

1. **Um assento, um dono.** Mesmo com cem cliques no mesmo instante.
2. **Lugar parado volta.** Quem desiste não precisa avisar.
3. **Pagou, recebeu.** Se algo cair no meio, o sistema continua de onde parou. Se o lugar se perdeu, o dinheiro volta.
4. **A abertura não derruba.** Quem chega demais espera com hora marcada, em vez de ver um erro.

Cada artigo do módulo cumpre uma delas.

## As peças

| Peça | Papel | Por que esta |
| --- | --- | --- |
| [Worker](/conceitos/o-que-e-um-worker) | Atende os pedidos | Está perto de quem compra |
| [D1](/conceitos/d1-sql-na-borda) | Eventos, pedidos, ingressos | São tabelas ligadas entre si |
| [Durable Object](/conceitos/durable-objects) | O mapa de **uma** sessão | Decide um clique por vez |
| [Workflow](/conceitos/cloudflare-workflows) | A espera pelo pagamento | Dorme dez minutos sem custo e não esquece |
| [Queue](/conceitos/cloudflare-queues) | Emitir o ingresso | Pode repetir se falhar |
| [Turnstile](/conceitos/turnstile) | Separar gente de robô | Antes de dar lugar na fila |
| [Cache](/conceitos/cache-dentro-do-worker) | Lista e mapa | Quase todos só olham |

## O caminho de uma compra

**Da porta ao ingresso**

```fluxo
Turnstile confere que é gente
A porta marca a hora de entrar
O mapa reserva os lugares por doze minutos
O pedido é anotado no D1
O Workflow cria o PIX e espera
A empresa de pagamento avisa
O mapa marca como vendido
A fila manda emitir o ingresso
```

## Vendo funcionar

O projeto inteiro no simulador local. A empresa de pagamento e o Turnstile são **imitações**: um programa pequeno que responde como eles. O código dele está no [artigo do pagamento](/conceitos/ingressos-pagamento-com-queues-e-workflows).

```text simulação local, do começo ao fim
Ana tenta furar a fila         403 passe pela sala de espera
Ana passa pela porta           200 {"segundos":0}
Beto passa pela porta          200 {"segundos":0}
Ana reserva C7 e C8            202 {"pedido":"be069bf4...","total":12000}
Beto quer o C7                 409 C7 já foi
pedido da Ana: pago, R$ 120, ingressos para C7 e C8
Beto espia o pedido da Ana     404 pedido não existe
```

## Para montar no seu computador

Crie a pasta, copie os arquivos de cada artigo nos caminhos indicados e instale quatro pacotes:

```bash
npm init -y && npm pkg set type=module
npm install hono
npm install --save-dev wrangler vitest @cloudflare/vitest-plugin
npx wrangler d1 migrations apply ingressos   # cria as tabelas locais
node terceiros.mjs                           # as imitações, em outro terminal
npx wrangler dev
```

## O que fica de fora

Para caber na cabeça, o projeto **não** tem: cadastro com senha, meia-entrada, nota fiscal, painel do produtor e envio de e-mail. Todos entram como peças novas, sem mexer no que existe. O [próximo artigo](/conceitos/ingressos-arquitetura) mostra por quê.

## Os números de antes

Uma sessão de 200 lugares gera pouco dado e muita disputa. Em dezembro de 2026, um Durable Object aguentava perto de **mil pedidos por segundo**, um limite recomendado pela documentação. Como há um objeto **por sessão**, duas sessões não disputam entre si.

> [!nao] Projeto de estudo
>
> O código aqui é completo e testado no simulador, e não foi publicado numa conta. Antes de vender de verdade, passe pela lista do [último artigo](/conceitos/ingressos-testes-e-entrega) e pelas regras do seu meio de pagamento.

## A ordem de leitura

**Oito partes**

```fluxo
Este panorama
A arquitetura e as regras puras
A API com D1
O lugar único com Durable Objects
O pagamento com Workflows e Queues
Robôs e sala de espera
Desempenho, medido
Testes e entrega
```

> [!atencao] Comece pela promessa
>
> Antes de escolher ferramenta, escreva o que **não pode** acontecer. "Dois donos na mesma cadeira" escolheu o Durable Object por nós.
