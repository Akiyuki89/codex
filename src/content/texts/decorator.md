## Definição

> [!definicao]
>
> O **Decorator** (Decorador ou “Embrulho”) é um padrão que permite adicionar novos comportamentos ou funcionalidades a um objeto dinamicamente (com o sistema rodando), simplesmente colocando esse objeto dentro de outros objetos que contêm essas novas habilidades.

> [!analogia] A analogia das roupas de inverno
>
> Imagine que você vai sair de casa e está frio. Você (o objeto original) veste uma camiseta base. Se o frio aumentar, você não precisa alterar o seu DNA para se tornar resistente à neve (o que seria equivalente a alterar o código da classe original). Em vez disso, você “veste” um suéter por cima. Se começar a chover, você veste uma capa de chuva por cima de tudo.
>
> Você foi envolvido por camadas. Cada roupa nova (Decorator) adiciona um novo comportamento (aquecimento, impermeabilidade) à camada de baixo, sem alterar quem você é por baixo daquilo tudo. E o melhor: você pode combinar as roupas na ordem e quantidade que quiser.

---

Na programação, imagine que você tem um sistema simples de envio de mensagens. Se o cliente pede que a mensagem seja comprimida para ocupar menos espaço e, depois, que ela seja criptografada, você não precisa criar uma classe nova e engessada chamada `MensagemComprimidaECriptografada`.

Você pega a mensagem base, embrulha no Decorador de Compressão, e depois embrulha o resultado no Decorador de Criptografia. O código final executa as camadas uma a uma:

```fluxo
Mensagem
Compressão
Criptografia
```

> [!sim] Por que ele é útil?
>
> - **Flexibilidade extrema em tempo real:** você pode misturar, combinar, ligar e desligar dezenas de comportamentos diferentes na hora em que o sistema está rodando, sem criar uma árvore infinita e caótica de subclasses para cada combinação possível.
> - **Respeita a regra de não mexer em time que está ganhando:** você consegue adicionar recursos novos, complexos e pesados a um objeto antigo sem encostar em uma vírgula do código original dele, evitando quebrar o que já funciona.
> - **Divisão de responsabilidades:** em vez de ter uma classe “Deus” que faz 20 coisas ao mesmo tempo, você divide cada funcionalidade (comprimir, criptografar, formatar) em pequenos decoradores independentes.

## Código de exemplo

O **Decorator** adiciona comportamentos a um objeto envolvendo-o com novas camadas, sem alterar sua classe original.

- **Contrato e objeto base:** `coffee.ts`
- **Decorator base:** `coffee.decorator.ts`
- **Decorators concretos:** `concrete-decorators.ts`
- **Configuração no NestJS:** `coffee.module.ts`
- **Cliente:** `coffee.service.ts`

```ts coffee.ts
export const COFFEE = Symbol('COFFEE');

export interface Coffee {
  getDescription(): string;
  getPrice(): number;
}

export class Espresso implements Coffee {
  getDescription(): string {
    return 'Espresso';
  }

  getPrice(): number {
    return 6;
  }
}
```

```ts coffee.decorator.ts
import { Coffee } from './coffee';

export abstract class CoffeeDecorator implements Coffee {
  constructor(protected readonly coffee: Coffee) {}

  abstract getDescription(): string;
  abstract getPrice(): number;
}
```

```ts concrete-decorators.ts
import { CoffeeDecorator } from './coffee.decorator';

export class MilkDecorator extends CoffeeDecorator {
  getDescription(): string {
    return `${this.coffee.getDescription()} + leite`;
  }

  getPrice(): number {
    return this.coffee.getPrice() + 2;
  }
}

export class CaramelDecorator extends CoffeeDecorator {
  getDescription(): string {
    return `${this.coffee.getDescription()} + caramelo`;
  }

  getPrice(): number {
    return this.coffee.getPrice() + 3;
  }
}
```

```ts coffee.module.ts
import { Module } from '@nestjs/common';
import { COFFEE, Coffee, Espresso } from './coffee';
import { CoffeeService } from './coffee.service';
import { CaramelDecorator, MilkDecorator } from './concrete-decorators';

@Module({
  providers: [
    Espresso,
    {
      provide: COFFEE,
      inject: [Espresso],
      useFactory: (espresso: Espresso): Coffee => {
        return new CaramelDecorator(
          new MilkDecorator(espresso),
        );
      },
    },
    CoffeeService,
  ],
})
export class CoffeeModule {}
```

```ts coffee.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { COFFEE, type Coffee } from './coffee';

@Injectable()
export class CoffeeService {
  constructor(
    @Inject(COFFEE)
    private readonly coffee: Coffee,
  ) {}

  getOrder() {
    return {
      description: this.coffee.getDescription(),
      price: this.coffee.getPrice(),
    };
  }
}
```


### Resultado

```ts
{
  description: 'Espresso + leite + caramelo',
  price: 11
}
```

### A essência do Decorator

```ts
const coffee = new CaramelDecorator(
  new MilkDecorator(
    new Espresso(),
  ),
);
```

Todas as camadas implementam `Coffee`, delegam para o objeto interno e acrescentam comportamento.

---

> [!atencao] Não confunda com os decorators do NestJS
>
> O `@Injectable()` tem o mesmo nome, mas é um conceito diferente, porque a indústria aparentemente tinha poucos substantivos disponíveis.

## Animação de exemplo

```animacao
decorator
```
