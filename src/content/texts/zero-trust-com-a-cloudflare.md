> [!definicao]
>
> **Zero Trust** quer dizer "confiança zero": **estar dentro da rede não prova nada**. Cada acesso é conferido de novo, um por um. O **Cloudflare One** é o conjunto de produtos da Cloudflare que faz essa conferência para empresas, times e projetos pequenos.

> [!analogia] O hotel com cartão em cada andar
>
> No prédio antigo, quem passava pela portaria andava por tudo. No hotel novo, o cartão abre **só o seu quarto**, só até o dia da saída. O elevador confere, a porta confere e a piscina confere. Ninguém fica ofendido: é a mesma regra para todo mundo.

```animacao
cartao-do-hotel-cloudflare
```

## O jeito antigo: castelo com fosso

Durante anos, a empresa tinha uma rede interna protegida por um muro. Quem estava dentro era de confiança. Quem estava fora entrava pela [VPN](/conceitos/vpn) e **virava alguém de dentro**.

O modelo tem um ponto fraco. Se um computador de dentro é invadido, o invasor também passa a ser "alguém de dentro" e alcança o resto. O conceito geral está em [Zero Trust](/conceitos/zero-trust); aqui vemos como a Cloudflare monta as peças.

## Os dois modelos em código

Este programa compara as duas formas de decidir. É um modelo para estudo:

```js decidir.mjs
const pedidos = [
  { quem: "ana",   grupo: "financeiro", dentroDaRede: false, discoCifrado: true,  app: "notas-fiscais" },
  { quem: "rui",   grupo: "vendas",     dentroDaRede: true,  discoCifrado: true,  app: "notas-fiscais" },
  { quem: "bia",   grupo: "financeiro", dentroDaRede: true,  discoCifrado: false, app: "notas-fiscais" },
];
const regra = { "notas-fiscais": { grupo: "financeiro", discoCifrado: true } };

const castelo = (p) => p.dentroDaRede;
const zero = (p) => p.grupo === regra[p.app].grupo && p.discoCifrado === regra[p.app].discoCifrado;

for (const p of pedidos)
  console.log(p.quem.padEnd(4), "castelo:", castelo(p) ? "entra" : "fora ", "| zero trust:", zero(p) ? "entra" : "fora");
```

```text quem abre as notas fiscais
ana  castelo: fora  | zero trust: entra
rui  castelo: entra | zero trust: fora
bia  castelo: entra | zero trust: fora
```

O castelo errou os três casos. A Ana trabalha no financeiro e ficou de fora por estar em casa. O Rui é de vendas e entrou por estar no prédio. A Bia tem o direito, mas o notebook dela está sem proteção no disco.

## As peças do Cloudflare One

| Peça | Pergunta que ela responde |
| --- | --- |
| [Access](/conceitos/cloudflare-access) | Quem pode abrir este sistema? |
| [Gateway](/conceitos/gateway-filtro-de-dns) | O que os nossos aparelhos podem acessar lá fora? |
| [Tunnel](/conceitos/cloudflare-tunnel) e [Mesh](/conceitos/cloudflare-mesh) | Como chegar ao servidor sem abrir porta? |
| [Cliente nos aparelhos](/conceitos/cliente-da-cloudflare-nos-computadores) | Como o notebook entra nessa rede? |
| [Postura do aparelho](/conceitos/saude-do-aparelho) | Este notebook está em ordem? |
| [Isolamento de navegador](/conceitos/isolamento-de-navegador) | E se o site for suspeito? |
| [DLP](/conceitos/dlp-da-cloudflare) | Tem dado sensível saindo? |
| [CASB](/conceitos/casb-da-cloudflare) | O nosso Drive está aberto demais? |

Você vai encontrar a sigla **SASE** nos folhetos. Ela é o nome de mercado para "rede e segurança entregues juntas, pela nuvem". O Cloudflare One é a versão da Cloudflare.

## Quanto custa

Conferido na página oficial em dezembro de 2026:

| Plano | Preço | O que muda |
| --- | --- | --- |
| **Free** | US$ 0 | Até **50 usuários**; logs por até 24 horas |
| **Pay-as-you-go** | US$ 7 por usuário por mês | Sem o teto de 50; logs por mais tempo |
| **Contract** | Sob consulta | Recursos avançados e suporte dedicado |

O Free já traz Access, Gateway, o cliente e os conectores. O cadastro pede forma de pagamento mesmo no plano grátis, e a documentação diz que não há cobrança.

Um usuário ocupa um **assento** quando faz login ou conecta um aparelho. Ele continua ocupando até você **remover**, mesmo que nunca mais apareça.

## Por onde começar

**Uma ordem que dá resultado cedo**

```fluxo
Crie a organização e escolha o nome do time
Ponha UM sistema interno atrás do Access
Ligue o login que a equipe já usa
Teste com duas pessoas
Só depois pense em cliente, filtros e postura
```

> [!nao] O nome do time aparece
>
> Ele vira o endereço de login: `https://nome-do-time.cloudflareaccess.com`. Todo funcionário vai digitar ou ver esse nome. Escolha um curto e sem brincadeira interna.

> [!atencao] Zero Trust é um processo
>
> Comprar o produto e liberar "qualquer pessoa da empresa" em tudo é o castelo com outro nome. O ganho vem de responder, para **cada sistema**, quem precisa dele. Comece pelo que mais doeria perder.
