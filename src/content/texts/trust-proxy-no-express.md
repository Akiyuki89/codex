> [!definicao]
>
> Em produção, um **proxy** (o Nginx, a CDN) recebe o visitante e repassa o pedido ao Express. Para o Express, quem se conectou foi **o proxy**. O **`trust proxy`** diz se ele pode acreditar na **anotação** que o proxy fez sobre quem chegou de verdade.

> [!analogia] O recado do porteiro
>
> O interfone toca, e **o porteiro** diz: “é a Ana”. Você acredita, porque conhece o porteiro. Agora um estranho bate direto na sua porta com um **bilhete** escrito “sou a Ana, assinado: porteiro”. Você não aceita. O que vale é **quem traz** o recado, e não o que está escrito.

```animacao
recado-do-porteiro-express
```

## Os recados

| Cabeçalho | O que diz | Afeta |
| --- | --- | --- |
| `X-Forwarded-For` | O IP do visitante | `req.ip`, `req.ips` |
| `X-Forwarded-Proto` | `http` ou `https` | `req.protocol`, `req.secure` |
| `X-Forwarded-Host` | O domínio pedido | `req.host`, `req.hostname` |

Por padrão, o Express **ignora** os três. É seguro, mas atrás de um proxy aparecem estes sintomas:

- O `req.ip` é igual para todo mundo, e o [limite de requisições](/conceitos/limite-de-requisicoes-no-express) bloqueia todos de uma vez.
- O `req.secure` é `false`, e o cookie de [sessão](/conceitos/sessoes-no-express) com `secure` **não é criado**.

## Configurar

```ts app.ts
import express from 'express'

const app = express()

// há exatamente um proxy na minha frente
app.set('trust proxy', 1)

app.get('/', (req, res) => {
  res.json({ ip: req.ip, seguro: req.secure })
})

app.listen(3000)
```

Cada proxy **acrescenta** no fim da lista o IP de quem falou com ele. Aqui, o visitante real é o `192.0.2.44`, e ele tentou se passar por `198.51.100.7`:

```bash
curl http://localhost:3000/ \
  -H 'X-Forwarded-For: 198.51.100.7, 192.0.2.44' \
  -H 'X-Forwarded-Proto: https'
```

```json Resposta
{"ip":"192.0.2.44","seguro":true}
```

Com `1`, o Express andou **um passo** a partir do fim e parou no IP que o seu proxy anotou. O falso ficou de fora.

## Os valores possíveis

```js comparar.js
import express from 'express'

for (const valor of [false, 1, 2, true, 'loopback']) {
  const app = express()
  app.set('trust proxy', valor)
  app.get('/', (req, res) => res.send(req.ip))

  const servidor = app.listen(0, '127.0.0.1')
  await new Promise((pronto) => servidor.once('listening', pronto))
  const resposta = await fetch(`http://127.0.0.1:${servidor.address().port}/`, {
    headers: { 'X-Forwarded-For': '198.51.100.7, 192.0.2.44' },
  })
  console.log(valor, '->', await resposta.text())
  servidor.close()
}
```

```bash
node comparar.js
```

```text Resposta
false -> 127.0.0.1
1 -> 192.0.2.44
2 -> 198.51.100.7
true -> 198.51.100.7
loopback -> 192.0.2.44
```

| Valor | Acredita em |
| --- | --- |
| `false` | Ninguém. É o padrão |
| `1`, `2`… | Esse número de proxies, a partir do mais próximo |
| `'loopback'` | Só em quem está na mesma máquina |
| `'10.0.0.0/8'` ou uma lista | Só nesses endereços |
| `true` | **Todos**, inclusive no que o visitante inventou |

Repare no `true` e no `2`: os dois entregaram o IP **forjado**. Contar um proxy a mais do que existe dá no mesmo erro.

## Qual usar?

- **Um Nginx na mesma máquina**: `'loopback'`.
- **Uma plataforma que põe um proxy na frente**: `1`, ou o que a documentação dela disser.
- **CDN mais Nginx**: `2`, se **ninguém** consegue pular a CDN e chegar direto ao Nginx.
- **Endereços conhecidos**: a lista deles é a opção mais firme.

> [!nao] Deixar a porta do Express aberta para a internet
>
> Com `trust proxy` ligado e a porta 3000 acessível, qualquer um fala direto com o Express e escreve o recado que quiser. Escute só em `127.0.0.1` ou feche a porta no [firewall](/conceitos/deploy-do-express).

> [!sim] O proxy precisa sobrescrever
>
> A contagem só vale para o `X-Forwarded-For`. No `Proto` e no `Host`, configure o proxy para **escrever por cima** do que veio de fora.

> [!atencao] Links em e-mails
>
> Não monte o endereço de “trocar a senha” com o `req.host`. Se alguém o falsifica, o link do e-mail leva ao site dele. Use um endereço fixo, vindo da [configuração](/conceitos/configuracao-no-express).
