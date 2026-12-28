> [!definicao]
>
> Um **teste automático** é um código que usa o seu código e **confere** o resultado. O projeto novo já vem com o **Vitest**, que roda os testes, e com o **TestBed**, que monta um Angular de mentirinha para o componente viver.

> [!analogia] O simulado antes da prova
>
> Você pode descobrir que não sabe crase no dia do vestibular, ou num domingo, em casa, com tempo de estudar. O simulado erra **no lugar barato**. E dá para repetir quantas vezes quiser.

```animacao
simulado-antes-da-prova-angular
```

## O primeiro teste

Uma função pura não precisa de Angular nenhum:

```ts dose.ts
export function dose(peso: number): number {
  if (peso <= 0) throw new Error('Peso inválido');
  return Math.round(peso * 0.5 * 10) / 10;
}
```

```ts dose.spec.ts
import { dose } from './dose';

describe('dose', () => {
  it('calcula meio ml por quilo', () => {
    expect(dose(4.2)).toBe(2.1);
  });

  it('recusa peso zero', () => {
    expect(() => dose(0)).toThrow('Peso inválido');
  });
});
```

| Palavra | Diz |
| --- | --- |
| `describe` | O assunto deste grupo |
| `it` | Uma frase que deve ser verdade |
| `expect(...).toBe(...)` | A conferência |

O arquivo termina em **`.spec.ts`** e mora ao lado do que ele testa.

## Rodar

```bash
ng test
```

```text Saída
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

Ele fica **aberto**, e repete os testes a cada arquivo salvo. No servidor de integração, onde existe a variável `CI`, roda uma vez e termina. Para forçar isso na sua máquina, use `ng test --no-watch`.

Quando algo quebra, a mensagem mostra o esperado e o recebido:

```text Saída, com o cálculo errado de propósito
AssertionError: expected 4.2 to be 2.1 // Object.is equality

- Expected
+ Received

- 2.1
+ 4.2
```

## Onde o TestBed entra

Um serviço com [`inject`](/conceitos/injecao-de-dependencia-no-angular) ou um componente precisam do Angular por perto. O **`TestBed`** (“bancada de testes”) dá isso:

| Você quer testar | Precisa do TestBed? |
| --- | --- |
| Função pura, pipe sem dependência, reducer | Não |
| [Serviço](/conceitos/testar-servicos-no-angular) com `inject` | Sim |
| [Componente](/conceitos/testar-componentes-no-angular) | Sim |
| [Rota](/conceitos/testar-rotas-no-angular), [HTTP](/conceitos/testar-http-no-angular) | Sim |

## Quanto de cada tipo

```ramos
Testes
  Muitos, em milissegundos
    Funções e serviços
  Alguns
    Componentes, com clique e texto
  Poucos, em segundos
    Ponta a ponta, no navegador
```

> [!sim] Teste uma **regra**
>
> “Não marca dois pets na mesma hora.” Se a regra quebrar, alguém reclama.

> [!nao] Teste um **detalhe**
>
> “O campo privado `_lista` tem três itens.” Você muda o nome, o teste cai, e nada estava errado.

## Onde os testes rodam

Por padrão, no Node, com uma imitação do navegador chamada **jsdom**. É rápida, mas não desenha: não sabe se um botão ficou atrás do outro, nem mede tamanho. Para esses casos, o `ng test --browsers=chromium` usa um navegador de verdade, depois de instalar o `@vitest/browser-playwright`.

> [!nao] Buscar 100% de cobertura
>
> O `ng test --coverage` mostra as linhas que nenhum teste tocou. Serve para **achar buracos**. Como meta, produz testes que passam por tudo e não conferem nada.

> [!atencao] Projeto antigo
>
> Até a versão 20, o padrão era Karma com Jasmine, e ele ainda funciona. Muda pouco no texto dos testes. Há um conversor, ainda **experimental**: `ng g @schematics/angular:refactor-jasmine-vitest`.
