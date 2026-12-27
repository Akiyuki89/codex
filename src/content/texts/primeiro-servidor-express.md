> [!definicao]
>
> Um **servidor Express** é um arquivo JavaScript que o Node executa e **não termina**: ele abre uma **porta** (um número que identifica o programa na máquina) e fica esperando pedidos.

> [!analogia] A barraca de limonada
>
> Você monta a **mesa**, põe a **placa** com o número e **senta para esperar**. Enquanto ninguém aparece, nada acontece, mas a barraca está aberta. Quando alguém pede, você atende e volta a esperar. Se você levanta e vai embora, a barraca fecha para todos.

```animacao
barraca-de-limonada-express
```

## Antes de começar

Você precisa do [Node.js](/tecnologias/nodejs). O Express 5 pede a versão 18 ou mais nova. Os exemplos daqui rodam no Node 26:

```bash
node --version
```

```text Resposta
v26.13.0
```

## Criar o projeto

```bash
mkdir biblioteca
cd biblioteca
npm init -y
npm pkg set type=module
npm install express
```

- **`npm init -y`** cria o `package.json`, a ficha do projeto.
- **`npm pkg set type=module`** avisa que os arquivos usam `import`, o formato atual de [módulos](/conceitos/es-modules-no-node).
- **`npm install express`** baixa o Express para a pasta `node_modules`.

## Escrever o servidor

```js servidor.js
import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('A biblioteca está aberta')
})

app.listen(3000, (erro) => {
  if (erro) throw erro
  console.log('Biblioteca em http://localhost:3000')
})
```

A função recebe duas coisas:

- **`req`**, de *request*: o **pedido**. Tem endereço, dados e cabeçalhos.
- **`res`**, de *response*: a **resposta** que você vai montar e enviar.

## Ligar

```bash
node servidor.js
```

```text Terminal
Biblioteca em http://localhost:3000
```

O terminal fica **preso**, e isso é o esperado: o programa está vivo. Abra o endereço no navegador ou, em outro terminal:

```bash
curl -i http://localhost:3000
```

```http Resposta
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/html; charset=utf-8
Content-Length: 25
ETag: W/"19-Pn0ry22AkVWo6yAMI7l7tnGf1sY"
Date: Sun, 27 Dec 2026 21:42:35 GMT
Connection: keep-alive
Keep-Alive: timeout=5

A biblioteca está aberta
```

A primeira linha traz o [status](/conceitos/status-no-express): 200, deu certo. Depois vêm os **cabeçalhos**, as informações sobre a resposta. Por fim, o texto. Para desligar, **Ctrl+C**.

## Reiniciar sozinho

O Node lê o arquivo uma vez, ao ligar. Mudou o código? Precisa reiniciar. A opção `--watch` faz isso a cada salvamento:

```bash
node --watch servidor.js
```

Guarde o comando no `package.json`, na parte `scripts`:

```json package.json
{
  "scripts": {
    "dev": "node --watch servidor.js",
    "start": "node servidor.js"
  }
}
```

Agora é `npm run dev` para programar e `npm start` para rodar de verdade. O pacote `nodemon`, dos tutoriais antigos, já não é necessário.

## A porta está ocupada?

Duas barracas não cabem no mesmo lugar. Ligue o servidor duas vezes, e a segunda falha:

```bash
node servidor.js
```

```text Resposta
Error: listen EADDRINUSE: address already in use 127.0.0.1:3000
```

`EADDRINUSE` quer dizer “endereço em uso”. Antes da porta, a sua mensagem pode trazer `:::` no lugar de `127.0.0.1`. Feche o outro programa ou troque o número.

> [!atencao] O if (erro) não é enfeite
>
> No Express 5, uma falha ao abrir a porta chega como **parâmetro** dessa função. Sem o `throw erro`, o programa escreveria “Biblioteca em…” mesmo sem ter aberto a porta.
