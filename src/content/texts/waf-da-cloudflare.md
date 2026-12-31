> [!definicao]
>
> O **WAF** (*Web Application Firewall*, firewall de aplicação web) é um **filtro que lê o pedido inteiro**, e não apenas de onde ele veio. Na Cloudflare, ele roda na borda, **antes** de o pedido chegar ao seu servidor.

> [!analogia] A esteira da alfândega
>
> O pacote passa por uma esteira. O fiscal olha o **remetente**, a **etiqueta** e o que está **dentro**. Se algo não bate, o pacote para ali, e quem mora na casa nem fica sabendo. O WAF é essa esteira para o seu site.

```animacao
esteira-da-alfandega-cloudflare
```

## O que um firewall comum não vê

Um firewall de rede decide por **IP e porta**: "a porta 443 está aberta, pode entrar". Só que a visita boa e a ruim usam a mesma porta 443. A diferença está **no conteúdo** do pedido.

| | Firewall de rede | WAF |
| --- | --- | --- |
| Olha | IP, porta e protocolo | Endereço, cabeçalhos, corpo |
| Pergunta | De onde veio? | O que está pedindo? |
| Exemplo | Fechar a porta do banco | Barrar pedido por um arquivo de senhas |

Você precisa dos dois. O artigo sobre [proxy e WAF](/conceitos/proxy-proxy-reverso-e-waf) mostra a ideia fora da Cloudflare.

## As três camadas, na ordem

Todo pedido passa por elas nesta sequência:

**A ordem das camadas do WAF**

```fluxo
Regras próprias (as que você escreve)
Limite de pedidos (quantas vezes por minuto)
Regras gerenciadas (as que a Cloudflare escreve)
```

A ordem importa. Se uma regra sua bloqueia, as outras camadas **nem são consultadas**. E uma regra sua pode mandar **pular** as que vêm depois.

## Uma imitação para enxergar

Este programa **não é** o WAF. É um modelo pequeno, com uma regra em cada camada, para você ver a ordem acontecendo:

```js filtro.mjs
const visitas = new Map();

const camadas = [
  ["regra própria", (p) => p.caminho.startsWith("/admin") && p.pais !== "BR"],
  ["limite de pedidos", (p) => {
    const n = (visitas.get(p.ip) ?? 0) + 1;
    visitas.set(p.ip, n);
    return n > 2;
  }],
  ["regra gerenciada", (p) => p.caminho.endsWith("/.env")],
];

export function decidir(pedido) {
  for (const [nome, combina] of camadas) {
    if (combina(pedido)) return `403 na camada: ${nome}`;
  }
  return "200 chegou ao servidor";
}

const pedidos = [
  { ip: "192.0.2.1", pais: "BR", caminho: "/produtos" },
  { ip: "192.0.2.2", pais: "FR", caminho: "/admin" },
  { ip: "192.0.2.3", pais: "BR", caminho: "/.env" },
  { ip: "192.0.2.1", pais: "BR", caminho: "/produtos" },
  { ip: "192.0.2.1", pais: "BR", caminho: "/produtos" },
];
for (const p of pedidos) console.log(p.ip, p.caminho.padEnd(10), decidir(p));
```

O resultado:

```text saída
192.0.2.1 /produtos  200 chegou ao servidor
192.0.2.2 /admin     403 na camada: regra própria
192.0.2.3 /.env      403 na camada: regra gerenciada
192.0.2.1 /produtos  200 chegou ao servidor
192.0.2.1 /produtos  403 na camada: limite de pedidos
```

O arquivo `.env` guarda senhas de muitos projetos, e robôs passam o dia perguntando por ele em todo site da internet. O quinto pedido era igual ao primeiro, mas caiu no **limite**.

## O que há em cada plano

Pela documentação de dezembro de 2026:

| Recurso | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| Regras próprias | 5 | 20 | 100 | 1.000 |
| Regras de limite | 1 | 2 | 5 | 100 |
| Regras gerenciadas | Conjunto gratuito | Todas | Todas | Todas |
| Nota de ataque (*attack score*) | Não | Não | Um campo | Sim |

No painel, tudo fica em **Security > Security rules**. Os interruptores ficam em **Security > Settings**.

> [!nao] O WAF só vê o que passa por ele
>
> Registro com nuvem cinza vai direto ao servidor, sem filtro. E quem descobre o IP da sua máquina também pula a esteira. Por isso existe o artigo sobre [esconder o IP da origem](/conceitos/esconder-o-ip-da-origem).

> [!atencao] Filtro não conserta código
>
> O WAF compra **tempo** e barra o barulho automático. Uma falha no seu programa continua lá, e um pedido escrito de outro jeito pode passar. Conserte o código e use o WAF como **segunda** barreira, nunca como a única. O limite dele está em [o que o WAF pega e o que não pega](/conceitos/waf-o-que-ele-pega-e-o-que-nao-pega).
