## Definição

> [!definicao]
>
> O **Prototype** (Protótipo) é um padrão que permite criar novos objetos **clonando** um objeto que já existe, em vez de construí-lo do zero usando comandos de criação.

> [!analogia] A analogia do exército no videogame
>
> Imagine que você está jogando um game de estratégia e precisa criar um exército de 1.000 soldados. Cada soldado tem dezenas de características: força, armadura, cor do uniforme, tipo de arma etc. Se o computador fosse calcular e montar cada soldado do zero, o jogo ficaria muito lento.
>
> Em vez disso, o sistema cria um único soldado perfeito: o protótipo. Para os outros 999, ele age como uma máquina de xerox (ou um “Ctrl+C, Ctrl+V”), fazendo cópias exatas e instantâneas daquele primeiro soldado. Se você quiser um capitão, você simplesmente clona um soldado comum e faz uma pequena alteração na cópia, adicionando um capacete diferente.

---

Na programação, o Prototype funciona exatamente como esse botão de clonar. Se você tem um objeto que foi muito “caro” ou demorado para ser montado (porque o sistema precisou ler um arquivo grande ou buscar várias informações na internet para preenchê-lo), você não quer repetir esse processo.

Você apenas pega esse objeto pronto, tira uma cópia da memória e usa a versão clonada.

> [!sim] Por que ele é útil?
>
> - **Economia de processamento:** evita o custo e a lentidão de reconstruir objetos complexos desde a estaca zero.
> - **Captura o “momento atual”:** ao contrário de criar um objeto novo (que nasce “em branco”), o clone copia o objeto exatamente como ele está naquele momento, com todos os dados e preenchimentos já feitos.
> - **Reduz o número de arquivos:** evita que você precise criar dezenas de classes diferentes de código apenas para representar pequenas variações de uma mesma coisa.

## Código de exemplo

O **Prototype** cria novos objetos clonando um modelo pronto, evitando repetir uma inicialização cara, porque reconstruir tudo do zero seria um hobby pouco produtivo.

- **Contrato:** `prototype.interface.ts`
- **Prototype concreto:** `enemy.ts`
- **Serviço NestJS:** `enemy-spawner.service.ts`
- **Cliente:** `enemy.controller.ts`
- **Módulo:** `enemy.module.ts`

```ts prototype.interface.ts
export interface Prototype<T> {
  clone(): T;
}
```

```ts enemy.ts
import { Prototype } from './prototype.interface';

export class Enemy implements Prototype<Enemy> {
  constructor(
    public model: string,
    public stats: {
      health: number;
      damage: number;
    },
    public ai: {
      aggression: number;
      abilities: string[];
    },
    public position = { x: 0, y: 0 },
  ) {}

  clone(): Enemy {
    return new Enemy(
      this.model,
      { ...this.stats },
      {
        ...this.ai,
        abilities: [...this.ai.abilities],
      },
      { ...this.position },
    );
  }
}
```

```ts enemy-spawner.service.ts
import { Injectable } from '@nestjs/common';
import { Enemy } from './enemy';

@Injectable()
export class EnemySpawnerService {
  private readonly prototype = new Enemy(
    'dinosaur-model.glb',
    {
      health: 100,
      damage: 30,
    },
    {
      aggression: 80,
      abilities: ['attack', 'roar'],
    },
  );

  spawn(x: number, y: number): Enemy {
    const enemy = this.prototype.clone();

    enemy.position = { x, y };

    return enemy;
  }
}
```

```ts enemy.controller.ts
import { Controller, Post } from '@nestjs/common';
import { Enemy } from './enemy';
import { EnemySpawnerService } from './enemy-spawner.service';

@Controller('enemies')
export class EnemyController {
  constructor(
    private readonly spawner: EnemySpawnerService,
  ) {}

  @Post('spawn')
  spawn(): Enemy {
    return this.spawner.spawn(10, 20);
  }
}
```

```ts enemy.module.ts
import { Module } from '@nestjs/common';
import { EnemySpawnerService } from './enemy-spawner.service';
import { EnemyController } from './enemy.controller';

@Module({
  controllers: [EnemyController],
  providers: [EnemySpawnerService],
})
export class EnemyModule {}
```

### A essência do Prototype

```ts
const newEnemy = prototype.clone();
```

O objeto original funciona como modelo. Cada clone recebe cópias próprias dos dados internos, evitando que alterar um inimigo modifique todos os outros, o tipo de bug que transforma um jogo em experimento social.

## Animação de exemplo

```animacao
prototype
```
