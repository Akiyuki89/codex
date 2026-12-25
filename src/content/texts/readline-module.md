## O que é o módulo readline?

> [!definicao]
>
> O módulo **Readline (`readline`)** lê dados **linha por linha**. É a interface padrão do Node.js para conversar com alguém pelo terminal.

O valor dele vai além de “fazer perguntas ao usuário”. Ele também serve para processar arquivos gigantes, como logs e CSVs, sem estourar a memória, e para criar ferramentas internas de linha de comando (CLIs).

## O conceito

O `readline` não lê “do teclado”. Ele lê de um **stream de leitura**, detecta a quebra de linha e entrega cada linha isolada.

```fluxo
Stream: teclado ou arquivo
Readline: encontra a quebra de linha
Seu código: recebe uma linha
```

Por isso, a mesma lógica serve para ler a resposta de uma pessoa ou um arquivo de 50 GB.

## Perguntas no terminal — com async/await

O `node:readline/promises` permite um fluxo linear, sem callbacks aninhados:

```js
import { stdin as input, stdout as output } from "node:process";
import readline from "node:readline/promises";

const rl = readline.createInterface({ input, output });

try {
  const nome = await rl.question("Qual o nome do serviço? ");
  const porta = await rl.question("Em qual porta vai rodar? ");
  console.log(`Criando ${nome} na porta ${porta}...`);
} finally {
  rl.close();
}
```

> [!atencao] Não esqueça do close
>
> Enquanto a interface estiver aberta, o Node continua esperando o teclado e o script **não termina**. O `finally` garante o fechamento mesmo se algo falhar.

## Arquivos gigantes — a melhor parte

Para processar um log de 10 GB, o `readFile` não serve. Com `for await`, o Node lê uma linha, entrega a você e a descarta. O consumo de memória fica baixo.

```js
import fs from "node:fs";
import readline from "node:readline";

async function processarLogs() {
  const rl = readline.createInterface({
    input: fs.createReadStream("access.log"),
    crlfDelay: Infinity, // trata "\r\n" como uma única quebra
  });

  for await (const linha of rl) {
    if (linha.includes("ERROR")) {
      console.log(`Erro encontrado: ${linha}`);
    }
  }
}

await processarLogs();
```

Esse padrão é ótimo para importar dados de arquivos JSONL, em que cada linha é um registro.

> [!atencao] CSV nem sempre tem um registro por linha
>
> Um campo entre aspas pode conter uma quebra de linha. Se o CSV vem de fora, use uma biblioteca, como `csv-parse`, que também funciona com streams.

## Uma CLI contínua — o evento line

Para criar um terminal interativo, como o do MySQL, escute o evento `line` em vez de usar `question()`:

```js
import readline from "node:readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "MINHA-CLI> ",
});

rl.prompt();

rl.on("line", (linha) => {
  const comando = linha.trim();

  switch (comando) {
    case "hello":
      console.log("Olá, mundo!");
      break;
    case "status":
      console.log("Sistema OK");
      break;
    case "exit":
      rl.close();
      return; // não mostra o prompt de novo
    default:
      console.log(`Comando desconhecido: ${comando}`);
  }

  rl.prompt();
});

rl.on("close", () => console.log("\nDesligando a CLI..."));
```

## Interceptando o Ctrl+C

Quando alguém aperta `Ctrl+C`, o **terminal** envia o sinal `SIGINT` ao processo, que por padrão encerra na hora. Com o `readline`, você pode interceptar e confirmar antes:

```js
rl.on("SIGINT", () => {
  rl.question("Tem certeza que deseja sair? (s/n) ", (resposta) => {
    if (/^s(im)?$/i.test(resposta.trim())) rl.close();
    else rl.prompt();
  });
});
```

É também o momento de fazer uma limpeza: fechar conexões ou salvar o estado.

## Nativo ou biblioteca?

> [!sim] Use o readline puro quando
>
> O script deve ter **zero dependências**, o trabalho é ler arquivos linha por linha ou a interação se resume a uma ou duas perguntas.

> [!nao] Prefira uma biblioteca quando
>
> Você precisa de menus com setas, senha mascarada, validação ou indicador de progresso. O Inquirer.js e o Prompts cuidam das perguntas; o Commander, dos comandos e das opções.

## Resumo

1. **Use `readline/promises`** para perguntas simples.
2. **Use `for await...of`** para ler arquivos grandes sem estourar a memória.
3. **Não esqueça do `.close()`**, ou o script não termina.
