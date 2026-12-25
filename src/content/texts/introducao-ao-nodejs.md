## O que é o Node.js?

> [!definicao]
>
> O **Node.js** não é uma linguagem de programação. É um **ambiente de execução (runtime)** de JavaScript, construído sobre a engine **V8, do Google Chrome**. Com ele, o código JavaScript roda fora do navegador, no lado do servidor.

Características principais:

- **Non-blocking I/O (assíncrono):** tecnologias tradicionais criam uma thread para cada requisição. O Node executa o seu código em uma única thread (single thread), com um **event loop**. Isso o torna leve e eficiente em aplicações com muitas conexões simultâneas, como APIs e aplicações em tempo real.
- **Ecossistema:** o **npm** é o maior ecossistema de bibliotecas de código aberto do mundo.

## Instalação e configuração do ambiente

Dá para baixar o instalador direto do site oficial, mas a prática recomendada no mercado é usar um **gerenciador de versões (version manager)**. Ele evita problemas de permissão e facilita a troca entre versões do Node.

### Opção A: instalação via nvm (recomendada)

O `nvm` (Node Version Manager) instala e alterna versões com facilidade.

- **Linux e macOS:** instale o nvm pelo terminal, com o comando `curl` mais atual do [repositório oficial](https://github.com/nvm-sh/nvm).
- **Windows:** baixe e instale o [nvm-windows](https://github.com/coreybutler/nvm-windows). Depois, abra o PowerShell ou o CMD como administrador.

Em seguida, instale a versão **LTS** (Long Term Support) do Node:

```bash Linux e macOS
nvm install --lts
nvm use --lts
```

```bash Windows
nvm install lts
nvm use lts
```

### Opção B: instalação direta (site oficial)

1. Acesse [nodejs.org](https://nodejs.org).
2. Baixe a versão **LTS**, recomendada para a maioria dos usuários.
3. Siga o instalador padrão (Next, Next, Finish).

---

Para confirmar se tudo funcionou, abra o terminal e digite:

```bash
node -v
npm -v
```

## Execução de scripts

O Node.js executa arquivos `.js` diretamente. Vamos criar um exemplo simples:

1. Crie uma pasta para o projeto e abra-a no seu editor de código, como o VS Code.
2. Crie um arquivo chamado `app.js`.
3. Adicione o código abaixo.

```js app.js
const mensagem = "Olá, mundo! Bem-vindo ao Node.js";

function somar(a, b) {
  return a + b;
}

console.log(mensagem);
console.log(`Resultado da soma: ${somar(5, 10)}`);
```

Para executar, abra o terminal na pasta do arquivo e digite:

```bash
node app.js
```

A saída do `console.log` aparece direto no terminal:

```text
Olá, mundo! Bem-vindo ao Node.js
Resultado da soma: 15
```

## Gerenciamento de pacotes — o npm e o package.json

O **npm**, conhecido como Node Package Manager, é instalado junto com o Node. Ele gerencia as bibliotecas externas que o seu projeto usa.

O arquivo `package.json` é o “manifesto” do projeto: guarda os metadados, como nome e versão, e lista as dependências.

### 1. Inicializar um projeto

Na raiz da pasta, execute:

```bash
npm init -y
```

O `-y` aceita todas as configurações padrão automaticamente.

### 2. Instalar pacotes

Vamos instalar uma biblioteca popular, a `dayjs`, para manipular datas:

```bash
npm install dayjs
```

Isso cria:

- **`node_modules/`:** a pasta onde fica o código da biblioteca.
- **`dependencies`:** uma entrada no seu `package.json`.
- **`package-lock.json`:** o arquivo que garante a instalação das versões exatas em outras máquinas.

### 3. Usar o pacote instalado

Edite o seu `app.js`:

```js app.js
const dayjs = require("dayjs"); // importa o pacote

const agora = dayjs().format("DD/MM/YYYY HH:mm");
console.log(`Data e hora atual: ${agora}`);
```

---

O próximo tópico, [npm e package.json](/conceitos/npm-e-pacotes), aprofunda versões e o arquivo de lock.

## Scripts do npm

No `package.json`, a seção `"scripts"` cria atalhos para comandos longos:

```json package.json
{
  "scripts": {
    "start": "node app.js",
    "dev": "node --watch app.js"
  }
}
```

O `--watch` é nativo nas versões mais recentes do Node e reinicia o script quando você salva um arquivo.

Para rodar os scripts:

```bash
npm start
# ou
npm run dev
```

## Resumo visual da estrutura

Ao final desse processo, os seus arquivos ficam assim:

```arvore
meu-projeto/
├── node_modules/ # código das bibliotecas baixadas; NÃO mexa aqui
├── app.js # seu código
├── package.json # configurações e lista de dependências
└── package-lock.json # árvore de versões exatas
```
