> [!definicao]
>
> **AngularJS** é o framework de 2010, a versão 1. **Angular**, sem “JS”, é o de 2016 em diante, da versão 2 até a de hoje. Mudaram a linguagem, a ideia e quase todos os nomes. Um **não** é a versão nova do outro.

> [!analogia] Dois primos com o mesmo sobrenome
>
> Você liga para o João Silva e atende outro João Silva. Mesma família, até parecidos na foto. Mas a profissão é outra, a cidade é outra, e o conselho que serve para um **não serve** para o segundo.

```animacao
primos-de-mesmo-nome-angular
```

## Reconhecer em cinco segundos

Isto é AngularJS:

```html
<div ng-app="clinica" ng-controller="FilaCtrl">
  <input ng-model="nome" />
  <li ng-repeat="pet in pets">{{ pet.nome }}</li>
</div>
```

```js
angular.module('clinica', []).controller('FilaCtrl', function ($scope) {
  $scope.pets = [{ nome: 'Pipoca' }];
});
```

E isto é Angular:

```ts fila.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-fila',
  template: `
    @for (pet of pets(); track pet.nome) {
      <li>{{ pet.nome }}</li>
    }
  `,
})
export class Fila {
  protected readonly pets = signal([{ nome: 'Pipoca' }]);
}
```

| | AngularJS | Angular |
| --- | --- | --- |
| Pacote no npm | `angular` | `@angular/core` |
| Linguagem | JavaScript | TypeScript |
| A tela se organiza em | *Controllers* e `$scope` | Componentes |
| Repetir | `ng-repeat` | `@for` |
| Perceber mudança | Conferia tudo, em voltas, até parar de mudar | Signals avisam o que mudou |
| Suporte | Encerrado em 31 de dezembro de 2021 | Duas versões por vez |

As chaves duplas e a injeção de dependência ficaram na família. O resto, não.

## Por que isso confunde até hoje

O primeiro nome da versão nova era “Angular 2”. Depois veio a 4, sem passar pela 3, e o time passou a dizer só **Angular**. Buscas antigas, vagas e até livros misturam os dois.

> [!sim] Procurando ajuda
>
> Escreva a versão: “angular 22 formulário”. E confira a data da resposta.

## Herdei um sistema em AngularJS

Ele continua funcionando. O problema é que falha de segurança **não é mais consertada**, e cada ano há menos gente que conhece.

| Caminho | Quando |
| --- | --- |
| Reescrever tela por tela, com os dois vivos | Sistema grande, em uso todo dia |
| Reescrever tudo e trocar de uma vez | Sistema pequeno, com regra bem conhecida |
| Deixar como está, isolado | Uso interno, sem dado sensível, com data para morrer |

No primeiro caminho, o jeito mais direto é a **divisão por endereço**: `/agenda` já abre o Angular novo, e o resto cai no antigo. Cada tela migrada muda de lado. O servidor faz a divisão, e nenhum dos dois sabe do outro.

Para trocar um **pedaço** dentro da página antiga, um [Angular Elements](/conceitos/angular-elements) entra como uma etiqueta comum.

Existe também o `@angular/upgrade`, que roda os dois na mesma página e troca serviços entre eles. É poderoso e trabalhoso: os dois frameworks são baixados juntos. Use quando a divisão por endereço não for possível.

> [!nao] Procurar um conversor automático
>
> Não há. As ideias são diferentes demais. O que se aproveita é o conhecimento da **regra**, e os testes que descrevem o que o sistema faz.

## Comece pelo que não tem tela

**Uma ordem que costuma funcionar**

```fluxo
Testes de ponta a ponta no sistema antigo
Regras puras, copiadas para TypeScript
Uma tela pequena e pouco usada
As telas do dia a dia
Desligar o antigo
```

Os testes do primeiro passo abrem o navegador, e por isso valem para os dois sistemas. Eles dizem se a tela nova faz o que a velha fazia.

> [!atencao] E o Angular 2 a 20?
>
> São da mesma família do atual. Para esses, existe o caminho automático: [`ng update`](/conceitos/ng-update), uma versão por vez.
