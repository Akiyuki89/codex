> [!definicao]
>
> **Preparar a API** é tirar dela tudo o que só existe no seu computador: a porta fixa, o endereço fixo e a versão do Node "que está aí".

> [!analogia] A banda no palco dos outros
>
> Em casa, a banda sabe onde fica cada tomada. No festival, quem manda é o palco: "**toquem no canal 7**". Banda que só sabe usar o canal 3 toca para ninguém ouvir.

```animacao
banda-no-palco-deploys
```

## 1. Porta e endereço vêm de fora

```js api/index.js
import app from "./app.js";

const porta = process.env.PORT ?? 3000;
const host = process.env.HOST ?? "0.0.0.0";

const servidor = app.listen(porta, host, (erro) => {
  if (erro) throw erro;
  console.log(`API ouvindo em http://${host}:${porta}`);
});

process.on("SIGTERM", () => {
  console.log("Recebi SIGTERM, encerrando.");
  servidor.close(() => process.exit(0));
});
```

- `process.env.PORT` é o canal que o palco escolheu. Sem ele, a API usa a 3000 em casa.
- `0.0.0.0` quer dizer "aceito visita de qualquer lado". `127.0.0.1` quer dizer "só de mim mesmo".
- `SIGTERM` é o aviso "vou desligar você". A API termina o que está fazendo e sai.

Rodando com uma porta escolhida por fora:

```bash
PORT=4310 node index.js
```

```text
API ouvindo em http://0.0.0.0:4310
```

## 2. O erro que sai calado

No **Express 5**, quando a porta já está ocupada, o erro chega como argumento do callback do `listen`. Sem a linha `if (erro) throw erro`, o programa escreve "API ouvindo" e **termina com sucesso**, sem atender ninguém. Com a linha, a causa aparece:

```text
Error: listen EADDRINUSE: address already in use 0.0.0.0:4312
```

## 3. O package.json diz como ligar

```json api/package.json
{
  "name": "recados-api",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": "24.x" },
  "scripts": {
    "dev": "node --watch index.js",
    "start": "node index.js"
  },
  "dependencies": {
    "cors": "^2.8.6",
    "express": "^5.3.0"
  }
}
```

| Campo | Para que serve no deploy |
| --- | --- |
| `engines.node` | Diz a versão do Node. Sem ele, cada plataforma usa a sua |
| `scripts.start` | O comando que liga a API em produção |
| `dependencies` | O que é instalado lá. O que está só em `devDependencies` costuma ficar de fora |

## 4. Uma rota de saúde

A rota `/saude` responde `{"ok":true}` sem tocar no banco. Plataformas e robôs de monitoramento batem nela para saber se a API está viva.

## 5. O que vai e o que não vai para o Git

```text .gitignore
node_modules
dist
.env
```

O `package-lock.json` **vai**. Ele grava a versão exata de cada pacote, e a plataforma instala igual ao seu computador.

> [!sim] Simule antes
>
> Rode `PORT=8080 npm start`. Se abrir na 8080, a API já aceita ordens de fora.

> [!nao] `app.listen(3000)` cravado
>
> A plataforma bate na porta que ela escolheu, ninguém atende, e o painel diz que o app não respondeu.

> [!atencao] Maiúscula importa lá
>
> Windows e Mac costumam aceitar `./Rotas.js` quando o arquivo é `rotas.js`. Linux, não. O sintoma é "Cannot find module" só depois do deploy.
