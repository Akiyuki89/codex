> [!definicao]
>
> Um **Worker** roda JavaScript, Python ou WebAssembly, liga quase na hora e tem 128 MB de memória. Um **Container** roda qualquer programa Linux, com gigabytes de memória, e leva segundos para ligar. A pergunta certa: **qual parte do meu trabalho não cabe no Worker?**

> [!analogia] O micro-ondas e o forno a lenha
>
> O micro-ondas esquenta em um minuto, e está em toda cozinha. O forno a lenha faz a pizza que o outro não faz, mas precisa ser aceso antes. Ninguém acende o forno para esquentar um copo de leite. E a pizzaria **tem os dois**.

```animacao
micro-ondas-e-forno-cloudflare
```

## Lado a lado

De **dezembro de 2026**:

| | Worker | Container |
| --- | --- | --- |
| Primeira resposta, estando parado | Milissegundos | Segundos |
| Linguagens | JavaScript, TypeScript, Python, WebAssembly | Qualquer uma |
| Memória | 128 MB | De 256 MiB a 12 GiB nos tamanhos prontos |
| Processador por pedido | Até 5 minutos | Sem esse limite |
| Arquivos em disco | Não | Sim, até parar |
| Programas de fora, como o `ffmpeg` | Não | Sim |
| Onde roda | Em quase toda a rede | Em menos lugares |
| Plano grátis | Sim | Não |
| Você cuida de atualizar o sistema | Não | Sim, na imagem |

A última linha pesa mais do que parece. A imagem é sua, e as falhas de segurança dela também.

## A decisão

```ramos
Cabe num Worker?
Responda até achar um sim
Precisa de um programa pronto, em C, Java ou Go -> Container
Precisa de mais de 128 MB de uma vez -> Container
Precisa de disco de verdade -> Container
Demora porque espera outra API -> Worker: esperar não gasta processador
É uma API com banco -> Worker
```

## Muita memória, ou leitura mal feita?

Antes de pedir um contêiner por falta de memória, veja se dá para ler **em pedaços**. Um arquivo de 200 MB não precisa estar inteiro na memória para ser somado:

```js pedacos.mjs
import { createReadStream, writeFileSync, readFileSync, unlinkSync } from "node:fs";
writeFileSync("vendas.csv", "12.50\n".repeat(20_000_000 / 6 * 6));
const MB = () => process.memoryUsage().rss / 1e6;
const modo = process.argv[2], antes = MB();
let pico = 0, soma = 0;
if (modo === "inteiro") {
  for (const l of readFileSync("vendas.csv", "utf8").split("\n")) soma += Number(l);
  pico = MB();
} else {
  let resto = "";
  for await (const p of createReadStream("vendas.csv", "utf8")) {
    const linhas = (resto + p).split("\n");
    resto = linhas.pop();
    for (const l of linhas) soma += Number(l);
    pico = Math.max(pico, MB());
  }
}
unlinkSync("vendas.csv");
console.log(modo.padEnd(11), pico - antes > 128 ? "passou de 128 MB" : "ficou abaixo de 128 MB", "| soma", soma);
```

```text o mesmo arquivo de 120 MB, lido de dois jeitos no Node.js
inteiro     passou de 128 MB | soma 250000000
em pedaços  ficou abaixo de 128 MB | soma 250000000
```

Num Worker, a ideia é a mesma: veja [streaming em Workers](/conceitos/streaming-em-workers).

## Alternativas antes do contêiner

| Você queria | Talvez já exista pronto |
| --- | --- |
| `ffmpeg` para vídeo | [Stream](/conceitos/cloudflare-stream) |
| `ImageMagick` | [Images](/conceitos/cloudflare-images) |
| Um Chrome para gerar PDF | [Browser Run](/conceitos/browser-run) |
| Uma biblioteca em C | Procure uma versão em WebAssembly |
| Rodar código de usuários | [Sandboxes](/conceitos/sandboxes-da-cloudflare) |

## Os dois juntos

O desenho mais comum deixa o Worker na frente e o contêiner atrás de uma fila:

**Converter um documento**

```fluxo
A pessoa envia o arquivo, que vai direto ao R2
O Worker responde na hora: "estamos convertendo"
Uma mensagem entra na fila
O contêiner acorda, converte e grava no R2
O Worker avisa que está pronto
```

Assim, ninguém fica olhando o contêiner ligar.

> [!nao] E se eu já tenho um servidor?
>
> Se o programa já roda bem num VPS, ele não precisa mudar de lugar para usar a Cloudflare. Ligue-o por um [Tunnel](/conceitos/cloudflare-tunnel) e deixe o cache e a proteção na frente. Trocar de casa tem custo, e "é mais moderno" não paga esse custo.

> [!atencao] Faça a conta com ele ligado
>
> Um contêiner que recebe uma visita a cada minuto **nunca dorme** e cobra o mês inteiro. Olhe o ritmo dos pedidos antes de olhar o preço por segundo.
