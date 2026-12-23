## Definição

> [!definicao]
>
> O **Module** (Módulo) serve para **agrupar peças de código que pertencem ao mesmo assunto** e criar uma fronteira isolando isso do resto do sistema.

> [!analogia] A analogia dos departamentos de uma empresa
>
> Imagine uma grande empresa. Ela é dividida em departamentos: RH, Financeiro e Vendas. O departamento Financeiro tem seus próprios cofres, planilhas confidenciais e regras internas. O pessoal de Vendas não pode simplesmente abrir a porta do Financeiro, fuçar nos cofres e pegar o dinheiro. Se Vendas precisa de aprovação de verba, eles vão até o balcão de atendimento e fazem um pedido formal.
>
> O Módulo é esse departamento. Ele junta tudo o que diz respeito a um assunto específico (ferramentas, regras e dados), esconde a bagunça interna trancando a porta, e só abre uma “janela de atendimento” controlada para o resto da empresa falar com ele.

---

> [!atencao] Ele não é um padrão clássico
>
> O Module tem uma pegada parecida com a [Injeção de Dependência](/conceitos/dependency-injection): ele não é um padrão de projeto clássico daquele grupo original de padrões criacionais/estruturais, mas sim um padrão de arquitetura e organização de código.

Na programação (especialmente em frameworks como o NestJS, no backend, e o Angular, no frontend), em vez de ter um sistema gigante onde qualquer arquivo mexe com qualquer coisa, você quebra o software em módulos (ex.: Módulo de Usuários, Módulo de Faturamento, Módulo de Autenticação).

Dentro do módulo de Faturamento ficam as regras de negócio e conexões de banco de dados exclusivas para lidar com dinheiro. O resto do aplicativo não sabe como a cobrança é processada nos bastidores; apenas chama o módulo pelo “balcão” e espera a resposta.

> [!sim] Por que ele é útil?
>
> - **Privacidade (encapsulamento):** o módulo protege suas lógicas internas. Ele só “exporta” para o resto do sistema aquilo que é seguro e necessário que os outros vejam. Funções sensíveis ficam escondidas lá dentro.
> - **Organização orientada ao problema:** se der um bug no cálculo do frete, você sabe exatamente em qual “gaveta” (módulo) do projeto procurar. O código fica agrupado pelo domínio de negócio, e não espalhado numa sopa de arquivos.
> - **Passaporte para microsserviços:** se o seu Módulo de Faturamento for muito bem feito e isolado, no dia em que o seu sistema crescer demais, você pode literalmente “arrancar” esse módulo de lá de dentro e transformá-lo em um microsserviço independente com pouquíssimo esforço de reescrita.

## Código de exemplo

O **Module Pattern** encapsula estado e funções privadas, expondo apenas uma API pública.

### Forma clássica com closure

```ts counter.ts
export const counter = (() => {
  let count = 0;

  function validate(value: number): void {
    if (value < 0) {
      throw new Error('Valor inválido');
    }
  }

  function increment(): void {
    validate(count);
    count++;
  }

  function get(): number {
    return count;
  }

  return {
    increment,
    get,
  };
})();
```

```ts main.ts
import { counter } from './counter';

counter.increment();

console.log(counter.get()); // 1

// counter.count       ❌ privado
// counter.validate()  ❌ privado
```


A essência é:

```ts
return {
  increment,
  get,
};
```

Somente o que é retornado fica público. O restante permanece preso no [closure](/conceitos/escopo-e-closures).

### Forma moderna com ES Modules

Hoje, JavaScript e TypeScript já possuem módulos nativos. Só o que tem `export` fica público:

```ts counter.ts
let count = 0;

function validate(): void {
  if (count < 0) {
    throw new Error('Estado inválido');
  }
}

export function increment(): void {
  validate();
  count++;
}

export function get(): number {
  return count;
}
```


### Adaptação no NestJS

```ts counter.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class CounterService {
  private count = 0;

  private validate(): void {
    if (this.count < 0) {
      throw new Error('Estado inválido');
    }
  }

  increment(): void {
    this.validate();
    this.count++;
  }

  get(): number {
    return this.count;
  }
}
```

```ts counter.module.ts
import { Module } from '@nestjs/common';
import { CounterService } from './counter.service';

@Module({
  providers: [CounterService],
  exports: [CounterService],
})
export class CounterModule {}
```


No NestJS, `private` protege a implementação e o `exports` do módulo define o que outros módulos podem acessar.

---

> [!atencao] Só não confunda as duas coisas
>
> O `@Module()` do Nest organiza dependências; o **Module Pattern** clássico usa escopo e closure para esconder estado. Humanos deram o mesmo nome a conceitos relacionados, mas não idênticos, porque clareza aparentemente era opcional.

## Animação de exemplo

```animacao
module
```
