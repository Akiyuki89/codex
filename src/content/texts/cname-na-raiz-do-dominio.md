> [!definicao]
>
> **CNAME flattening**, ou achatamento, é quando a Cloudflare segue o apelido até o fim e responde direto com o **endereço numérico**. Isso permite usar `CNAME` na **raiz** do domínio, o `exemplo.com.br` sem nada na frente.

> [!analogia] O colega que já foi perguntar
>
> Você pergunta: "cadê a Bia?". O colega comum diz: "pergunte ao Caio". O Caio diz: "pergunte à recepção". O colega **prestativo** faz esse caminho por você e volta dizendo: "sala 12".

```animacao
colega-prestativo-cloudflare
```

## O problema

Muitas plataformas dão um **nome** para você apontar:

```text pedido da plataforma
Aponte o seu domínio para: minha-loja.plataforma.example
```

Com `www` funciona: é um subdomínio, e aceita `CNAME`. Com `exemplo.com.br`, a regra do DNS diz não.

O motivo é que a raiz sempre tem outros registros obrigatórios, como os `NS` e o `SOA`. E um nome com `CNAME` não pode ter mais nada, porque ele diz "tudo sobre mim está em outro lugar".

## O que os outros provedores sugerem

| Saída antiga | O defeito |
| --- | --- |
| Copiar o número do serviço em um registro `A` | O serviço muda de número e o site cai |
| Usar só `www` | Quem digita sem `www` não chega |
| Registro `ALIAS` ou `ANAME` | Só existe em alguns provedores |

## Como a Cloudflare faz

Você cria um `CNAME` com o nome `@`. Quando alguém pergunta:

**Quem é exemplo.com.br?**

```fluxo
A Cloudflare vê que a raiz é apelido de minha-loja.plataforma.example
Ela mesma pergunta por esse nome
Se for outro apelido, segue adiante
Chega a um número
Responde com o número, como se fosse um registro A
```

Quem perguntou nem fica sabendo do apelido.

## Um achatador de brinquedo

A ideia cabe em poucas linhas. Este programa é uma imitação, com uma agenda inventada:

```js achatar.js
const agenda = {
  "exemplo.com.br": { tipo: "CNAME", valor: "minha-loja.plataforma.example" },
  "minha-loja.plataforma.example": { tipo: "CNAME", valor: "servidor7.plataforma.example" },
  "servidor7.plataforma.example": { tipo: "A", valor: "192.0.2.70" },
};

function achatar(nome, passos = []) {
  const r = agenda[nome];
  if (!r) return { resposta: "sem endereço", passos };
  if (r.tipo === "A") return { resposta: r.valor, passos };
  return achatar(r.valor, [...passos, r.valor]);
}

const { resposta, passos } = achatar("exemplo.com.br");
console.log("caminho feito pela Cloudflare:", passos.join(" → "));
console.log("resposta ao visitante:", resposta);
```

```bash
node achatar.js
```

```text saída
caminho feito pela Cloudflare: minha-loja.plataforma.example → servidor7.plataforma.example
resposta ao visitante: 192.0.2.70
```

## Onde vale

| Caso | Achata? |
| --- | --- |
| Raiz do domínio | Sim, sempre, em todos os planos |
| Qualquer nome na nuvem laranja | Sim. A resposta já é um endereço da Cloudflare |
| Subdomínio na nuvem cinza | Só se você ligar, com plano pago |

Nos planos pagos, o botão fica em **DNS**, **Settings**, **CNAME flattening for all CNAME records**. Também dá para ligar registro por registro.

## Quando atrapalha

Certos serviços pedem um `CNAME` só para **verificar** que o domínio é seu: eles querem ver o apelido, e não o número. Com o achatamento ligado para tudo, a verificação falha. Deixe esses registros cinza e sem achatar.

> [!nao] Colocar CNAME na raiz e perder o e-mail
>
> Em provedores que "deixam" criar o CNAME puro na raiz, os registros `MX` somem da resposta. Na Cloudflare, o achatamento convive com `MX` e `TXT`.

> [!atencao] Resposta vazia não é demora
>
> Se o destino do apelido não existe, o achatamento devolve **nada**, sem erro. Parece propagação lenta. Pergunte pelo destino com `dig +short minha-loja.plataforma.example`: se ele estiver vazio, o defeito está lá.
