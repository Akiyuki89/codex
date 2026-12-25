## O que é o módulo path?

> [!definicao]
>
> O módulo **Path (`path`)** monta e desmonta caminhos de arquivos. Ele é o guardião da sanidade mental em equipes que desenvolvem no Windows e publicam no Linux.

A regra para a equipe cabe em uma comparação:

> [!nao] Concatenar strings
>
> `const arquivo = pasta + "/" + "imagem.png"`

> [!sim] Usar o path
>
> `const arquivo = path.join(pasta, "imagem.png")`

## O problema — a guerra das barras

A principal razão de o módulo existir é a diferença entre os separadores:

- **Windows:** usa a barra invertida. Exemplo: `C:\Users\Admin`.
- **POSIX (Linux e macOS):** usa a barra comum. Exemplo: `/home/admin`.

O Windows até aceita a barra comum na maioria das chamadas do `fs`. O que quebra é o resto: comparar caminhos, separar por `"/"`, montar comandos de terminal. O `path` detecta o sistema e usa o separador certo.

## Construindo caminhos — a diferença entre join e resolve

É uma dúvida comum em entrevistas e em code reviews. Os dois juntam segmentos, mas o resultado é bem diferente.

### O join é o concatenador inteligente

Ele junta os segmentos com o separador do sistema e **normaliza** o resultado: remove barras duplicadas e resolve os `..`.

```js
import path from "node:path";

path.join("users", "admin", "files", "relatorio.pdf");
// Linux:   users/admin/files/relatorio.pdf
// Windows: users\admin\files\relatorio.pdf

path.join("users", "admin", "files", "..", "config.json");
// users/admin/config.json (subiu um nível)
```

### O resolve é o gerador de caminho absoluto

Ele processa os segmentos **da direita para a esquerda** até formar um caminho absoluto. Se nenhum segmento começar na raiz, ele completa com o **diretório atual de trabalho (CWD)**.

```js
// Executando em /home/projeto

path.resolve("dist", "app.js");
// /home/projeto/dist/app.js

path.resolve("/etc", "hosts");
// /etc/hosts (já é absoluto: o diretório atual não entra)
```

---

> [!sim] Qual usar?
>
> Use `join` para montar caminhos a partir de uma pasta que você já conhece. Use `resolve` quando precisar garantir um caminho **absoluto**, como em configurações de build e volumes do Docker.

## Decompondo caminhos

Muitas vezes você recebe o caminho completo e precisa só de uma parte:

```js
const arquivo = "/var/www/site/index.html";

path.basename(arquivo); // index.html
path.basename(arquivo, ".html"); // index
path.dirname(arquivo); // /var/www/site
path.extname(arquivo); // .html
```

- **`basename`:** a última parte do caminho, o nome do arquivo.
- **`dirname`:** a pasta em que o arquivo está.
- **`extname`:** a extensão, com o ponto.

## O canivete suíço — tudo de uma vez com parse

```js
path.parse("/home/user/relatorio.pdf");
// {
//   root: "/",
//   dir: "/home/user",
//   base: "relatorio.pdf",
//   ext: ".pdf",
//   name: "relatorio"
// }
```

## A pasta do arquivo atual

Para ler um arquivo que está **ao lado do script**, não importa de onde o comando foi executado, parta da pasta do próprio script.

```js ES Modules
import path from "node:path";

// Disponível a partir do Node 20.11
const template = path.join(import.meta.dirname, "template.html");
```

```js CommonJS
const path = require("node:path");

const template = path.join(__dirname, "template.html");
```

```js ESM em Node antigo
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
```

> [!atencao] A pegadinha dos ES Modules
>
> Com `"type": "module"`, `__dirname` e `__filename` **deixam de existir**. Use `import.meta.dirname` e `import.meta.filename`.

## Segurança — o join não protege contra ".."

Se um pedaço do caminho vem do usuário, ele pode tentar sair da pasta permitida. Esse ataque se chama **path traversal**.

```js
path.join("/uploads", "../../etc/passwd");
// /etc/passwd  (saiu da pasta de uploads!)
```

Resolva o caminho e confira se ele continua dentro da pasta:

```js
const base = path.resolve("uploads");

function caminhoSeguro(nome) {
  const destino = path.resolve(base, nome);
  if (!destino.startsWith(base + path.sep)) {
    throw new Error("Caminho inválido");
  }
  return destino;
}
```

## Boas práticas

1. Nunca concatene strings para formar caminhos.
2. `join` une pedaços. `resolve` sempre devolve um caminho absoluto.
3. Parta da pasta do arquivo, e não do diretório de execução.
4. Desconfie de todo nome de arquivo que vem de fora.
