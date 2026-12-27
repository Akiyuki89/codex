> [!definicao]
>
> Um **proxy reverso** é um programa que fica entre a internet e o seu servidor. Ele recebe o visitante, resolve o HTTPS e passa o pedido adiante. A documentação do Fastify recomenda **fortemente** usar um, em vez de expor o Node direto.

> [!analogia] A recepcionista do prédio
>
> O visitante fala com a **recepcionista**. Ela confere, abre a porta e leva o recado à sala certa. Lá dentro, porém, quem bate é sempre ela. Para saber quem está no saguão, você lê o **bilhete** que ela traz. E só vale o bilhete dela: um papel deixado por um estranho não prova nada.

```animacao
recepcionista-do-predio-fastify
```

## Um exemplo com nginx

```nginx
server {
  listen 443 ssl;
  server_name padaria.example;
  ssl_certificate     /etc/ssl/padaria/fullchain.pem;
  ssl_certificate_key /etc/ssl/padaria/privkey.pem;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade           $http_upgrade;
    proxy_set_header Connection        $connection_upgrade;
  }
}
```

As linhas `X-Forwarded` são o bilhete: quem visitou e por qual protocolo. As duas últimas deixam passar [WebSocket](/conceitos/websocket-no-fastify). A variável `$connection_upgrade` precisa de um bloco `map`, explicado em [nginx como proxy reverso](/conceitos/nginx-como-proxy-reverso).

## Ler o bilhete

Por padrão, o Fastify **ignora** esses cabeçalhos. Com o `trustProxy`, ele os lê, mas só se vierem de quem você disser:

```ts servidor.ts
import Fastify from 'fastify'

const visitar = async (opcoes: object, remoteAddress: string) => {
  const app = Fastify(opcoes)
  app.get('/', async (request) => `${request.ip} por ${request.protocol}`)
  const { body } = await app.inject({
    url: '/',
    remoteAddress,
    headers: { 'x-forwarded-for': '200.1.2.3', 'x-forwarded-proto': 'https' },
  })
  return body
}

console.log('sem a opção:          ', await visitar({}, '10.0.0.5'))
console.log('vindo do proxy:       ', await visitar({ trustProxy: '10.0.0.0/8' }, '10.0.0.5'))
console.log('estranho com bilhete: ', await visitar({ trustProxy: '10.0.0.0/8' }, '8.8.8.8'))
```

```bash
node servidor.ts
```

```text
sem a opção:           10.0.0.5 por http
vindo do proxy:        200.1.2.3 por https
estranho com bilhete:  8.8.8.8 por http
```

No terceiro caso, alguém chegou direto ao Node com um bilhete forjado, e o Fastify usou o endereço real da conexão.

Três coisas dependem disso: o [limite de requisições](/conceitos/limite-de-requisicoes-no-fastify) por IP, o [cookie seguro](/conceitos/cookies-e-sessoes-no-fastify), que precisa saber que a visita é HTTPS, e o endereço no log.

## Que valor usar

| Situação | `trustProxy` |
| --- | --- |
| Proxy na mesma máquina | `'loopback'` |
| Proxy numa rede interna conhecida | `'10.0.0.0/8'`, a faixa da rede |
| Vários | `['loopback', '10.0.0.0/8']` |
| Hospedagem que só deixa chegar pelo proxy dela | `true` |

> [!nao] O valor true
>
> Com `true`, o Fastify acredita em **toda** a corrente de endereços e fica com o primeiro, que o visitante pode inventar. Só use se for impossível chegar ao Node por outro caminho e se o proxy apagar o cabeçalho que veio de fora.

Tutoriais antigos mostram um número, como `trustProxy: 1`. Isso foi **desativado** no Fastify 5: contar saltos não confere quem está do outro lado.

## Vários processos

Um processo Node usa, no geral, um núcleo da máquina. O proxy distribui entre vários:

```nginx
upstream padaria {
  server 127.0.0.1:3000;
  server 127.0.0.1:3001;
}
```

Troque o `proxy_pass` para `http://padaria`. A partir daí, nada que importa pode ficar só na memória de um processo: sessão, contagem de limite, avisos.

> [!sim] O Fastify também sabe ser o proxy
>
> O **@fastify/http-proxy** repassa pedidos para outros serviços. Serve de porta única para várias APIs, com o login conferido num só lugar: `app.register(proxy, { upstream: 'http://pedidos.interno:3000', prefix: '/pedidos', preHandler })`.

> [!atencao] Você talvez já tenha um
>
> Render, Railway, Fly.io, Cloud Run e as outras hospedagens de aplicação já põem um proxy na frente, com HTTPS pronto. Nesse caso, não instale nginx. Só acerte o `trustProxy`.
