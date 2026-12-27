> [!definicao]
>
> **Injeção de dependência** (DI, *dependency injection*) é um combinado: a classe **pede** o que precisa, e alguém **entrega pronto**. No Angular, o pedido se faz com **`inject()`**, e quem entrega se chama **injetor**.

> [!analogia] A recepção do hotel
>
> No quarto, você liga e pede uma toalha. Não quer saber se ela veio da lavanderia ou de um armário novo. Se o hotel trocar de fornecedor, seu pedido **continua igual**. O `inject` é o telefone; o injetor é a recepção.

```animacao
recepcao-do-hotel-angular
```

## Sem e com

```ts sem-injecao.ts
class Correio {
  enviar(texto: string) {
    return `e-mail: ${texto}`;
  }
}

export class LembreteRigido {
  private readonly correio = new Correio();

  avisar() {
    return this.correio.enviar('Vacina amanhã');
  }
}
```

Esta classe **fabrica** o correio. Para testá-la, você mandaria e-mail de verdade. Para trocar por mensagem de celular, teria de mexer nela.

```ts correio.ts
import { Service } from '@angular/core';

@Service()
export class Correio {
  enviar(texto: string) {
    return `e-mail: ${texto}`;
  }
}
```

```ts lembrete.ts
import { Service, inject } from '@angular/core';
import { Correio } from './correio';

@Service()
export class Lembrete {
  private readonly correio = inject(Correio);

  avisar() {
    return this.correio.enviar('Vacina amanhã');
  }
}
```

Agora ela **pede**. Quem decide qual correio entregar está do lado de fora.

## O ganho aparece no teste

```ts lembrete.spec.ts
import { TestBed } from '@angular/core/testing';
import { Correio } from './correio';
import { Lembrete } from './lembrete';

it('avisa sem mandar e-mail de verdade', () => {
  TestBed.configureTestingModule({
    providers: [{ provide: Correio, useValue: { enviar: (t: string) => `falso: ${t}` } }],
  });
  expect(TestBed.inject(Lembrete).avisar()).toBe('falso: Vacina amanhã');
});
```

A classe `Lembrete` não mudou uma linha. Quem trocou a peça foi a “recepção”.

## O que acontece no pedido

**Um inject(Correio)**

```fluxo
O Lembrete pede: `inject(Correio)`
O injetor procura um exemplar já pronto
Se não houver, procura a receita e cria um
Guarda o exemplar e entrega
O próximo pedido recebe o mesmo
```

Se não houver exemplar nem receita, vem o erro mais famoso do assunto:

```text Console
NG0201: No provider found for `_Correio`. Find more at https://v22.angular.dev/errors/NG0201
```

Ele quer dizer “ninguém me ensinou a criar isso”. O `_` na frente do nome vem da montagem, que renomeia a classe por dentro. As causas comuns: faltou o `@Service()`, faltou um `provideAlgumaCoisa()` no `app.config.ts`, ou o serviço usa `autoProvided: false` e não foi listado em `providers`.

## inject ou construtor

O jeito antigo pede pelos parâmetros do construtor:

```ts estilo-antigo.ts
import { Injectable } from '@angular/core';
import { Correio } from './correio';

@Injectable({ providedIn: 'root' })
export class LembreteAntigo {
  constructor(private readonly correio: Correio) {}
}
```

Os dois funcionam, mas a documentação recomenda **`inject`**: o tipo vem sozinho, a herança fica menos trabalhosa e ele serve também em funções, como [guards](/conceitos/guards-no-angular). O comando `ng generate @angular/core:inject` converte o projeto.

> [!nao] Chamar `inject` dentro de um clique
>
> Ele só funciona **enquanto a classe está nascendo**. Peça num campo da classe e use depois. O motivo está em [contexto de injeção](/conceitos/contexto-de-injecao-no-angular).

> [!atencao] Não é coisa do Angular
>
> A ideia vale em qualquer linguagem: [injeção de dependência](/conceitos/dependency-injection) é um padrão de projeto. O Angular só já traz a recepção montada.
