> [!definicao]
>
> Um **harness** é uma classe que sabe **operar** um componente no teste: “abra”, “escolha Mingau”, “qual é o texto?”. O teste fala com o harness, e só o harness conhece as etiquetas de dentro.

> [!analogia] A tomada de diagnóstico do carro
>
> O mecânico não desmonta o painel para saber da temperatura. Pluga o aparelho numa **tomada padrão** e lê. A fábrica muda os fios por dentro todo ano, e a tomada continua no mesmo lugar.

```animacao
tomada-de-diagnostico-angular
```

## Com o Angular Material

Um [`mat-select`](/conceitos/angular-material) abre a lista numa camada fora do componente, com classes internas que mudam. O harness esconde tudo isso:

```ts escolher-pet.ts
import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-escolher-pet',
  imports: [MatButtonModule, MatSelectModule],
  template: `
    <mat-select aria-label="Pet" [(value)]="pet">
      <mat-option value="Pipoca">Pipoca</mat-option>
      <mat-option value="Mingau">Mingau</mat-option>
    </mat-select>
    <button matButton (click)="marcado.set(pet())" [disabled]="!pet()">Marcar</button>
    <p>{{ marcado() }}</p>
  `,
})
export class EscolherPet {
  protected readonly pet = signal('');
  protected readonly marcado = signal('');
}
```

```ts escolher-pet.spec.ts
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { EscolherPet } from './escolher-pet';

it('só marca depois de escolher', async () => {
  const fixture = TestBed.createComponent(EscolherPet);
  const tela = TestbedHarnessEnvironment.loader(fixture);

  const botao = await tela.getHarness(MatButtonHarness.with({ text: 'Marcar' }));
  expect(await botao.isDisabled()).toBe(true);

  const lista = await tela.getHarness(MatSelectHarness);
  await lista.clickOptions({ text: 'Mingau' });
  await botao.click();

  expect(fixture.nativeElement.querySelector('p').textContent).toBe('Mingau');
});
```

Não há `whenStable`: o harness **espera sozinho** a cada passo. E não há classe de CSS nenhuma no teste. Quando o Material mudar por dentro, o harness muda junto, e o seu teste continua passando.

Para janelas e menus, que nascem no fim da página, use `TestbedHarnessEnvironment.documentRootLoader(fixture)`.

## Escrever o seu

Vale a pena para um componente que aparece em **muitas** telas. Este é um campo de estrelas:

```ts estrelas.ts
import { Component, model } from '@angular/core';

@Component({
  selector: 'app-estrelas',
  template: `
    @for (n of [1, 2, 3, 4, 5]; track n) {
      <button type="button" [aria-pressed]="n <= nota()" (click)="nota.set(n)">{{ n }}</button>
    }
  `,
})
export class Estrelas {
  readonly nota = model(0);
}
```

```ts estrelas.harness.ts
import { ComponentHarness } from '@angular/cdk/testing';

export class EstrelasHarness extends ComponentHarness {
  static hostSelector = 'app-estrelas';

  private readonly botoes = this.locatorForAll('button');
  private readonly acesas = this.locatorForAll('button[aria-pressed="true"]');

  async nota(): Promise<number> {
    return (await this.acesas()).length;
  }

  async avaliar(nota: number): Promise<void> {
    await (await this.botoes())[nota - 1].click();
  }
}
```

```ts estrelas.spec.ts
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { Estrelas } from './estrelas';
import { EstrelasHarness } from './estrelas.harness';

it('acende até a estrela escolhida', async () => {
  const fixture = TestBed.createComponent(Estrelas);
  const estrelas = await TestbedHarnessEnvironment.harnessForFixture(fixture, EstrelasHarness);
  await estrelas.avaliar(4);
  expect(await estrelas.nota()).toBe(4);
});
```

Os métodos têm nome de **ação**: `avaliar`, `nota`. Amanhã, os botões podem virar outra coisa, e só o harness muda.

> [!nao] Harness para uma tela que só existe num lugar
>
> É uma camada a mais para manter. Ali, procurar o elemento direto está bom.

> [!nao] Devolver o elemento de dentro para o teste
>
> O segredo escapa, e volta tudo ao começo.

> [!atencao] Só precisa do CDK
>
> A base mora em `@angular/cdk/testing`, e serve sem o Material.
