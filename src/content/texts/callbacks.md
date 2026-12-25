## O que é um callback?

No JavaScript, funções são **cidadãs de primeira classe** (first-class citizens). Elas são tratadas como qualquer outro valor: podem ficar em variáveis, ser passadas como argumento e ser devolvidas por outras funções.

> [!definicao]
>
> Um **callback** é uma função que você passa para outra função, para que ela seja executada (“chamada de volta”) em um momento posterior.

## Síncrono vs. assíncrono

Muita gente se confunde aqui: **nem todo callback é assíncrono**.

### Callbacks síncronos (blocking)

Rodam imediatamente, dentro da função que os recebeu.

```js
const numeros = [1, 2, 3];

// O callback do map roda AGORA.
// A linha seguinte só executa depois que o map termina.
const dobros = numeros.map((n) => n * 2);
```

### Callbacks assíncronos (non-blocking)

São a base do Node.js. A função principal agenda a tarefa e retorna na hora. O callback roda quando a tarefa termina, pelo event loop.

```js
const fs = require("node:fs");

// O Node agenda a leitura do disco e continua a execução.
// O callback só roda quando a leitura termina.
fs.readFile("./arquivo.txt", (err, data) => {
  console.log("Leitura finalizada");
});

console.log("Isso aparece ANTES da leitura");
```

---

## O padrão error-first callback

No início do Node.js, a comunidade combinou um formato para os callbacks assíncronos. As funções do núcleo que devolvem um resultado por callback, como as do `fs` e do `dns`, seguem esta assinatura:

```js
function callback(erro, resultado) {
  // ...
}
```

- **Primeiro argumento (`erro`):** se a operação falhar, traz um objeto `Error`. Se der certo, é `null` ou `undefined`.
- **Segundo argumento (`resultado`):** se a operação der certo, traz os dados.

> [!sim] Por que isso é importante?
>
> Porque o erro vem na frente e lembra você de verificá-lo **antes** de usar os dados. Assim, você evita exceções que derrubariam o processo.

## Por baixo dos panos — callbacks e o event loop

Para entender **quando** um callback assíncrono roda, é preciso olhar para a arquitetura do Node. Veja o que acontece em um `fs.readFile`:

1. A chamada entra na **Call Stack**.
2. O Node entrega a leitura à **libuv**, a biblioteca em C que cuida do I/O. Para arquivos, ela usa threads próprias.
3. A **Call Stack** fica livre, e o seu código continua rodando.
4. Quando o arquivo é lido, o seu callback entra na **fila de callbacks**.
5. O **event loop** verifica: “A Call Stack está vazia? Tem algo na fila?”.
6. Se as duas respostas forem sim, ele leva o callback para a Call Stack, e o callback roda.

```animacao
leitura-de-arquivo
```

## Os problemas estruturais

Por que o mercado trocou os callbacks puros por Promises e async/await? Não foi só por estética. Foi por arquitetura e segurança.

### A. Callback hell (pyramid of doom)

Ao encadear operações, como ler o arquivo A, buscar no banco B e gravar o log C, o código cresce para o lado. Fica ilegível e difícil de manter.

```js
lerArquivo("a.txt", (erro, dados) => {
  if (erro) return tratar(erro);
  buscarNoBanco(dados, (erro, registro) => {
    if (erro) return tratar(erro);
    gravarLog(registro, (erro) => {
      if (erro) return tratar(erro);
      console.log("Ufa!");
    });
  });
});
```

### B. Inversão de controle: o problema de confiança

Este é um ponto de nível sênior. Ao passar um callback para uma biblioteca de terceiros, você entrega a ela o controle do fluxo da sua aplicação.

- E se ela chamar o seu callback cinco vezes, em vez de uma? O cartão do cliente é cobrado cinco vezes.
- E se ela nunca chamar o callback? O sistema trava em um loading eterno.
- E se ela engolir o erro?

---

As [Promises](/conceitos/promises) resolvem boa parte disso. A biblioteca não executa o seu código: ela devolve uma promessa de valor, e **você** decide o que fazer com ele.

## Modernização — de callback a Promise, com util.promisify

O Node.js tem uma ferramenta nativa para converter callbacks error-first em Promises:

```js
const fs = require("node:fs");
const util = require("node:util");

// Converte a versão com callback em uma versão com Promise
const readFileAsync = util.promisify(fs.readFile);

async function lerArquivo() {
  try {
    const dados = await readFileAsync("./arquivo.txt", "utf8");
    console.log(dados);
  } catch (err) {
    console.error("Erro na leitura:", err);
  }
}

lerArquivo();
```

Para arquivos, nem é preciso converter: o módulo `node:fs/promises` já traz as versões com Promise.

## Resumo

Callbacks são o mecanismo de “baixo nível” do assincronismo no Node. Hoje escrevemos com `async/await`, mas, por baixo, o event loop continua chamando callbacks que esperam na fila.
