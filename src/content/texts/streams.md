## O que são streams?

> [!definicao]
>
> Um **stream** processa dados **em pedaços**, à medida que chegam, sem carregar tudo na memória.

Se o event loop é o coração do Node.js, os streams são o sistema circulatório. Eles separam uma aplicação que “funciona na minha máquina” de uma que **escala em produção**, e a diferença está no consumo de memória.

## O problema da memória

Imagine processar um CSV de **4 GB** em um contêiner com limite de **512 MB** de RAM.

> [!nao] Buffering com readFile
>
> O Node tenta colocar o arquivo inteiro na memória. Aqui nem começa: arquivos acima de 2 GB são recusados. Com um de 1 GB, o contêiner estoura o limite e o processo morre.

> [!sim] Streaming com createReadStream
>
> O Node lê um pedaço (chunk), processa, descarta e lê o próximo. O uso de memória fica praticamente constante, seja o arquivo de 4 GB ou de 4 TB.

## Os quatro tipos

- **Readable (leitura):** a fonte dos dados. Um arquivo no disco, uma requisição que chega, o teclado (`stdin`). Eventos principais: `data`, `end` e `error`.
- **Writable (escrita):** o destino. Um arquivo, a resposta HTTP, o terminal (`stdout`). Métodos principais: `write()` e `end()`.
- **Duplex (os dois):** lê e escreve de forma independente, como uma via de mão dupla. Exemplo: um socket TCP (`net.Socket`).
- **Transform (o poderoso chefão):** um Duplex em que a saída é calculada a partir da entrada. Exemplos: `zlib.createGzip()` para comprimir e `crypto.createCipheriv()` para criptografar.

```fluxo
Readable: dados crus
Transform: comprime ou converte
Writable: dados prontos
```

## Conectando com pipe

O `.pipe()` liga a saída de um stream de leitura à entrada de um de escrita:

```js
import fs from "node:fs";
import zlib from "node:zlib";

// Lê, comprime e escreve, pedaço por pedaço
fs.createReadStream("./arquivo.txt")
  .pipe(zlib.createGzip())
  .pipe(fs.createWriteStream("./arquivo.txt.gz"));
```

## Backpressure — o controle de pressão

É o conceito mais importante do assunto. Você lê um arquivo do disco, que é rápido, e envia para um cliente com internet lenta. Sem controle, o Node leria na velocidade máxima e encheria a memória com dados que a rede ainda não conseguiu enviar.

```animacao
backpressure
```

O mecanismo funciona assim:

1. O buffer da escrita atinge o limite (`highWaterMark`, 64 KB por padrão nas versões atuais) e o `.write()` devolve `false`.
2. O `.pipe()` percebe e **pausa** a leitura.
3. Quando o buffer esvazia, o stream de escrita emite o evento `drain`.
4. O `.pipe()` recebe o `drain` e **retoma** a leitura.

> [!nao] Não refaça isso à mão
>
> Ouvir `data` e chamar `write()` ignorando o valor devolvido joga o backpressure fora. Use `pipeline()`, que já cuida disso.

## A forma recomendada — pipeline no lugar de pipe

O `.pipe()` tem uma falha séria: ele não repassa erros. Se uma etapa falha, as outras não são fechadas, e sobram memória ocupada e arquivos abertos. O `pipeline()` trata os erros de **qualquer** etapa e encerra todas.

```js
import fs from "node:fs";
import { pipeline } from "node:stream/promises";
import zlib from "node:zlib";

try {
  await pipeline(
    fs.createReadStream("./input.txt"),
    zlib.createGzip(),
    fs.createWriteStream("./output.gz"),
  );
  console.log("Arquivo comprimido");
} catch (erro) {
  console.error("Falha em alguma etapa:", erro);
}
```

## Na prática — servindo um arquivo grande

```js Com readFile
import { readFile } from "node:fs/promises";

// Só responde depois de ler tudo, e guarda o vídeo inteiro na RAM
app.get("/video", async (req, res) => {
  const arquivo = await readFile("./filme.mp4");
  res.type("mp4").send(arquivo);
});
```

```js Com stream
import fs from "node:fs";
import { pipeline } from "node:stream/promises";

// Começa a enviar já no primeiro pedaço
app.get("/video", async (req, res) => {
  res.type("mp4");
  try {
    await pipeline(fs.createReadStream("./filme.mp4"), res);
  } catch (erro) {
    console.error("Envio interrompido:", erro.message);
  }
});
```

O `res` é um stream de escrita, por isso pode ser o destino do `pipeline`.

> [!sim] Para arquivos estáticos, há algo pronto
>
> No Express, `res.sendFile()` já usa streams e ainda permite avançar o vídeo, porque responde a pedidos de trechos do arquivo (`Range`).

## Sua própria transformação

Uma função geradora assíncrona já serve como etapa do `pipeline`. Esta oculta CPFs de um CSV sem carregar o arquivo inteiro:

```js
import fs from "node:fs";
import readline from "node:readline";
import { pipeline } from "node:stream/promises";

async function* ocultarCpfs(origem) {
  // Lê linha a linha, para nenhum CPF ficar cortado entre dois pedaços
  for await (const linha of readline.createInterface({ input: origem })) {
    yield linha.replace(/\d{3}\.\d{3}\.\d{3}-\d{2}/g, "***.***.***-**") + "\n";
  }
}

await pipeline(
  fs.createReadStream("clientes.csv"),
  ocultarCpfs,
  fs.createWriteStream("clientes-seguro.csv"),
);
```

## Resumo

1. **Economia de memória:** use streams para tudo o que pode ser grande demais para a memória do servidor.
2. **Prefira `pipeline`:** o `.pipe()` sozinho não trata erros.
3. **Componha as etapas:** streams são peças de Lego. Ler, transformar e gravar são blocos independentes.
4. **Um pedaço não é uma linha:** ele pode cortar uma palavra, ou até um caractere, ao meio.
