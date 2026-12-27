> [!definicao]
>
> **`effect`** registra uma função que roda **quando um signal muda**. Ela não devolve valor: ela **faz** algo fora do Angular, como gravar no navegador ou desenhar num gráfico.

> [!analogia] A luz com sensor
>
> Alguém passa no corredor, e a luz **acende sozinha**. O sensor não calcula nada, não guarda nada: ele reage. Útil no corredor. Agora imagine ligar a geladeira, a TV e o chuveiro em sensores. Ninguém saberia mais por que a TV ligou. Use o effect como o sensor: em poucos lugares.

```animacao
luz-com-sensor-angular
```

## Gravar uma preferência

```ts tamanho-da-letra.ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-tamanho-da-letra',
  template: `
    <p>Tamanho {{ tamanho() }}</p>
    <button type="button" (click)="tamanho.set(tamanho() + 1)">Aumentar</button>
  `,
})
export class TamanhoDaLetra {
  protected readonly tamanho = signal(Number(localStorage.getItem('tamanho') ?? 16));

  constructor() {
    effect(() => {
      localStorage.setItem('tamanho', String(this.tamanho()));
    });
  }
}
```

O Angular anota quais signals a função **leu**. Mudou um deles, ela roda de novo. A primeira execução acontece sempre, ainda que nada tenha mudado.

## Quando ele roda

Não é na hora. O effect espera o Angular **começar a atualizar a tela** e roda um pouco antes. Por isso, três mudanças seguidas viram uma execução só, com o valor final.

**Três cliques no mesmo instante**

```fluxo
tamanho vai para 17, 18 e 19
O Angular agenda a atualização
O effect roda uma vez, com 19
A tela é atualizada
```

## Limpar o que ficou

Se a função deixa algo ligado, como um cronômetro, desligue antes da próxima vez com o **`onCleanup`**:

```ts lembrete-de-remedio.ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-lembrete-de-remedio',
  template: `
    <p role="status">{{ aviso() }}</p>
    <button type="button" (click)="minutos.set(10)">Daqui a 10 minutos</button>
  `,
})
export class LembreteDeRemedio {
  readonly minutos = signal(5);
  protected readonly aviso = signal('');

  constructor() {
    effect((onCleanup) => {
      const espera = this.minutos() * 60_000;
      const cronometro = setTimeout(() => this.aviso.set('Hora do remédio'), espera);
      onCleanup(() => clearTimeout(cronometro));
    });
  }
}
```

Sem a limpeza, trocar de 5 para 10 deixaria **dois** alarmes ligados. A limpeza também roda quando o componente sai da tela.

## A pergunta antes de escrever um effect

| Você quer | Use |
| --- | --- |
| Um valor que depende de outros | [computed](/conceitos/computed-no-angular) |
| Um valor que depende de outro, mas pode ser editado | [linkedSignal](/conceitos/linked-signal) |
| Buscar dados quando algo muda | [resource](/conceitos/resource-no-angular) |
| Reagir a um clique | O método do [evento](/conceitos/eventos-no-angular) |
| Sincronizar com algo **fora** do Angular | effect |

> [!nao] Copiar de um signal para outro
>
> `effect(() => this.total.set(this.a() + this.b()))` funciona, com um passo a mais e um instante em que `total` está errado. É um `computed` disfarçado.

A documentação oficial é direta: o effect deve ser a **última** opção.

## Se precisa do elemento pronto

O effect roda **antes** da atualização da tela. Para medir ou desenhar em cima do que já está nela, existe o **`afterRenderEffect`**, com a mesma escrita. Um uso típico é avisar uma biblioteca de gráficos de que os dados mudaram.

> [!atencao] O await corta o fio
>
> O effect só acompanha os signals lidos **antes** do primeiro `await`. O que for lido depois não conta. Leia tudo no começo da função e guarde em constantes.
