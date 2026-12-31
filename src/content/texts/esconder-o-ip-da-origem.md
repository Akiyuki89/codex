> [!definicao]
>
> A **origem** é o seu servidor. Com a nuvem laranja, o mundo vê os endereços da Cloudflare, e não o dele. Mas, se alguém **descobre o IP verdadeiro**, conversa direto com a máquina e **pula** todas as proteções. Esconder o IP é o começo; o que resolve é a máquina **recusar** quem não veio pela borda.

> [!analogia] O telefone do dono
>
> A empresa tem uma central que filtra trotes. Só que o número do celular do dono está num **cartão de visita de dez anos atrás**. Quem acha o cartão liga direto. Trocar de número ajuda. E programar o aparelho para **só atender a central** resolve de vez.

```animacao
celular-do-dono-cloudflare
```

## Por onde ele vaza

| Vazamento | Exemplo | O que fazer |
| --- | --- | --- |
| Histórico de DNS | Sites que guardam registros antigos | Trocar o IP depois da mudança |
| Subdomínio com nuvem cinza | `ftp.exemplo.com.br` no mesmo servidor | Laranja, ou outra máquina |
| E-mail | O site manda e-mail da própria máquina | Usar um serviço de envio |
| Registro de texto | O `SPF` lista `ip4:` do servidor web | Tirar o IP do SPF |
| Certificado na porta 443 | Um varredor visita todos os IPs e lê os nomes | Recusar quem não é a borda |
| Página de erro ou de diagnóstico | `phpinfo` mostra o IP | Apagar |

Este conferidor lê os registros da **sua própria** zona, exportada do painel, e aponta o que entrega o IP:

```js vazamentos.mjs
const ORIGEM = "203.0.113.50";
const zona = [
  { tipo: "A", nome: "exemplo.com.br", valor: "203.0.113.50", proxy: true },
  { tipo: "A", nome: "www", valor: "203.0.113.50", proxy: true },
  { tipo: "A", nome: "ftp", valor: "203.0.113.50", proxy: false },
  { tipo: "MX", nome: "exemplo.com.br", valor: "ftp.exemplo.com.br", proxy: false },
  { tipo: "TXT", nome: "exemplo.com.br", valor: "v=spf1 ip4:203.0.113.50 -all", proxy: false },
  { tipo: "A", nome: "banco", valor: "198.51.100.8", proxy: false },
];
const cinzas = zona.filter((r) => r.tipo === "A" && !r.proxy && r.valor === ORIGEM).map((r) => r.nome);
for (const r of zona) {
  const direto = !r.proxy && r.valor.includes(ORIGEM);
  const porNome = r.tipo === "MX" && cinzas.some((n) => r.valor.startsWith(n + "."));
  if (direto || porNome) console.log(`${r.tipo.padEnd(3)} ${r.nome.padEnd(15)} entrega o IP`);
}
```

O resultado:

```text saída
A   ftp             entrega o IP
MX  exemplo.com.br  entrega o IP
TXT exemplo.com.br  entrega o IP
```

Um único registro cinza esquecido desfaz todos os laranjas.

## Trancar, em ordem de força

| Jeito | Força | Trabalho |
| --- | --- | --- |
| Firewall só para os [IPs da Cloudflare](/conceitos/so-a-cloudflare-chega-na-origem) | Média | Atualizar a lista |
| Certificado conferido pela origem (*Authenticated Origin Pulls*) | Boa | Configurar o servidor web |
| [Cloudflare Tunnel](/conceitos/cloudflare-tunnel) | Muito boa | Instalar um programa; **nenhuma porta aberta** |

Um detalhe do primeiro: os IPs da Cloudflare são divididos entre **todos os clientes dela**. Outra pessoa pode apontar um domínio próprio para o seu IP e chegar por ali. Por isso ele fica mais forte junto com o certificado, de preferência um **só seu** na conferência.

## A regra na prática

Uma imitação do servidor que só atende quem mostra a prova combinada:

```js origem.mjs
import http from "node:http";
http.createServer((req, res) => {
  if (req.headers["x-prova-da-borda"] !== process.env.PROVA) {
    return res.writeHead(403).end("só pela borda\n");
  }
  res.end("pedido atendido\n");
}).listen(4905, "127.0.0.1");
```

```text direto e pela borda
só pela borda
pedido atendido
```

Na Cloudflare, uma regra de cabeçalho acrescenta essa linha em cada pedido. É melhor que nada e pior que certificado: o segredo viaja junto, então só faz sentido com HTTPS até a origem.

## A ordem certa

**Do exposto ao trancado**

```fluxo
Deixe todos os registros do site com nuvem laranja
Mova o e-mail para fora da máquina
Feche o firewall para quem não é a borda, ou instale o Tunnel
Troque o IP do servidor
Confira de outra rede que o IP não responde mais
```

Trocar o IP **antes** de fechar os vazamentos é inútil: o número novo vaza pelo mesmo buraco.

> [!nao] O que sobra cinza
>
> SSH e banco de dados não passam pelo proxy comum. Em vez de deixar um nome cinza com a porta aberta, use o [Tunnel para SSH e banco](/conceitos/ssh-e-banco-pelo-tunnel).

> [!atencao] Segredo não é fechadura
>
> Um IPv4 tem só 4 bilhões de combinações, e há serviços que varrem todas. Conte que o seu **será encontrado**. Se a máquina responde a qualquer um na porta 443, é questão de tempo.
