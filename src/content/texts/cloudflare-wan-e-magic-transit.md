> [!definicao]
>
> Estes dois produtos trabalham com **redes inteiras**, e não com um site. O **Cloudflare WAN** (antes *Magic WAN*) liga **escritórios** entre si. O **Magic Transit** recebe, no lugar da empresa, **tudo o que chega aos IPs dela**, filtra ataques e devolve o que é bom. Ambos são só do **Enterprise**.

> [!analogia] A transportadora e a triagem
>
> Uma rede de lojas tinha um caminhão próprio **entre cada par** de lojas. Agora cada loja entrega à **transportadora**, que leva a qualquer outra. Isso é o WAN. E a triagem dos Correios, que recebe **toda a correspondência do bairro** e tira o que é perigoso antes de entregar, é o Magic Transit.

```animacao
transportadora-das-lojas-cloudflare
```

## Qual é qual

| | Cloudflare WAN | Magic Transit |
| --- | --- | --- |
| Liga | Escritórios, data centers e nuvens | A internet ao seu data center |
| Substitui | Linhas dedicadas caras (MPLS) e VPN entre filiais | Equipamento de defesa contra DDoS |
| Tráfego | Interno | Vindo do público |
| Precisa de IP próprio | Não | Um bloco `/24`, ou IPs alugados da Cloudflare |

## Por que não ligar tudo com tudo

Com caminhos diretos, cada escritório novo precisa de uma ligação com **todos** os outros. Com um centro no meio, precisa de uma:

```js ligacoes.mjs
console.log("locais | direto entre todos | pela rede do meio");
for (const n of [3, 10, 50]) {
  console.log(String(n).padStart(6), "|", String((n * (n - 1)) / 2).padStart(19), "|", String(n).padStart(17));
}
```

O resultado:

```text saída
locais | direto entre todos | pela rede do meio
     3 |                   3 |                 3
    10 |                  45 |                10
    50 |                1225 |                50
```

Cada ligação direta é um túnel para configurar, vigiar e consertar.

## Como o Magic Transit fica na frente

A internet acha os caminhos por **anúncios**. Cada rede anuncia ao mundo: "os IPs tal ficam comigo", num sistema chamado **BGP**. No Magic Transit, quem anuncia o seu bloco é a **Cloudflare**, em todas as cidades dela.

Quando dois anúncios servem, os roteadores escolhem o **mais específico**, com o número maior depois da barra:

```js rota.mjs
const paraNumero = (ip) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);
const contem = (faixa, ip) => {
  const [base, bits] = faixa.split("/");
  const tam = 2 ** (32 - bits);
  return Math.floor(paraNumero(base) / tam) === Math.floor(paraNumero(ip) / tam);
};
const caminho = (anuncios, ip) =>
  anuncios.filter((a) => contem(a.faixa, ip)).sort((a, b) => b.faixa.split("/")[1] - a.faixa.split("/")[1])[0]?.quem;

const antes = [{ faixa: "203.0.112.0/22", quem: "operadora da empresa" }];
const depois = [...antes, { faixa: "203.0.113.0/24", quem: "Cloudflare" }];
console.log("antes: ", caminho(antes, "203.0.113.50"));
console.log("depois:", caminho(depois, "203.0.113.50"));
console.log("vizinho que não foi anunciado:", caminho(depois, "203.0.112.9"));
```

O resultado:

```text saída
antes:  operadora da empresa
depois: Cloudflare
vizinho que não foi anunciado: operadora da empresa
```

O ataque passa a bater na rede da Cloudflare. Ela filtra e manda o tráfego limpo para a empresa por um **túnel entre roteadores** (GRE ou IPsec) ou por uma ligação física.

**Um pacote com Magic Transit**

```fluxo
Alguém envia um pacote para um IP da empresa
O anúncio leva o pacote à cidade mais próxima da Cloudflare
As regras de rede descartam o que é ataque
O pacote bom segue por um túnel até o data center
A resposta volta direto pela operadora, ou pela Cloudflare
```

## As portas de entrada do WAN

Cada local pode entrar de um jeito, conforme o que já existe lá:

- o roteador ou firewall da empresa, por **IPsec** ou **GRE**;
- o **Cloudflare One Appliance**, uma caixa ou máquina virtual que se configura sozinha;
- uma ligação física, o **CNI** (*Cloudflare Network Interconnect*);
- o [Mesh](/conceitos/cloudflare-mesh) e o [Tunnel](/conceitos/cloudflare-tunnel), para os lugares pequenos.

Uma vez dentro, as regras de [Zero Trust](/conceitos/zero-trust-com-a-cloudflare) valem para todos.

## Isso é para mim?

```ramos
De que tamanho é o problema?
Escolha a menor ferramenta que resolve
Um site ou uma API -> proxy laranja, sem nada disso
Alguns servidores e uma equipe -> Tunnel e Mesh
Escritório com dezenas de aparelhos sem cliente -> nó do Mesh com rota
Dezenas de filiais com roteador próprio -> Cloudflare WAN
Bloco de IPs público com serviços variados -> Magic Transit
```

> [!nao] Tudo aqui veio da documentação
>
> São produtos de contrato, com projeto e equipe da Cloudflare junto. Os textos oficiais foram lidos em dezembro de 2026. Os programas acima mostram só as **contas** por trás da ideia.

> [!atencao] Depois da mudança, o caminho de volta
>
> Se a resposta sai direto pela operadora e a entrada veio pela Cloudflare, um firewall que confere "eu vi essa conversa começar?" pode estranhar e derrubar. É o ponto mais delicado dessa migração, e deve ser ensaiado numa faixa pequena.
