> [!definicao]
>
> O painel da Cloudflare mistura termos de rede, de segurança e nomes de produto. Esta página traduz cada um **em uma frase**. Use a busca do navegador (Ctrl+F) e siga o link se quiser a história inteira.

## O caminho da visita

| Palavra | Em uma frase |
| --- | --- |
| **Borda** (*edge*) | Os computadores da Cloudflare, espalhados por centenas de cidades |
| **Origem** (*origin*) | O **seu** servidor, onde o site mora de verdade |
| **Colo** | Um centro de dados da Cloudflare, chamado por três letras, como `SJC` |
| **Anycast** | O mesmo IP anunciado em muitas cidades; a internet leva à mais próxima |
| **Proxy reverso** | Quem recebe a visita no lugar do servidor e repassa. Veja [entre o visitante e o site](/conceitos/cloudflare-entre-o-visitante-e-o-site) |
| **Nuvem laranja** (*proxied*) | O tráfego daquele nome passa pela Cloudflare |
| **Nuvem cinza** (*DNS only*) | A Cloudflare só responde o endereço. Veja [as duas nuvens](/conceitos/nuvem-laranja-e-nuvem-cinza) |
| **Ray ID** | O número de cada pedido, para achar nos registros. Veja [Ray ID](/conceitos/ray-id) |

## Domínio e DNS

| Palavra | Em uma frase |
| --- | --- |
| **Zona** (*zone*) | Um domínio dentro da Cloudflare, com seus registros e regras |
| **Conta** (*account*) | Onde ficam as zonas, os Workers e a cobrança |
| **Nameserver** | O servidor que responde pelo DNS do domínio |
| **Registrador** | A empresa em que o domínio foi comprado |
| **Registro** (*record*) | Uma linha do DNS: A, CNAME, MX, TXT |
| **TTL** | Por quanto tempo uma resposta pode ser guardada |
| **Achatar CNAME** (*flattening*) | Trocar o nome pelo IP na resposta. Permite [CNAME na raiz](/conceitos/cname-na-raiz-do-dominio) |
| **DNSSEC** | Assinatura que prova que a resposta do DNS é verdadeira |
| **DS** | O pedaço do DNSSEC que fica no registrador |

## Certificados

| Palavra | Em uma frase |
| --- | --- |
| **Certificado da borda** | O que o navegador do visitante vê |
| **Certificado de origem** | O que protege o trecho até o seu servidor. Navegador não aceita |
| **Full (strict)** | O modo em que a Cloudflare confere o certificado do servidor. Veja [os modos](/conceitos/modos-de-ssl-da-cloudflare) |
| **HSTS** | Aviso ao navegador: "nunca mais venha por HTTP" |
| **mTLS** | Os dois lados mostram certificado |
| **ACM** | Advanced Certificate Manager, o extra pago de certificados |
| **SNI** | O nome do site dito no começo da conexão segura |

## Cache

| Palavra | Em uma frase |
| --- | --- |
| **HIT** e **MISS** | Tinha cópia; não tinha cópia |
| **Chave do cache** | O que diferencia uma cópia de outra. Veja [chave do cache](/conceitos/chave-do-cache) |
| **Purge** | Jogar cópias fora antes da hora |
| **Edge TTL** e **Browser TTL** | Validade na borda e validade no navegador |
| **Tiered Cache** | Pontos menores perguntam a um maior antes de ir à origem |
| **Smart Shield** | O produto que junta os recursos que aliviam a origem |

## Segurança

| Palavra | Em uma frase |
| --- | --- |
| **WAF** | O filtro que olha cada pedido e barra os perigosos |
| **Regra gerenciada** | Regra escrita e mantida pela Cloudflare |
| **Desafio** (*challenge*) | Teste para separar gente de robô |
| **Rate limiting** | [Limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) por pessoa e por tempo |
| **DDoS** | Multidão falsa que tenta entupir o site |
| **L3, L4 e L7** | Camadas da rede: endereço, conexão e pedido HTTP |
| **Turnstile** | O substituto do captcha, que serve em qualquer site |
| **Falso positivo** | Visita boa barrada por engano |

## Zero Trust

| Palavra | Em uma frase |
| --- | --- |
| **Access** | Pede login antes de abrir um sistema seu |
| **Gateway** | Filtra o que as pessoas da empresa acessam lá fora |
| **Tunnel** e **cloudflared** | O caminho sem porta aberta, e o programa que o mantém |
| **IdP** | O provedor de login: Google, Microsoft, Okta |
| **Service token** | Crachá para robô, em vez de senha de pessoa |
| **AUD** | Etiqueta que diz para qual aplicação um crachá vale |
| **Postura** (*posture*) | O estado do aparelho: atualizado, com disco protegido |

## Workers e dados

| Palavra | Em uma frase |
| --- | --- |
| **Worker** | O seu programa rodando na borda. Veja [o que é um Worker](/conceitos/o-que-e-um-worker) |
| **Isolate** | O cercado leve em que cada Worker roda |
| **Binding** | A ligação pronta entre o Worker e um serviço, em `env`. Veja [bindings](/conceitos/bindings-dos-workers) |
| **Wrangler** e **cf** | As duas ferramentas de terminal |
| **workerd** | O motor dos Workers, de código aberto, que roda no seu computador |
| **Compatibility date** | A data que congela o comportamento do motor |
| **Subrequest** | Uma chamada que o Worker faz para fora |
| **CPU time** | Tempo **pensando**; esperar o banco não conta |
| **KV, D1, R2** | Chave e valor, tabelas SQL e arquivos. Veja [qual escolher](/conceitos/armazenamento-na-cloudflare) |
| **Durable Object** | Um objeto com nome, único no mundo, com memória e disco |
| **Smart Placement** | Rodar o Worker perto do banco, e não da visita |
| **Neuron** | A unidade de cobrança do Workers AI |

## Uma palavra, dois sentidos

| Palavra | Aqui | E ali |
| --- | --- | --- |
| **Regra** | WAF: barra ou desafia | Cache, redirecionamento: ajusta |
| **Token** | De API: abre a sua conta | Do Turnstile: prova uma visita, uma vez |
| **Rota** | Workers: qual endereço chama o código | Tunnel: qual nome leva a qual serviço |
| **TTL** | DNS: validade do endereço | Cache: validade da página |
| **Ambiente** | Wrangler: produção ou teste | Secrets Store: onde o segredo vale |

> [!nao] Nomes que mudaram
>
> Textos antigos falam em **Page Rules**, **Firewall Rules**, **Argo Tunnel**, **WARP** e **Cloudflare for Teams**. Hoje são as regras novas, as regras próprias do WAF, o Tunnel, o cliente da Cloudflare e o Cloudflare One. Se um tutorial usa o nome antigo, desconfie também dos cliques que ele descreve.

> [!atencao] Comece por duas
>
> Se só der para guardar duas palavras, que sejam **borda** e **origem**. Quase toda dúvida começa em "de quem é este problema, da borda ou da origem?".
