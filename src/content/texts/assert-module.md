## O que é o módulo assert?

> [!definicao]
>
> O módulo **Assert (`assert`)** verifica se uma condição é verdadeira e lança um erro se não for. É o guardião da lógica interna do seu código.

Ele vai além dos testes. É uma ferramenta de **programação defensiva** que protege as **invariantes**: condições que **devem** ser verdadeiras em certo ponto. Se não forem, há um bug no código, e é melhor falhar na hora.

## A regra de ouro — use o modo strict

O módulo tem um modo legado, que converte os tipos antes de comparar, e um modo estrito.

```js Legado
import assert from "node:assert";

assert.equal(50, "50"); // passa, e isso é perigoso
```

```js Estrito
import assert from "node:assert/strict";

assert.equal(50, "50"); // falha com AssertionError
```

Os próximos exemplos usam o modo estrito.

## Validações básicas

### Verdadeiro com ok

Verifica se o valor é **truthy**. Falha com `false`, `0`, `null`, `undefined`, `NaN` e `""`.

```js
assert.ok(conexao, "A conexão com o banco não pode ser nula");
```

### Igual com equal

Compara valores primitivos: números, strings e booleanos. No modo estrito, usa `Object.is()`, que é quase igual ao `===`, mas considera `NaN` igual a `NaN`.

```js
assert.equal(soma(2, 2), 4);
```

---

## O poderoso chefão — comparar objetos com deepStrictEqual

Comparar objetos em JavaScript compara **referências**, e não conteúdo:

```js
const a = { id: 1 };
const b = { id: 1 };

console.log(a === b); // false: são dois objetos diferentes
```

Para comparar o **conteúdo**, propriedade por propriedade, use o `deepStrictEqual`:

```js
const resposta = { status: 200, data: { user: "Admin" } };
const esperado = { status: 200, data: { user: "Admin" } };

assert.deepStrictEqual(resposta, esperado); // passa
```

> [!atencao] O erro comum
>
> Usar `assert.strictEqual` com objetos. O teste falha mesmo com os dados certos, porque são objetos diferentes na memória.

## Testando exceções

Um bom teste não verifica só o caminho feliz. Ele confirma que o código falha **do jeito certo**.

```js Síncrono
function dividir(a, b) {
  if (b === 0) throw new Error("Divisão por zero");
  return a / b;
}

assert.throws(() => dividir(10, 0), {
  name: "Error",
  message: "Divisão por zero",
});
```

```js Assíncrono
async function buscarUsuario(id) {
  throw new Error("Usuário não encontrado");
}

// O await é obrigatório: sem ele, o teste termina antes da verificação
await assert.rejects(buscarUsuario(999), {
  message: "Usuário não encontrado",
});
```

## Validação ou assertion? — uma distinção vital

### Validação

- **De onde vêm os dados:** de fora. O usuário ou outra API.
- **Se falhar:** responda **400 Bad Request**. Quem enviou errou.
- **Ferramenta:** Zod, Joi ou class-validator.

### Assertion

- **De onde vêm os dados:** de dentro. O retorno de uma função, o estado de um objeto.
- **Se falhar:** erro **500**. Quem programou errou.
- **Ferramenta:** `assert`.

---

Um exemplo: a função de desconto **nunca** deveria receber um preço negativo, porque a rota já deveria ter barrado. Se chegou aqui, é bug.

```js
class CalculadoraPreco {
  calcularDesconto(preco) {
    assert.ok(preco >= 0, "Bug: preço negativo passou pela validação");
    return preco * 0.9;
  }
}
```

## O test runner nativo

O Node tem um executor de testes próprio, o `node:test`, estável desde a versão 20. Ele combina com o `assert` e dispensa bibliotecas em projetos simples.

```js soma.test.js
import assert from "node:assert/strict";
import { test } from "node:test";

test("soma dois números", () => {
  assert.equal(2 + 2, 4);
});

test("compara objetos", () => {
  const usuario = { id: 1, ativo: true };
  assert.deepStrictEqual(usuario, { id: 1, ativo: true });
});
```

```bash
node --test
```

## Resumo

1. **Use `node:assert/strict`:** esqueça a versão legada.
2. **Compare objetos com `deepStrictEqual`.**
3. **Asserts são para bugs:** para dados do usuário, use Zod ou os Pipes do NestJS.
4. **Use o test runner nativo:** em scripts e utilitários, ele evita uma dependência.
