> [!definicao]
>
> O **Turnstile** é um pequeno componente que você coloca no formulário para **separar gente de robô**. Ele faz testes no navegador, quase sempre sem pedir nada à pessoa, e entrega um **vale** (*token*) que o seu servidor confere.

> [!analogia] A catraca do metrô
>
> Ninguém pergunta o seu nome na catraca. Você encosta o cartão, ela **confere em um instante** e gira. Quem tenta passar sem cartão fica preso. O nome *turnstile* quer dizer exatamente isso: **catraca**.

```animacao
catraca-do-metro-cloudflare
```

## O que ele tem de diferente

| | Captcha antigo | Turnstile |
| --- | --- | --- |
| A pessoa faz | Lê letras, marca semáforos | Em geral, nada |
| Quem enxerga mal | Sofre | O widget segue as regras de acessibilidade WCAG |
| Precisa passar pela Cloudflare? | Não se aplica | Não: funciona em qualquer hospedagem |
| Preço | Varia | Grátis até 20 widgets |

Por trás, o navegador resolve pequenas contas e responde a perguntas sobre si mesmo. Um robô de mentira costuma errar alguma, ou gastar tempo demais para valer a pena.

## As peças

| Peça | Onde fica | É segredo? |
| --- | --- | --- |
| **Sitekey** | No HTML | Não |
| **Secret key** | No servidor | **Sim** |
| **Token** | Viaja do navegador ao servidor | Vale por 5 minutos e uma vez |

**O caminho do vale**

```fluxo
A página carrega o widget com a sitekey
O navegador passa nos testes e recebe um token
O formulário vai ao seu servidor com o token junto
O servidor pergunta à Cloudflare se o token é bom
Só então o cadastro é salvo
```

## Os três modos

- **Managed**: a Cloudflare decide se mostra uma caixinha para clicar. É o recomendado.
- **Non-interactive**: aparece o quadrinho girando, e ninguém clica em nada.
- **Invisible**: nada aparece na tela.

## Criando

Você precisa de uma conta gratuita na Cloudflare, mas **não** precisa trazer o domínio. No menu **Turnstile**, crie um widget, dê um nome e escreva os endereços onde ele vai rodar. Em dezembro de 2026, o plano gratuito aceita **20 widgets**, com **10 endereços** em cada, e não cobra por quantidade de conferências. O painel guarda 7 dias de números.

## O erro mais comum

Muita gente coloca o quadrinho na página, vê o "sucesso" verde e para por aí. Só que um robô **não abre a sua página**: ele manda o formulário direto ao seu servidor. Veja quem é pego em cada versão:

```js comparar.mjs
const pedidos = [
  { quem: "Ana, pelo site", token: "vale-bom" },
  { quem: "robô sem token", token: undefined },
  { quem: "robô com token inventado", token: "abc123" },
];
const bonsNaCloudflare = new Set(["vale-bom"]);

const soTela = () => "aceito";
const temAlgo = (p) => (p.token ? "aceito" : "recusado");
const confere = (p) => (bonsNaCloudflare.has(p.token) ? "aceito" : "recusado");

console.log("".padEnd(25), "só na tela | tem token? | confere");
for (const p of pedidos) {
  console.log(p.quem.padEnd(25), soTela(p).padEnd(10), "|", temAlgo(p).padEnd(10), "|", confere(p));
}
```

O resultado:

```text saída
                          só na tela | tem token? | confere
Ana, pelo site            aceito     | aceito     | aceito
robô sem token            aceito     | recusado   | recusado
robô com token inventado  aceito     | aceito     | recusado
```

Só a última coluna protege. O próximo artigo, [Turnstile no front e no back](/conceitos/turnstile-no-front-e-no-back), mostra o código inteiro.

> [!nao] Ele também dá o visto do WAF
>
> Com a opção **pre-clearance** ligada, o Turnstile entrega o cookie `cf_clearance`. Assim as chamadas de JavaScript da tela passam pelas regras de [desafio](/conceitos/desafios-da-cloudflare) sem travar. Para isso, o site precisa passar pela Cloudflare.

> [!atencao] Gente também pode agir mal
>
> O Turnstile responde "há um navegador comum ali", e só. Não diz se a pessoa é honesta, nem impede que alguém pague outras para preencher. Continue com [limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare), confirmação de e-mail e revisão do que chega.
