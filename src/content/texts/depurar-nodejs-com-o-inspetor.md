> [!definicao]
>
> O Node.js tem um **inspetor** embutido: você o liga com **`--inspect`** e conecta o Chrome ou o editor. A partir daí, pontos de parada, variáveis e pilha funcionam como no navegador.

> [!analogia] O médico com o endoscópio
>
> O paciente não tem janela para olhar lá dentro. Você abre uma **entradinha** e passa a câmera. Com o paciente em funcionamento, vê tudo. E, claro, **fecha** a entradinha quando termina: qualquer um poderia mexer por ali.

```animacao
camera-por-dentro-js
```

## Ligar

| Comando | Quando usar |
| --- | --- |
| `node --inspect app.js` | Programa que fica rodando: servidor |
| `node --inspect-brk app.js` | Script rápido: para na primeira linha e espera você |
| `node --inspect-wait app.js` | Espera alguém conectar, e então roda sem parar |

```js app.js
console.log('servidor no ar')
```

O resultado:

```text saída
Debugger listening on ws://127.0.0.1:9229/(um código)
For help, see: https://nodejs.org/learn/getting-started/debugging
servidor no ar
```

## Conectar

- **Chrome**: abra `chrome://inspect` e clique em *inspect*.
- **VS Code**: nem precisa do comando. Abra o arquivo, clique à esquerda do número da linha para criar o ponto e aperte **F5**. O *JavaScript Debug Terminal* depura qualquer comando digitado nele, como `npm test`.

Para gravar a configuração do projeto:

```json .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "API",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/src/servidor.js",
      "skipFiles": ["<node_internals>/**", "**/node_modules/**"]
    }
  ]
}
```

O `skipFiles` evita que F11 mergulhe no código do próprio Node.js.

## Um servidor em container

O padrão é ouvir só em `127.0.0.1`. Dentro de um container, a porta precisa ser publicada, e **só para o seu computador**:

```yaml compose.yaml
services:
  api:
    command: node --inspect=0.0.0.0:9229 src/servidor.js
    ports:
      - "127.0.0.1:9229:9229"
```

## Achar o que segura o programa

O script terminou, e o terminal não volta? Algo ficou aberto:

```js preso.js
const sino = setInterval(() => {}, 1000)
console.log(process.getActiveResourcesInfo())
clearInterval(sino)
```

O resultado:

```text saída
'Timeout'
```

> [!atencao] A porta aberta é a chave da casa
>
> Quem alcança a porta 9229 **executa qualquer código** dentro do seu programa, lê variáveis e segredos. Nunca em produção, nunca em `0.0.0.0` numa rede que não é sua. Precisa investigar um servidor remoto? Use um túnel SSH.
