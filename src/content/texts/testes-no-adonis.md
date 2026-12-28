> [!definicao]
>
> Um **teste** é um código que usa o seu código e confere o resultado. No Adonis, quem roda os testes é o **Japa**, feito pelo mesmo time. Ele já vem configurado nos kits.

> [!analogia] O botão do detector de fumaça
>
> Ninguém põe fogo na cozinha para ver se o alarme toca. Você **aperta o botão**, ouve o apito e fica tranquilo. É rápido, e dá para repetir todo mês. O teste é esse botão: um jeito seguro de saber, antes do incêndio, que funciona.

```animacao
botao-do-detector-adonisjs
```

## Os tipos

| Tipo | Confere | Velocidade |
| --- | --- | --- |
| Unidade | Uma função ou classe | Milésimos |
| [HTTP](/conceitos/testes-http-no-adonis) | Uma rota inteira, com banco | Dezenas de milésimos |
| [Navegador](/conceitos/testes-de-navegador-no-adonis) | A tela, com cliques | Segundos |

Cada tipo é uma **suíte**, com a sua pasta em `tests/`. O kit de API traz `unit` e `functional`. Os de página trazem `unit` e `browser`.

## Uma regra para testar

```ts app/services/preco.ts
export function calcularTotal(noites: number, diariaCentavos: number) {
  if (noites < 1) throw new RangeError('A reserva precisa de uma noite ou mais')

  const total = noites * diariaCentavos
  return noites > 7 ? Math.round(total * 0.9) : total
}
```

```bash
node ace make:test preco --suite=unit
```

```text Saída
DONE:    create tests/unit/preco.spec.ts
```

```ts tests/unit/preco.spec.ts
import { test } from '@japa/runner'
import { calcularTotal } from '#services/preco'

test.group('Preço da reserva', () => {
  test('cobra cada noite', ({ assert }) => {
    assert.equal(calcularTotal(2, 24_000), 48_000)
  })

  test('dá desconto a partir de sete noites', ({ assert }) => {
    assert.equal(calcularTotal(7, 10_000), 63_000)
  })

  test('recusa zero noites', ({ assert }) => {
    assert.throws(() => calcularTotal(0, 24_000), 'A reserva precisa de uma noite ou mais')
  })
})
```

```bash
node ace test unit
```

```text Um deles falhou
❯ Preço da reserva / dá desconto a partir de sete noites
- Expected  - 1
+ Received  + 1
- 63000
+ 70000
ℹ AssertionError: expected 70000 to equal 63000
 FAILED
Tests  2 passed, 1 failed (3)
```

O teste diz o que esperava e o que veio. A regra era “**a partir** de sete”, e o código tem `noites > 7`. Esse erro de uma unidade é dos mais comuns, e o teste na **borda** é o que o pega. Troque por `>= 7`:

```bash
node ace test unit
```

```text Saída
  ✔ cobra cada noite (0.63ms)
  ✔ dá desconto a partir de sete noites (0.18ms)
  ✔ recusa zero noites (0.41ms)
 PASSED
Tests  3 passed (3)
```

## Rodar só o que interessa

| Comando | Efeito |
| --- | --- |
| `node ace test --watch` | Repete quando você salva |
| `node ace test --files="preco"` | Só um arquivo |
| `node ace test --tests="cobra cada noite"` | Só um teste, pelo nome |
| `node ace test --failed` | Só os que falharam da última vez |
| `node ace test --bail` | Para no primeiro erro |

## O ambiente de teste

O comando liga o sistema com `NODE_ENV=test`, e o arquivo `.env.test` troca o que for diferente. O kit já aponta para **outro banco**. Confira isso antes de rodar pela primeira vez: os testes apagam dados.

O que vale para todos os testes, como criar as tabelas, fica em `tests/bootstrap.ts`.

> [!nao] Testes que dependem um do outro
>
> Se o segundo só passa depois do primeiro, um dia a ordem muda e tudo quebra. Cada teste prepara o seu próprio cenário.

> [!sim] Comece pelo que dói
>
> Dinheiro, datas e permissões. Depois, todo defeito encontrado vira um teste **antes** do conserto. Assim ele não volta.

> [!atencao] Muitos casos, um teste
>
> Com `.with([{ noites: 1, total: 100 }, { noites: 7, total: 630 }])`, o Japa repete o mesmo teste para cada linha. É ótimo para tabelas de preço e para bordas.
