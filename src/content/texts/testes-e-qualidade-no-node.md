## Uma cultura de qualidade

> [!definicao]
>
> Qualidade se apoia em dois pilares: a **análise estática**, que examina o código **sem** executá-lo, e os **testes automatizados**, que o executam e conferem o resultado.

## A primeira linha de defesa — análise estática

### O policial, ESLint

Procura **problemas**: variáveis não usadas, código inalcançável, comparações suspeitas. Com o `typescript-eslint`, também encontra Promises sem `await`.

### O decorador, Prettier

Cuida só da **aparência**: espaços, aspas e quebras de linha. Acaba com o debate sobre ponto e vírgula no code review.

---

> [!sim] Regra de equipe
>
> Rode o ESLint no CI e faça o build falhar se houver erro. Um aviso que ninguém é obrigado a resolver vira papel de parede.

Para os dois não brigarem, use o `eslint-config-prettier`, que desliga as regras de formatação do ESLint.

## A pirâmide de testes

- **Unitários (base):** testam uma função ou classe isolada. Rápidos e baratos.
- **Integração (meio):** testam como as partes conversam, por exemplo, a API com o banco.
- **E2E (topo):** simulam o uso real, do começo ao fim. Lentos, reservados aos fluxos críticos. Ferramentas: Playwright e Cypress.

## Jest — o mais conhecido

O Jest traz tudo no mesmo pacote: executor, asserções, mocks, cobertura e snapshots. É muito usado com React e NestJS.

```js math.test.js
const { soma } = require("./math");

describe("Módulo de matemática", () => {
  it("soma dois números positivos", () => {
    expect(soma(2, 2)).toBe(4);
  });
});
```

Ele não é a única opção. O **Vitest** tem uma API quase igual e combina com projetos que usam Vite. O **`node:test`** já vem no Node e dispensa instalação.

## Mocha e Chai — a velha guarda

Antes do Jest, o comum era combinar ferramentas pequenas:

- **Mocha:** só o executor. Roda os testes, mas não sabe comparar valores.
- **Chai:** a biblioteca de asserções.

```js Jest
expect(valor).toBe(10);
```

```js Chai
expect(valor).to.equal(10); // estilo BDD
assert.equal(valor, 10); // estilo TDD
```

Você ainda vai encontrar os dois em projetos mais antigos.

## Exemplo prático — testando com mock

A pergunta que mais trava quem está começando: “como testo o meu service se ele depende do banco, e eu não quero sujar o banco real?”

**Resposta:** você mente para o service. Entrega a ele um repositório falso, um **mock**.

```js user.service.js
class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async criar(nome) {
    if (!nome) throw new Error("Nome obrigatório");
    return this.userRepository.save({ nome, ativo: true });
  }
}

module.exports = { UserService };
```

```js user.service.test.js
const { UserService } = require("./user.service");

describe("UserService", () => {
  let service;
  let repositorio;

  beforeEach(() => {
    repositorio = { save: jest.fn() }; // finge ser o banco
    service = new UserService(repositorio);
  });

  it("cria um usuário ativo", async () => {
    repositorio.save.mockResolvedValue({ id: 1, nome: "Ana", ativo: true });

    const resultado = await service.criar("Ana");

    expect(resultado.id).toBe(1);
    // A regra "ativo: true" foi aplicada?
    expect(repositorio.save).toHaveBeenCalledWith({ nome: "Ana", ativo: true });
  });

  it("falha sem nome e não toca no banco", async () => {
    await expect(service.criar("")).rejects.toThrow("Nome obrigatório");
    expect(repositorio.save).not.toHaveBeenCalled();
  });
});
```

Isso só é possível porque o service **recebe** o repositório no construtor. Se ele criasse o próprio, não haveria como trocar.

> [!atencao] O limite do mock
>
> O mock responde o que você mandou. Ele não descobre um SQL errado nem uma coluna que não existe. Para isso, há os testes de integração, com um banco de verdade.

## Boas práticas

### 1. Automatize antes do commit

Com **Husky** e **lint-staged**, o ESLint e o Prettier rodam só nos arquivos alterados. Deixe a suíte completa para o CI: um commit lento faz as pessoas pularem a verificação com `--no-verify`.

### 2. Cobertura é pista, não meta

`jest --coverage` mostra o que **não** foi testado. Perto de 80% é uma referência comum, mas 100% não significa zero bugs: só que todas as linhas foram executadas. Teste comportamentos, não linhas.

### 3. Corrija bugs com teste primeiro

1. Escreva um teste que reproduz o bug. Ele falha.
2. Corrija o código.
3. O teste passa e, dali em diante, avisa se o bug voltar.

É a porta de entrada mais fácil para o **TDD (Test-Driven Development)**.
