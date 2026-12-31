> [!definicao]
>
> Sair da Cloudflare é possível e não prende ninguém. O cuidado é que ela costuma fazer **mais coisas do que você lembra**: DNS, certificado, cache, proteção, redirecionamentos. Esta receita acha todas, prepara substitutas e faz a troca sem queda.

> [!analogia] Entregar o apartamento alugado
>
> Ninguém devolve a chave e **depois** procura onde morar. Primeiro vem a casa nova, com água e luz ligadas. Aí a mudança, a carta para trocar o endereço, uma última volta pelos cômodos. A chave é a **última** coisa. E a multa, você leu no contrato antes.

```animacao
entregar-o-apartamento-cloudflare
```

## O que ela faz por você hoje

| Hoje na Cloudflare | Fora dela, você precisa de |
| --- | --- |
| Certificado da borda | Let's Encrypt no servidor |
| Certificado de origem | Trocar: o navegador **não aceita** esse certificado |
| Cache e compressão | Outra CDN, ou ajuste no Nginx |
| WAF e limite de pedidos | Módulo no servidor ou serviço da hospedagem |
| Regras de redirecionamento | Reescrever no Nginx ou no programa |
| CNAME na raiz | Um DNS que faça o mesmo (ALIAS, ANAME) ou o IP |
| Email Routing | Outro serviço de e-mail, com outro MX |
| Workers, KV, D1, R2 | Outro lugar para o código **e para os dados** |

A última linha é a que mais demora. Quem usa Workers a fundo está fazendo uma [migração de sistema](/conceitos/migrar-da-vercel-ou-netlify-para-cloudflare) ao contrário, e não uma troca de DNS.

## Compare as duas listas de DNS

Exporte o DNS da Cloudflare e o do provedor novo, e deixe um programa procurar a diferença. Aqui, duas zonas inventadas, com três erros comuns:

```text cloudflare.txt
exemplo.com.br.          300  IN  A      203.0.113.10
www.exemplo.com.br.      300  IN  CNAME  exemplo.com.br.
exemplo.com.br.          300  IN  MX     10 mail.exemplo.com.br.
exemplo.com.br.          300  IN  TXT    "v=spf1 mx -all"
_dmarc.exemplo.com.br.   300  IN  TXT    "v=DMARC1; p=reject"
api.exemplo.com.br.      300  IN  A      203.0.113.20
```

```text novo.txt
exemplo.com.br.          3600 IN  A      203.0.113.10
www.exemplo.com.br.      3600 IN  CNAME  exemplo.com.br.
exemplo.com.br.          3600 IN  MX     10 mail.exemplo.com.br.
exemplo.com.br.          3600 IN  TXT    "v=spf1 mx -all"
api.exemplo.com.br.      3600 IN  A      203.0.113.2
www.exemplo.com.br.exemplo.com.br. 3600 IN CNAME exemplo.com.br.
```

```js compara.mjs
import { readFileSync } from "node:fs";

const ler = (arquivo) => {
  const zona = new Map();
  for (const linha of readFileSync(arquivo, "utf8").split("\n")) {
    const m = linha.match(/^(\S+)\s+\d+\s+IN\s+(\S+)\s+(.+)$/); // ignora a validade
    if (!m) continue;
    const chave = `${m[2].padEnd(6)}${m[1]}`;
    zona.set(chave, [...(zona.get(chave) ?? []), m[3].trim()].sort());
  }
  return zona;
};
const [velha, nova] = process.argv.slice(2).map(ler);
let problemas = 0;
for (const nome of new Set([...velha.keys(), ...nova.keys()])) {
  const [a, b] = [velha.get(nome), nova.get(nome)].map((v) => v?.join(" | "));
  if (a === b) continue;
  problemas++;
  if (!b) console.log("FALTA    ", nome, "->", a);
  else if (!a) console.log("SOBRA    ", nome, "->", b);
  else console.log("DIFERENTE", nome, "->", a, "virou", b);
}
console.log(problemas ? `${problemas} diferenças: não troque ainda` : "iguais: pode trocar");
```

```text as três diferenças
FALTA     TXT   _dmarc.exemplo.com.br. -> "v=DMARC1; p=reject"
DIFERENTE A     api.exemplo.com.br. -> 203.0.113.20 virou 203.0.113.2
SOBRA     CNAME www.exemplo.com.br.exemplo.com.br. -> exemplo.com.br.
3 diferenças: não troque ainda
```

Um registro esquecido, um IP com um número a menos e um nome repetido, porque o provedor acrescentou o domínio sozinho. Nenhum deles aparece olhando por cima.

## A ordem da saída

**De trás para a frente**

```fluxo
Prepare as substitutas: certificado, cache, proteção
Teste a origem direto, com curl --resolve
Desligue o DNSSEC e apague o DS no registrador
Baixe a validade dos registros para 5 minutos
Ponha a nuvem cinza e observe por um dia
Troque os nameservers no registrador
Espere, confira e só então remova o domínio
```

A nuvem cinza é o ensaio. O DNS continua na Cloudflare, e o tráfego já vai direto. Deu problema? Um clique volta.

O DNSSEC merece paciência. Com o DS antigo no registrador e nameservers novos, o domínio **some** para boa parte da internet. Apague o DS e espere pelo menos um dia.

## Antes de clicar em remover

Pela documentação de dezembro de 2026, remover o domínio **cancela as assinaturas dele, sem devolução**. Antes:

- cancele os extras pagos e apague os trabalhos de Logpush;
- se o domínio foi **registrado** na Cloudflare, transfira-o a outro registrador primeiro, ou desligue a renovação;
- baixe o que está no R2, no D1 e no KV;
- guarde os relatórios que quiser consultar depois.

O botão fica em **Overview, Advanced Actions, Remove from Cloudflare**. Remover o domínio não apaga a conta nem para a cobrança dos Workers: veja **Billing**.

> [!nao] Apague os tokens também
>
> Chaves de API, integrações do GitHub e túneis continuam valendo na conta, mesmo sem o domínio. Revogue tudo e passe a chave geral. Um token esquecido é uma porta de uma casa em que você não mora mais.

> [!atencao] A chave é a última coisa
>
> Casa nova pronta, listas iguais, DNSSEC desligado, nameservers trocados. E só depois, com calma, remova.
