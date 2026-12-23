## Definição

> [!definicao]
>
> O **Abstract Factory** (Fábrica Abstrata) é como uma “fábrica de famílias”. Ele é usado quando você precisa criar **famílias de coisas que combinam entre si**, sem que o código precise saber os detalhes específicos de cada uma.

> [!analogia] A analogia da loja de móveis
>
> Imagine que você está mobiliando uma sala e escolhe a decoração no estilo “Vitoriano”. Você vai precisar de uma cadeira, uma mesa e um sofá. Para garantir que nada fique esquisito, você não compra peças aleatórias em lojas diferentes. Você vai até a “Fábrica Vitoriana” e pede os três móveis. A fábrica garante que todos eles tenham o mesmo design e combinem perfeitamente.
>
> Se amanhã você decidir mudar toda a sala para o estilo “Moderno”, você não precisa trocar peça por peça, correndo o risco de misturar os estilos. Você simplesmente troca de fornecedor, acionando a “Fábrica Moderna”, e ela te entregará uma nova família completa de móveis modernos.

---

Na programação, o Abstract Factory agrupa a criação de objetos relacionados. Se o seu aplicativo precisa desenhar botões, janelas e menus, e ele roda tanto em Windows quanto em Mac, a Fábrica Abstrata garante que o sistema não crie um botão com visual de Mac dentro de uma janela do Windows.

Você simplesmente pede à fábrica certa para desenhar a tela, e ela cuida de gerar todas as peças compatíveis.

> [!sim] Por que ele é útil?
>
> - **Garante a compatibilidade:** você tem a tranquilidade de que todas as peças criadas por aquela fábrica vão funcionar perfeitamente juntas.
> - **Troca rápida de contexto:** se você precisar mudar todo o comportamento ou visual de um sistema (como trocar do tema claro para o escuro), basta substituir a fábrica que está sendo usada em um único ponto do código, e tudo muda automaticamente.
> - **Organização extrema:** o código principal não faz ideia de como desenhar um botão de Mac ou de Windows. Ele apenas diz “me dê um botão”, e a fábrica que estiver ativa no momento entrega o modelo correto.

## Código de exemplo

O **Abstract Factory** cria uma família inteira de objetos compatíveis:

```ramos
GuiFactory
createButton()
createCheckbox()
```

A fábrica escolhida define se todos os componentes serão `Dark` ou `Light`. Cada arquivo tem um papel no pattern:

- **Contratos dos produtos:** `components.interface.ts`
- **Produtos concretos:** `components.ts`
- **Fábrica abstrata:** `gui.factory.ts`
- **Fábricas concretas:** `concrete-factories.ts`
- **Configuração no módulo:** `gui.module.ts`
- **Cliente:** `gui.service.ts`

```ts components.interface.ts
export interface Button {
  render(): string;
}

export interface Checkbox {
  render(): string;
}
```

```ts components.ts
import { Injectable } from '@nestjs/common';
import { Button, Checkbox } from './components.interface';

@Injectable()
export class DarkButton implements Button {
  render(): string {
    return 'Botão Dark';
  }
}

@Injectable()
export class DarkCheckbox implements Checkbox {
  render(): string {
    return 'Checkbox Dark';
  }
}

@Injectable()
export class LightButton implements Button {
  render(): string {
    return 'Botão Light';
  }
}

@Injectable()
export class LightCheckbox implements Checkbox {
  render(): string {
    return 'Checkbox Light';
  }
}
```

```ts gui.factory.ts
import { Button, Checkbox } from './components.interface';

export const GUI_FACTORY = Symbol('GUI_FACTORY');

export interface GuiFactory {
  createButton(): Button;
  createCheckbox(): Checkbox;
}
```

```ts concrete-factories.ts
import { Injectable } from '@nestjs/common';
import {
  DarkButton,
  DarkCheckbox,
  LightButton,
  LightCheckbox,
} from './components';
import { Button, Checkbox } from './components.interface';
import { GuiFactory } from './gui.factory';

@Injectable()
export class DarkGuiFactory implements GuiFactory {
  constructor(
    private readonly button: DarkButton,
    private readonly checkbox: DarkCheckbox,
  ) {}

  createButton(): Button {
    return this.button;
  }

  createCheckbox(): Checkbox {
    return this.checkbox;
  }
}

@Injectable()
export class LightGuiFactory implements GuiFactory {
  constructor(
    private readonly button: LightButton,
    private readonly checkbox: LightCheckbox,
  ) {}

  createButton(): Button {
    return this.button;
  }

  createCheckbox(): Checkbox {
    return this.checkbox;
  }
}
```

```ts gui.module.ts
import { Module } from '@nestjs/common';
import {
  DarkButton,
  DarkCheckbox,
  LightButton,
  LightCheckbox,
} from './components';
import { DarkGuiFactory, LightGuiFactory } from './concrete-factories';
import { GUI_FACTORY } from './gui.factory';
import { GuiService } from './gui.service';

@Module({
  providers: [
    DarkButton,
    DarkCheckbox,
    LightButton,
    LightCheckbox,
    DarkGuiFactory,
    LightGuiFactory,
    {
      provide: GUI_FACTORY,
      useExisting: DarkGuiFactory,
    },
    GuiService,
  ],
  exports: [GUI_FACTORY, GuiService],
})
export class GuiModule {}
```

```ts gui.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { GUI_FACTORY, type GuiFactory } from './gui.factory';

@Injectable()
export class GuiService {
  constructor(
    @Inject(GUI_FACTORY)
    private readonly factory: GuiFactory,
  ) {}

  render() {
    const button = this.factory.createButton();
    const checkbox = this.factory.createCheckbox();

    return {
      button: button.render(),
      checkbox: checkbox.render(),
    };
  }
}
```

Para usar o tema claro, altere apenas esta linha do módulo:

```ts
useExisting: LightGuiFactory,
```

### A essência do Abstract Factory

```ts
const button = factory.createButton();
const checkbox = factory.createCheckbox();
```

O cliente não conhece `DarkButton` ou `LightButton`. Ele conhece somente `GuiFactory`, `Button` e `Checkbox`.

Assim, todos os componentes pertencem à mesma família, evitando aquele belo desastre visual de botão dark com checkbox light.

## Animação de exemplo

```animacao
abstract-factory
```
