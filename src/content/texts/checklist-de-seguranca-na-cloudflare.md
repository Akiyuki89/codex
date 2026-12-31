> [!definicao]
>
> Esta é uma **ordem sugerida** para ligar as proteções de um domínio novo. Ela começa pelo que protege **mais com menos trabalho** e termina no que pede plano pago ou testes. Cada item leva ao artigo que explica o como.

> [!analogia] Mudar para uma casa
>
> No primeiro dia, você troca o **miolo da fechadura**. Na primeira semana, confere as janelas e o gás. Só depois pensa em câmera e alarme. Pôr câmera com a **chave antiga** circulando seria gastar na ordem errada.

```animacao
casa-na-ordem-cloudflare
```

## Hoje: a conta e a base

A conta da Cloudflare controla o seu DNS. Quem entra nela **leva o site e o e-mail**.

| Item | Onde |
| --- | --- |
| Duas etapas em todos os membros | Perfil, em autenticação |
| Cada pessoa com o próprio acesso | [Membros e permissões](/conceitos/membros-e-permissoes-na-cloudflare) |
| Tokens com permissão mínima, nunca a chave global | [Tokens de API](/conceitos/tokens-de-api-da-cloudflare) |
| Registros do site com nuvem laranja | [Nuvem laranja](/conceitos/nuvem-laranja-e-nuvem-cinza) |
| SSL em **Full (strict)** | [Modos de SSL](/conceitos/modos-de-ssl-da-cloudflare) |
| **Always Use HTTPS** ligado | [Sempre HTTPS](/conceitos/sempre-https-e-hsts) |
| TLS mínimo **1.2** | [Versão mínima](/conceitos/versao-minima-do-tls) |

## Esta semana: o tráfego

| Item | Onde |
| --- | --- |
| Origem fechada para quem não é a borda | [Esconder o IP](/conceitos/esconder-o-ip-da-origem) |
| Regras gerenciadas ligadas | [Regras gerenciadas](/conceitos/regras-gerenciadas-do-waf) |
| Área administrativa atrás de login da borda | [Cloudflare Access](/conceitos/cloudflare-access) |
| Limite no login e no "esqueci a senha" | [Limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) |
| Turnstile nos formulários públicos | [Turnstile](/conceitos/turnstile) |
| Aviso de senha vazada lido pelo servidor | [Senhas vazadas](/conceitos/senhas-vazadas-no-login) |

## Este mês: o que pede teste

| Item | Onde |
| --- | --- |
| HSTS, com prazo curto no começo | [HSTS](/conceitos/sempre-https-e-hsts) |
| CSP em modo de relato, depois valendo | [Scripts da página](/conceitos/proteger-scripts-da-pagina) |
| DNSSEC | [DNSSEC](/conceitos/dnssec) |
| SPF, DKIM e DMARC | [E-mail](/conceitos/spf-dkim-e-dmarc-na-cloudflare) |
| Política para robôs, inclusive os de IA | [Robôs de IA](/conceitos/robos-de-ia-na-cloudflare) |
| Avisos por e-mail | [Avisos](/conceitos/avisos-da-cloudflare) |

## Um conferidor para guardar

Escreva a sua configuração num arquivo e deixe um programa cobrar. Este é um exemplo com valores inventados:

```json estado.json
{
  "duasEtapas": true,
  "ssl": "full",
  "sempreHttps": true,
  "tlsMinimo": "1.0",
  "origemFechada": false,
  "regrasGerenciadas": true,
  "limiteNoLogin": true
}
```

```js cobrar.mjs
import { readFileSync } from "node:fs";
const e = JSON.parse(readFileSync("estado.json", "utf8"));
const itens = [
  ["hoje  ", "duas etapas na conta", e.duasEtapas],
  ["hoje  ", "SSL em Full (strict)", e.ssl === "strict"],
  ["hoje  ", "sempre HTTPS", e.sempreHttps],
  ["hoje  ", "TLS mínimo 1.2", Number(e.tlsMinimo) >= 1.2],
  ["semana", "origem fechada", e.origemFechada],
  ["semana", "regras gerenciadas", e.regrasGerenciadas],
  ["semana", "limite no login", e.limiteNoLogin],
];
for (const [quando, nome, ok] of itens) console.log(ok ? "[x]" : "[ ]", quando, nome);
console.log("feitos:", itens.filter((i) => i[2]).length, "de", itens.length);
```

O resultado:

```text saída
[x] hoje   duas etapas na conta
[ ] hoje   SSL em Full (strict)
[x] hoje   sempre HTTPS
[ ] hoje   TLS mínimo 1.2
[ ] semana origem fechada
[x] semana regras gerenciadas
[x] semana limite no login
feitos: 4 de 7
```

Quem usa [Terraform com a Cloudflare](/conceitos/terraform-com-cloudflare) ganha isso pronto: a configuração fica num arquivo, e a diferença aparece sozinha.

## O que não ligar por impulso

```ramos
Vale para o meu caso?
Pense antes de apertar
Modo sob ataque -> só durante o ataque
Bot Fight Mode -> só se não há API nem aplicativo no domínio
Bloqueio por país -> só em área administrativa
HSTS com preload -> só com todos os subdomínios em HTTPS há meses
```

## A revisão de três em três meses

- Alguém saiu da empresa e ainda tem acesso?
- Há token que ninguém usa?
- As exceções do WAF ainda fazem sentido?
- O [Security Center](/conceitos/security-center-da-cloudflare) achou algo novo?
- A lista de IPs liberados está em dia?

> [!nao] Escreva quem faz o quê
>
> Num ataque, ninguém procura senha com calma. Deixe por escrito quem pode entrar no painel, onde fica o modo sob ataque e como avisar os clientes.

> [!atencao] Cloudflare configurada não é site seguro
>
> Ela protege **o caminho**. Plugin desatualizado, senha fraca no banco e cópia de segurança que nunca foi restaurada continuam sendo com você. Comece o próximo mês por uma **restauração de teste**.
