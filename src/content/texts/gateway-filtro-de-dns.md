> [!definicao]
>
> O **Cloudflare Gateway** decide **o que os aparelhos da empresa podem acessar** na internet. A primeira camada é o **filtro de DNS**: quando alguém pergunta o endereço de um site perigoso, a resposta é uma recusa. Sem endereço, **não há conexão**.

> [!analogia] A telefonista do hotel
>
> Para ligar para fora, o hóspede pede a ligação à telefonista. Ela conhece a lista de **números de golpe** e avisa: "esse eu não completo". Ela não escuta as conversas. Só sabe **para quem** você quis ligar.

```animacao
telefonista-do-hotel-cloudflare
```

## Por que começar pelo DNS

- Todo programa pergunta um nome antes de conectar, e não só o navegador.
- Basta trocar o DNS do roteador para proteger o escritório inteiro.
- Não mexe na criptografia nem pede certificado nos aparelhos.
- Está no plano Free do [Zero Trust](/conceitos/zero-trust-com-a-cloudflare).

## Um servidor de DNS com filtro

O programa abaixo fala o protocolo DNS de verdade, na porta 5231 desta máquina. Ele tem uma lista de categorias inventada:

```js filtro.mjs
import dgram from "node:dgram";
const categorias = { "banco-falso.exemplo": "phishing", "apostas.exemplo": "apostas", "loja.exemplo": "compras" };
const enderecos = { "loja.exemplo": "203.0.113.10", "banco-falso.exemplo": "203.0.113.66", "apostas.exemplo": "203.0.113.77" };
const politicas = [
  { nome: "libera o RH", se: (q) => q.nome === "apostas.exemplo" && q.grupo === "rh", acao: "allow" },
  { nome: "perigos", se: (q) => ["phishing", "malware"].includes(q.categoria), acao: "block" },
  { nome: "apostas", se: (q) => q.categoria === "apostas", acao: "block" },
];

const servidor = dgram.createSocket("udp4");
servidor.on("message", (msg, de) => {
  const partes = [];
  let i = 12;
  while (msg[i]) { partes.push(msg.toString("ascii", i + 1, i + 1 + msg[i])); i += msg[i] + 1; }
  const pergunta = msg.subarray(12, i + 5), nome = partes.join(".");
  const politica = politicas.find((p) => p.se({ nome, categoria: categorias[nome], grupo: "vendas" }));
  const codigo = politica?.acao === "block" ? 5 : enderecos[nome] ? 0 : 3;   // 5 = REFUSED, 3 = NXDOMAIN
  const cab = Buffer.from([msg[0], msg[1], 0x81, 0x80 | codigo, 0, 1, 0, codigo ? 0 : 1, 0, 0, 0, 0]);
  const resposta = codigo ? [] : [Buffer.from([0xc0, 12, 0, 1, 0, 1, 0, 0, 0, 60, 0, 4, ...enderecos[nome].split(".").map(Number)])];
  servidor.send(Buffer.concat([cab, pergunta, ...resposta]), de.port, de.address);
});
servidor.bind(5231, "127.0.0.1");
```

```text três perguntas feitas com o dig
loja.exemplo -> status: NOERROR 203.0.113.10
banco-falso.exemplo -> status: REFUSED 
apostas.exemplo -> status: REFUSED 
```

`REFUSED` é a mesma resposta que o Gateway dá quando a página de bloqueio está desligada. Com a página ligada, ele devolve o endereço de uma página da Cloudflare que explica o bloqueio.

## Montar uma regra

Uma regra tem três partes: **o que olhar**, **com o que comparar** e **o que fazer**. Exemplos da documentação de dezembro de 2026:

| Olhar | Valor | Ação |
| --- | --- | --- |
| Categorias de segurança | Todos os riscos | **Block** |
| Categorias de conteúdo | As que a empresa não quer | **Block** |
| Domínio na lista | Endereços da empresa | **Allow** |
| Domínio | `google.com` | **Safe Search** (busca sem conteúdo adulto) |
| Domínio | Um nome interno | **Override** (responde outro endereço) |

## Ligar os aparelhos ao filtro

| Jeito | Protege | Sabe quem é a pessoa |
| --- | --- | --- |
| Trocar o DNS do roteador (*DNS location*) | Todos naquele lugar | Não |
| [Cliente](/conceitos/cliente-da-cloudflare-nos-computadores) no aparelho | O aparelho, em qualquer lugar | **Sim** |

**O primeiro filtro em uma tarde**

```fluxo
Crie uma localização de DNS com o nome do escritório
Troque o DNS do roteador pelos endereços mostrados
Crie a regra que bloqueia os riscos de segurança
Teste com dig um domínio de teste da documentação
Olhe os logs por uma semana antes de bloquear mais coisa
```

## A ordem das regras

O número da regra importa: a de cima é lida antes, e a primeira que casar decide. Existe uma exceção que confunde. Regras que olham **o nome** são avaliadas antes de resolver; as que olham **o endereço encontrado**, depois. Um Block pelo nome vence um Allow pelo país do IP, mesmo que o Allow esteja no topo.

```ramos
O site certo foi bloqueado
Ache o motivo antes de liberar
A categoria está errada -> peça a revisão e crie um Allow para o nome
O nome é novo -> alguns filtros bloqueiam domínios recém-criados
Uma parte da página sumiu -> ela vem de outro domínio; veja o log
```

> [!nao] Comece pequeno
>
> Bloqueie primeiro só os **riscos de segurança**: golpes, vírus e comando de robôs. Quase ninguém reclama disso. Bloquear redes sociais e vídeos é uma decisão da chefia com a equipe, e não da ferramenta.

> [!atencao] O filtro de DNS tem porta lateral
>
> Quem digita o **IP** direto não faz pergunta nenhuma. Quem usa o DNS criptografado do próprio navegador pergunta a outro servidor. Para fechar essas saídas é preciso o cliente no aparelho e as regras de [rede e HTTP](/conceitos/gateway-filtro-de-rede-e-http).
