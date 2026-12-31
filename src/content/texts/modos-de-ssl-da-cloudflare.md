> [!definicao]
>
> O **modo de criptografia** diz como a Cloudflare se conecta à sua origem: sem proteção (**Flexible**), com proteção sem conferir (**Full**) ou com proteção **conferida** (**Full (strict)**).

> [!analogia] O motoboy e a portaria
>
> *Flexible*: ele entrega o envelope **aberto**. *Full*: entrega lacrado a **quem estiver na porta**, sem pedir nome. *Full (strict)*: entrega lacrado e **confere o documento** de quem recebe.

```animacao
motoboy-confere-documento-cloudflare
```

## Os cinco modos

| Modo | Visitante até a Cloudflare | Cloudflare até a origem | Confere o certificado? |
| --- | --- | --- | --- |
| **Off** | Aberto | Aberto | Não |
| **Flexible** | Protegido | **Aberto** | Não |
| **Full** | Protegido | Protegido | **Não** |
| **Full (strict)** | Protegido | Protegido | Sim |
| **Strict (SSL-Only Origin Pull)** | Qualquer | Sempre protegido | Sim. Só Enterprise |

Um detalhe: nos modos Full, se o visitante chega por `http`, a Cloudflare também usa `http` com a origem. Por isso a dupla certa é Full (strict) **mais** [Sempre HTTPS](/conceitos/sempre-https-e-hsts).

## Por que "conferir" importa

Um certificado **autoassinado** é um crachá que você imprimiu em casa. Lacra o envelope, e não prova quem você é. Veja o que acontece quando alguém confere:

```js origem.js
import https from "node:https";
import { readFileSync } from "node:fs";

const certificado = { key: readFileSync("k.pem"), cert: readFileSync("c.pem") }; // autoassinado
https.createServer(certificado, (q, r) => r.end("oi da origem\n")).listen(4321, "127.0.0.1");
```

O `--resolve` diz ao curl que `exemplo.com.br` fica nesta máquina. O `-k` significa "não confira", que é o papel do modo Full:

```bash
curl -k --resolve exemplo.com.br:4321:127.0.0.1 https://exemplo.com.br:4321
```

```text saída
oi da origem
```

Sem o `-k`, ele confere, como o Full (strict):

```bash
curl --resolve exemplo.com.br:4321:127.0.0.1 https://exemplo.com.br:4321
```

```text saída
curl: (60) SSL certificate OpenSSL verify result: self-signed certificate (18)
```

No modo Full, um golpista no caminho entre a Cloudflare e você pode apresentar **qualquer** crachá e ler tudo. No strict, ele é recusado, e o visitante vê o erro **526**.

## O que a origem precisa ter para o strict

- [ ] Porta 443 aberta
- [ ] Certificado dentro da validade
- [ ] Emitido por uma autoridade conhecida, ou pela **Cloudflare Origin CA**, que é grátis
- [ ] Com o nome certo: `exemplo.com.br`, e `www` se usar

O jeito mais curto de cumprir a lista está em [Certificado de origem](/conceitos/certificado-de-origem).

## O modo automático

Zonas novas começam com o **Automatic SSL/TLS**. A Cloudflare visita os seus endereços de tempos em tempos, em geral uma vez por mês, e testa se dá para subir de nível. Se dá, muda aos poucos: 1% do tráfego, 10%, 50%, 100%.

- Ele **sobe**, e nunca desce por conta própria.
- Usa o nível do endereço mais fraco. Um subdomínio velho segura todos.
- Se o seu certificado vencer depois, o site quebra. Cuidar da validade é com você.

Quer decidir você? Em **SSL/TLS**, **Overview**, selecione **Configure** e escolha em *Custom*.

## Qual escolher

```ramos
Tenho certificado no servidor?
Sim, válido -> Full (strict)
Não, mas posso instalar -> Crie um certificado de origem e use Full (strict)
Só um autoassinado -> Troque pelo de origem. Full, só até lá
Não consigo instalar nada -> Mude de hospedagem, ou use o Tunnel
```

> [!nao] Trocar o modo com o site cheio, sem testar
>
> Teste antes com `curl --resolve exemplo.com.br:443:IP-DO-SERVIDOR https://exemplo.com.br`. Se esse comando não reclamar, o strict vai funcionar. A exceção é o certificado de origem, que só a Cloudflare aceita.

> [!atencao] Dá para ter um modo por endereço
>
> Um subdomínio velho não precisa segurar o resto. Uma [Configuration Rule](/conceitos/configuration-rules) muda o modo só naquele nome, enquanto você o conserta.
