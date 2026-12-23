## Definição

> [!definicao]
>
> O **Builder** (Construtor) é um padrão usado para criar objetos complexos **passo a passo**. Ele evita que você tenha que lidar com uma lista gigantesca e confusa de configurações, todas de uma vez só, na hora de montar alguma coisa.

> [!analogia] A analogia do lanche customizado (estilo Subway)
>
> Imagine tentar pedir um sanduíche passando todas as instruções de uma vez só e na ordem exata: *“Quero um pão italiano, de 15 cm, com queijo prato, sem alface, com tomate, sem cebola, com maionese, sem mostarda e aquecido”*. É fácil errar ou esquecer algo, certo?
>
> No modelo do Builder, você monta o pedido por etapas. O atendente (o “construtor”) te guia: primeiro você escolhe o pão, depois o recheio, depois os vegetais. Se você não quiser cebola, simplesmente pula essa etapa. No final do processo, ele fecha o pedido e te entrega o lanche perfeitamente montado.

---

Na programação, quando um objeto tem dezenas de opções ou parâmetros (tamanho, cor, formato, itens extras etc.), tentar criar tudo numa linha só gera um código bagunçado e difícil de ler.

O Builder permite que você adicione essas características de forma separada e, no final, chame um comando que junta tudo e te devolve o objeto pronto:

```fluxo
.adicionarQueijo()
.adicionarTomate()
.construir()
```

> [!sim] Por que ele é útil?
>
> - **Código limpo e legível:** é muito mais fácil ler um passo a passo do que tentar decifrar uma linha de código com 15 parâmetros seguidos.
> - **Fim dos campos “vazios”:** você só configura o que realmente precisa. Se o objeto não tem uma característica específica, você simplesmente ignora aquela etapa em vez de ter que preencher aquele espaço com “nulo” ou “zero”.
> - **Controle do processo:** permite que você vá montando as partes do objeto em diferentes momentos ou arquivos do sistema, adiando a finalização para quando tudo estiver realmente pronto.

## Código de exemplo

O **Builder** constrói um objeto complexo passo a passo, sem entupir o construtor com quinze parâmetros, aquela tradição humana de transformar código simples em formulário de imposto.

- **Produto:** `burger.ts`
- **Builder:** `burger.builder.ts`
- **Director:** `burger.director.ts` conhece receitas prontas e organiza os passos.
- **Módulo:** `burger.module.ts`
- **Cliente:** `burger.controller.ts`

```ts burger.ts
export class Burger {
  ingredients: string[] = [];
}
```

```ts burger.builder.ts
import { Injectable } from '@nestjs/common';
import { Burger } from './burger';

@Injectable()
export class BurgerBuilder {
  private burger = new Burger();

  reset(): this {
    this.burger = new Burger();
    return this;
  }

  addPaoBase(): this {
    this.burger.ingredients.push('Pão');
    return this;
  }

  addCarne(): this {
    this.burger.ingredients.push('Carne');
    return this;
  }

  addQueijo(): this {
    this.burger.ingredients.push('Queijo');
    return this;
  }

  addSalada(): this {
    this.burger.ingredients.push('Salada');
    return this;
  }

  addPaoTopo(): this {
    this.burger.ingredients.push('Pão superior');
    return this;
  }

  build(): Burger {
    const result = this.burger;
    this.reset();

    return result;
  }
}
```

```ts burger.director.ts
import { Injectable } from '@nestjs/common';
import { Burger } from './burger';
import { BurgerBuilder } from './burger.builder';

@Injectable()
export class BurgerDirector {
  constructor(
    private readonly builder: BurgerBuilder,
  ) {}

  construirClassico(): Burger {
    return this.builder
      .reset()
      .addPaoBase()
      .addCarne()
      .addQueijo()
      .addSalada()
      .addPaoTopo()
      .build();
  }

  construirDuplo(): Burger {
    return this.builder
      .reset()
      .addPaoBase()
      .addCarne()
      .addQueijo()
      .addCarne()
      .addQueijo()
      .addPaoTopo()
      .build();
  }
}
```

```ts burger.module.ts
import { Module } from '@nestjs/common';
import { BurgerBuilder } from './burger.builder';
import { BurgerController } from './burger.controller';
import { BurgerDirector } from './burger.director';

@Module({
  controllers: [BurgerController],
  providers: [
    BurgerBuilder,
    BurgerDirector,
  ],
  exports: [BurgerBuilder, BurgerDirector],
})
export class BurgerModule {}
```

```ts burger.controller.ts
import { Controller, Get } from '@nestjs/common';
import { Burger } from './burger';
import { BurgerBuilder } from './burger.builder';
import { BurgerDirector } from './burger.director';

@Controller('burgers')
export class BurgerController {
  constructor(
    private readonly director: BurgerDirector,
    private readonly builder: BurgerBuilder,
  ) {}

  @Get('classico')
  classico(): Burger {
    return this.director.construirClassico();
  }

  @Get('customizado')
  customizado(): Burger {
    return this.builder
      .reset()
      .addPaoBase()
      .addCarne()
      .addSalada()
      .addPaoTopo()
      .build();
  }
}
```

> [!atencao] Por que cada receita começa com `reset()`?
>
> No NestJS, o `BurgerBuilder` é um [Singleton](/conceitos/singleton): todos usam a mesma instância. Sem o `reset()`, os ingredientes de um pedido abandonado no meio iriam parar no próximo hambúrguer. Pelo mesmo motivo, monte tudo em uma sequência só, sem `await` no meio.

### A essência do Builder

Os métodos retornam `this`, permitindo construção fluente:

```ts
const burger = builder
  .addPaoBase()
  .addCarne()
  .addQueijo()
  .addPaoTopo()
  .build();
```

O **Builder** cria o objeto por partes. O **Director** é opcional e apenas organiza receitas reutilizáveis.

## Animação de exemplo

```animacao
builder
```
