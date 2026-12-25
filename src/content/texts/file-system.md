## O que é o módulo fs?

> [!definicao]
>
> O módulo **File System (`fs`)** é a ponte entre o seu código JavaScript e o sistema de armazenamento do sistema operacional. É com ele que você lê, escreve, lista e apaga arquivos.

## As três faces do fs

O `fs` evoluiu com o tempo. Hoje há três formas de usá-lo, e vale padronizar uma delas na equipe.

```js Promises
// Moderna e recomendada
import { readFile } from "node:fs/promises";

const texto = await readFile("./notas.txt", "utf-8");
```

```js Callback
// Clássica: segue o padrão error-first callback
import fs from "node:fs";

fs.readFile("./notas.txt", "utf-8", (erro, texto) => {
  if (erro) return console.error(erro);
  console.log(texto);
});
```

```js Síncrona
// Bloqueante: os métodos terminam em Sync
import fs from "node:fs";

const texto = fs.readFileSync("./notas.txt", "utf-8");
```

A versão com Promises permite usar `await` e evita o callback hell. É nela que este artigo se concentra.

## Lendo e escrevendo arquivos

### Leitura com readFile

Por padrão, o `fs` não devolve uma string. Ele devolve um **Buffer**, com os bytes brutos, porque não assume que você está lendo texto. Informe o encoding para receber uma string.

```js
import { readFile } from "node:fs/promises";

async function lerConfig() {
  try {
    // Sem encoding: <Buffer 7b 22 70 6f ...>
    // Com encoding: '{"porta":3000}'
    const dados = await readFile("./config.json", "utf-8");
    return JSON.parse(dados);
  } catch (erro) {
    if (erro.code === "ENOENT") console.error("Arquivo não encontrado");
    else if (erro.code === "EACCES") console.error("Sem permissão de leitura");
    else throw erro; // por exemplo, JSON inválido
  }
}
```

### Escrita com writeFile

Por padrão, o `writeFile` **substitui** o arquivo inteiro se ele já existir. A flag muda isso.

```js
import { writeFile } from "node:fs/promises";

async function salvarLog(mensagem) {
  const linha = `[INFO] ${new Date().toISOString()}: ${mensagem}\n`;

  // "a" (append): acrescenta no final
  // "w" (write): sobrescreve, e é o padrão
  await writeFile("./app.log", linha, { flag: "a" });
}
```

---

> [!atencao] Cuidado com arquivos grandes
>
> O `readFile` coloca o arquivo **inteiro** na memória. Um CSV de 1 GB ocupa 1 GB de RAM por leitura, e acima de 2 GB o Node nem tenta: devolve `ERR_FS_FILE_TOO_LARGE`. Para arquivos grandes, use `createReadStream`.

## Síncrono ou assíncrono? — a decisão mais importante

### Métodos síncronos

Bloqueiam a **thread principal**. Enquanto o disco trabalha, o servidor não aceita requisições, não processa timers e não responde a ninguém.

### Métodos assíncronos

Entregam a tarefa para a **libuv**, que usa um grupo de threads próprio. O event loop continua livre e é avisado quando o disco termina.

---

> [!sim] Quando usar os síncronos
>
> Na inicialização, antes de o servidor abrir a porta: ler uma configuração ou carregar um certificado. Em scripts de linha de comando também não há problema.

> [!nao] Quando nunca usar
>
> Dentro de rotas de API ou middlewares. Uma leitura lenta para **todos** os usuários, não só quem pediu.

## Diretórios e arquivos

### Criar pastas com mkdir

A opção `recursive` cria a estrutura inteira de uma vez. Se ela já existir, não dá erro.

```js
import { mkdir } from "node:fs/promises";

await mkdir("./logs/2026/janeiro", { recursive: true });
```

### Listar com readdir

```js
import { readdir } from "node:fs/promises";

const arquivos = await readdir("./uploads");
// ["dados.csv", "foto.png"]
```

### Apagar com unlink e rm

O `unlink` remove um arquivo. O `rm` remove arquivos e pastas, inclusive com conteúdo; o antigo `rmdir` só apaga pastas vazias.

```js
import { rm, unlink } from "node:fs/promises";

await unlink("./temp.txt");

// Equivale ao "rm -rf" do Linux
// force: não dá erro se a pasta não existir
await rm("./pasta-temporaria", { recursive: true, force: true });
```

---

> [!nao] Nunca passe para o rm um caminho que veio do usuário
>
> Com `recursive` e `force`, não há confirmação nem lixeira. Um caminho errado apaga tudo o que estiver ali.

## Junto com o módulo path

Não monte caminhos com strings (`dir + "/" + arquivo`). Use o módulo `path` junto com o `fs`:

```js
import path from "node:path";
import { readFile } from "node:fs/promises";

// Sempre relativo a este arquivo, não à pasta de onde o comando foi executado
const caminho = path.join(import.meta.dirname, "data", "config.json");
const dados = await readFile(caminho, "utf-8");
```

Em CommonJS, o equivalente a `import.meta.dirname` é `__dirname`.

## Boas práticas

1. Use `node:fs/promises` com `async/await`.
2. Trate os erros: o disco falha e as permissões mudam.
3. Nunca use métodos `Sync` dentro de rotas de API.
4. Para arquivos grandes, ou de tamanho desconhecido, use streams.
5. Use `recursive: true` no `mkdir` para não depender do que já existe.
