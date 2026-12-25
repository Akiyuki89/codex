## O que é async/await?

Se as [Promises](/conceitos/promises) são a “cola” da arquitetura assíncrona, o async/await é a “maquiagem” (syntactic sugar) que deixa essa arquitetura legível para humanos.

> [!definicao]
>
> **Async/await** é uma sintaxe para usar Promises como se o código fosse uma sequência comum de linhas.

Ele chegou no ES2017 (ES8). A forma como o Node.js processa as tarefas não mudou: ainda são Promises e microtasks. O que mudou, e muito, foi a **Developer Experience (DX)**.

## O mecanismo — pausar e retomar

Muitos devs acham que é mágica. Não é. A ideia é a mesma dos **generators** (`function*` e `yield`): uma função que pausa e continua depois.

Ao usar `await`, você diz ao interpretador:

> “Pause esta função, saia da Call Stack, deixe o event loop rodar outras coisas e só volte aqui quando esta Promise terminar.”

O código **parece** síncrono, mas não bloqueia o processo. Isso reduz muito a carga cognitiva.

## A palavra-chave async

Colocar `async` antes de uma função faz duas coisas:

1. Permite usar `await` lá dentro.
2. **Garante que ela devolva uma Promise.**

Mesmo um valor simples, como uma string, é embrulhado automaticamente:

```js O que você escreve
async function getRole() {
  return "Admin";
}
```

```js Ao que isso equivale
function getRole() {
  return Promise.resolve("Admin");
}
```

## A palavra-chave await

O `await` pausa a função `async` até a Promise terminar.

- **Se deu certo (fulfilled):** ele entrega o valor, e a execução segue na próxima linha.
- **Se falhou (rejected):** ele **lança uma exceção** na linha em que está.

E isso nos leva ao tratamento de erros.

## Tratamento de erros — a volta do try/catch

Com callbacks, tínhamos `if (err)`. Com Promises, `.catch()`. Com async/await, voltamos ao tradicional `try/catch`.

```js
async function processarPagamento(userId) {
  try {
    const user = await getUser(userId);
    await chargeCreditCard(user.card); // se falhar, pula para o catch
    return "Sucesso";
  } catch (error) {
    // Captura erros de getUser OU de chargeCreditCard
    console.error("Falha no pagamento:", error.message);
    throw error; // relance, se quem chamou também precisa saber
  }
}
```

> [!sim] Dica de Tech Lead
>
> O `try/catch` também captura os erros **síncronos** do bloco, como um `TypeError` por ler uma propriedade de `null`. O tratamento de exceções fica em um lugar só.

## A armadilha da performance — serial await

Este é o erro número 1 nos code reviews de quem está migrando para async/await. Como a sintaxe parece linear, é fácil rodar em série o que poderia rodar junto.

```js Lento: em série
async function dashboard() {
  const usuarios = await db.getUsers(); // demora 2 s
  const produtos = await db.getProducts(); // só começa agora; mais 2 s

  return { usuarios, produtos }; // total: 4 s
}
```

```js Rápido: juntas
async function dashboard() {
  // As duas buscas começam ao mesmo tempo
  const [usuarios, produtos] = await Promise.all([
    db.getUsers(),
    db.getProducts(),
  ]);

  return { usuarios, produtos }; // total: 2 s
}
```

```animacao
await-em-serie
```

> [!sim] Pergunte nos seus PRs
>
> “Essas duas linhas dependem uma da outra? Se não, por que estão esperando?”

## Loops e async — o problema do forEach

Outra pegadinha clássica: o `forEach` não foi feito para lidar com Promises. Ele dispara o callback e **não espera** terminar.

```js
// NÃO FUNCIONA COMO ESPERADO
async function processarLista(arquivos) {
  arquivos.forEach(async (arquivo) => {
    await upload(arquivo);
  });
  console.log("Concluído"); // aparece ANTES de os uploads terminarem!
}
```

### Em sequência: for...of

Use quando a ordem importa ou quando você não quer sobrecarregar o banco ou a API.

```js
for (const arquivo of arquivos) {
  await upload(arquivo); // só começa o próximo quando este termina
}
```

### Juntos: Promise.all com map

Use quando quiser velocidade máxima e a lista for pequena.

```js
await Promise.all(arquivos.map((arquivo) => upload(arquivo)));
```

---

## Top-level await

Antigamente, o `await` só funcionava dentro de uma função `async`. Para rodar um código inicial, era preciso criar uma função e chamá-la na hora: `(async () => { ... })()`.

Desde o Node.js 14.8, em [módulos ESM](/conceitos/es-modules-no-node), o **top-level await** funciona na raiz do arquivo. É excelente para conectar ao banco ou carregar configurações antes de exportar o módulo.

```js database.js
import { DataSource } from "typeorm";

const database = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
});

// O módulo “espera” aqui até conectar.
// Quem importar este arquivo já recebe a conexão pronta.
await database.initialize();

export default database;
```

## Resumo da evolução

| Conceito | Fluxo de controle | Tratamento de erro | Principal dor |
| --- | --- | --- | --- |
| **Callbacks** | Inversão de controle | `if (err)` | Callback hell |
| **Promises** | Encadeamento linear | `.catch()` | Encadeamentos longos |
| **Async/await** | Parece síncrono | `try/catch` | Serial await acidental |
