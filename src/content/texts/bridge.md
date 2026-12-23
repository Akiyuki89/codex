## Definição

> [!definicao]
>
> O **Bridge** (Ponte) é um padrão estrutural que “divide para conquistar”. Ele pega uma classe gigante ou um sistema que mistura duas coisas intimamente ligadas e as separa em duas hierarquias independentes (a “Abstração/Interface” e a “Implementação/Motor”), ligando as duas através de uma ponte.

> [!analogia] A analogia do controle remoto universal
>
> Imagine que você trabalha em uma fábrica de eletrônicos. Se você tentar criar um controle remoto fixo para cada aparelho, terá que desenhar um `ControleBasicoTV`, um `ControleAvancadoTV`, um `ControleBasicoDVD` e um `ControleAvancadoDVD`. Se a empresa inventar um ar-condicionado amanhã, o número de projetos explode.
>
> Com o padrão Bridge, você separa esses dois mundos. De um lado, você constrói apenas os controles (Básico, Avançado). Do outro, você constrói os aparelhos (TV, DVD, ar-condicionado).

---

O controle não sabe como a placa de vídeo da TV ou o motor do DVD funcionam por dentro. Ele apenas possui uma “ponte” (uma conexão genérica) que manda o sinal “Ligar” ou “Aumentar”. Dessa forma, qualquer controle pode se conectar a qualquer aparelho. Às vezes, o padrão é chamado, por engano, de *bridger*.

Na programação, o Bridge serve para evitar a temida “explosão de subclasses”. Imagine que você tem elementos visuais (`Botao`, `Janela`) e sistemas operacionais diferentes (`Windows`, `Linux`).

> [!nao] Sem o Bridge
>
> Você criaria `BotaoWindows`, `BotaoLinux`, `JanelaWindows` e `JanelaLinux`.

> [!sim] Com o Bridge
>
> Você isola os Elementos Visuais em um canto e os Motores de Desenho em outro, conectando-os.

---

Se o sistema precisar suportar o Mac amanhã, você só adiciona o motor do Mac, sem precisar reescrever todos os botões e janelas.

> [!sim] Por que ele é útil?
>
> - **Impede a explosão de arquivos:** transforma um problema de multiplicação (3 tipos de botão × 3 sistemas = 9 classes) em um problema de soma (3 botões + 3 sistemas = 6 classes), mantendo o código muito mais enxuto.
> - **Crescimento independente:** você pode alterar a aparência da interface (o controle remoto) sem ter que mexer ou correr o risco de quebrar o motor que faz o trabalho pesado (a TV).
> - **Troca em tempo real:** como os dois lados estão separados apenas por uma ponte, você pode desconectar o motor do Windows e plugar o motor do Linux com o programa ainda rodando.

## Código de exemplo

O **Bridge** separa dois eixos que variam independentemente:

- **Abstração:** `Circle`, `Square`
- **Implementação:** `RedColor`, `BlueColor`

Assim, você evita criar classes como `RedCircle`, `BlueCircle`, `RedSquare` e seguir multiplicando subclasses até o sistema pedir socorro.

- **Implementação:** `color.ts`
- **Abstração:** `shape.ts`
- **Abstrações concretas:** `shapes.ts`
- **Uso no NestJS:** `shape.service.ts`

```ts color.ts
export interface Color {
  apply(): string;
}

export class RedColor implements Color {
  apply(): string {
    return 'vermelho';
  }
}

export class BlueColor implements Color {
  apply(): string {
    return 'azul';
  }
}
```

```ts shape.ts
import { Color } from './color';

export abstract class Shape {
  constructor(protected readonly color: Color) {}

  abstract draw(): string;
}
```

```ts shapes.ts
import { Shape } from './shape';

export class Circle extends Shape {
  draw(): string {
    return `Círculo ${this.color.apply()}`;
  }
}

export class Square extends Shape {
  draw(): string {
    return `Quadrado ${this.color.apply()}`;
  }
}
```

```ts shape.service.ts
import { Injectable } from '@nestjs/common';
import { BlueColor, RedColor } from './color';
import { Circle, Square } from './shapes';

@Injectable()
export class ShapeService {
  render() {
    const red = new RedColor();
    const blue = new BlueColor();

    return [
      new Circle(red).draw(),
      new Circle(blue).draw(),
      new Square(red).draw(),
      new Square(blue).draw(),
    ];
  }
}
```


### Resultado

```ts
[
  'Círculo vermelho',
  'Círculo azul',
  'Quadrado vermelho',
  'Quadrado azul',
]
```

### A essência do Bridge

```ts
const shape = new Circle(new RedColor());

shape.draw();
```

A forma e a cor evoluem separadamente. Adicionar `Triangle` não exige recriar todas as cores, e adicionar `GreenColor` não exige criar uma classe para cada forma.

## Animação de exemplo

```animacao
bridge
```
