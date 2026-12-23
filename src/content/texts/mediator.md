## Definição

> [!definicao]
>
> O **Mediator** (Mediador) é um padrão que reduz a confusão e o caos no seu código ao impedir que os objetos conversem diretamente uns com os outros. Em vez disso, ele obriga todos a se comunicarem através de um único ponto central.

> [!analogia] A analogia da torre de controle de tráfego aéreo
>
> Imagine dezenas de aviões se aproximando de um aeroporto agitado. Se cada piloto tivesse que falar diretamente com todos os outros pilotos para combinar quem vai pousar e quem vai esperar, o canal de rádio viraria uma bagunça assustadora e o risco de colisões seria gigante.
>
> O padrão Mediator é a torre de controle. Os aviões não falam entre si de jeito nenhum. Todos eles falam exclusivamente com a torre. A torre recebe os pedidos, cruza as informações e dá as ordens: “Avião A, pode pousar; Avião B, aguarde”.

---

Na programação, imagine uma tela complexa no seu aplicativo (com botões, caixas de seleção, campos de texto). Marcar a “caixa X” precisa apagar o “texto Y” e desativar o “botão Z”.

> [!nao] Sem o Mediator
>
> Fazer todos esses elementos conversarem diretamente cria o famoso “código espaguete”, onde tudo está grudado.

> [!sim] Com o Mediator
>
> A “caixa X” apenas avisa ao gerente da tela: “Ei, acabei de ser clicada!”. O gerente (muitas vezes chamado de *Controller* nesse contexto) recebe o aviso, sabe as regras de negócio e é ele quem manda o texto se apagar e o botão se desligar.

---

As peças da tela não sabem da existência umas das outras.

> [!sim] Por que ele é útil?
>
> - **Desacoplamento total:** como os componentes não são “amarrados” aos seus vizinhos, você pode pegar um botão complexo e reutilizá-lo em outra tela do sistema sem arrastar o resto do código junto com ele.
> - **Controle centralizado (a visão do todo):** toda a lógica de como os objetos interagem fica trancada em um único arquivo (o Mediador). Se der um bug na interação da tela, você sabe exatamente onde procurar, em vez de caçar regras espalhadas por 15 botões diferentes.
> - **Manutenção indolor:** se você adicionar um componente novo ao sistema, não precisa apresentar esse componente para todos os outros; basta apresentá-lo ao Mediador.

## Código de exemplo

O **Mediator** centraliza a comunicação entre objetos. Os aviões não conversam diretamente entre si; todos passam pela torre de controle.

- **Contrato:** `mediator.ts`
- **Mediador concreto:** `control-tower.ts`
- **Colega:** `aircraft.ts`
- **Serviço NestJS:** `flight.service.ts`
- **Módulo:** `flight.module.ts`

```ts mediator.ts
import type { Aircraft } from './aircraft';

export interface Mediator {
  notify(sender: Aircraft, event: string): void;
}
```

```ts control-tower.ts
import { Injectable } from '@nestjs/common';
import type { Aircraft } from './aircraft';
import type { Mediator } from './mediator';

@Injectable()
export class ControlTower implements Mediator {
  private readonly fleet: Aircraft[] = [];

  register(aircraft: Aircraft): void {
    this.fleet.push(aircraft);
  }

  notify(sender: Aircraft, event: string): void {
    for (const aircraft of this.fleet) {
      if (aircraft !== sender) {
        aircraft.receive(`${sender.code}: ${event}`);
      }
    }
  }
}
```

```ts aircraft.ts
import type { Mediator } from './mediator';

export class Aircraft {
  constructor(
    public readonly code: string,
    private readonly mediator: Mediator,
  ) {}

  send(event: string): void {
    this.mediator.notify(this, event);
  }

  receive(message: string): void {
    console.log(`[${this.code}] recebeu: ${message}`);
  }
}
```

```ts flight.service.ts
import { Injectable } from '@nestjs/common';
import { Aircraft } from './aircraft';
import { ControlTower } from './control-tower';

@Injectable()
export class FlightService {
  constructor(private readonly tower: ControlTower) {}

  simulate(): void {
    const az101 = new Aircraft('AZ-101', this.tower);
    const br202 = new Aircraft('BR-202', this.tower);
    const gol404 = new Aircraft('GOL-404', this.tower);

    this.tower.register(az101);
    this.tower.register(br202);
    this.tower.register(gol404);

    az101.send('Solicitando autorização para pouso');
  }
}
```

```ts flight.module.ts
import { Module } from '@nestjs/common';
import { ControlTower } from './control-tower';
import { FlightService } from './flight.service';

@Module({
  providers: [
    ControlTower,
    FlightService,
  ],
})
export class FlightModule {}
```


### Resultado

```text
[BR-202] recebeu: AZ-101: Solicitando autorização para pouso
[GOL-404] recebeu: AZ-101: Solicitando autorização para pouso
```

### A essência do Mediator

```ts
aircraft.send('Solicitando pouso');

// Por dentro, send() só fala com o mediador:
mediator.notify(aircraft, 'Solicitando pouso');
```

Cada objeto conhece apenas o `Mediator`, evitando uma malha em que todos precisam conhecer todos, aquela arquitetura clássica que começa simples e termina parecendo grupo de WhatsApp corporativo.

## Animação de exemplo

```animacao
mediator
```
