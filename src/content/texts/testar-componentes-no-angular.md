> [!definicao]
>
> Testar um componente é repetir o que uma pessoa faria: **ver, clicar, ver de novo**. O teste não chama os métodos da classe. Ele mexe no HTML e confere o HTML.

> [!analogia] O cliente oculto
>
> A rede de lanchonetes manda alguém comer como um cliente qualquer. Ele não entra na cozinha nem pergunta a receita. Pede, espera e anota: veio quente? Veio certo? É isso que interessa a quem paga.

```animacao
cliente-oculto-angular
```

## O componente

```ts fila.ts
import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-fila',
  template: `
    <h2>{{ titulo() }}</h2>
    <input aria-label="Nome do pet" #nome />
    <button type="button" (click)="entrar(nome.value); nome.value = ''">Entrar na fila</button>
    <ol>
      @for (pet of pets(); track pet) {
        <li>{{ pet }}</li>
      } @empty {
        <li>Ninguém esperando.</li>
      }
    </ol>
  `,
})
export class Fila {
  readonly titulo = input.required<string>();
  readonly entrou = output<string>();
  protected readonly pets = signal<string[]>([]);

  protected entrar(nome: string) {
    if (!nome.trim()) return;
    this.pets.update((atual) => [...atual, nome.trim()]);
    this.entrou.emit(nome.trim());
  }
}
```

## O teste

```ts fila.spec.ts
import { inputBinding, outputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Fila } from './fila';

async function montar() {
  const avisos: string[] = [];
  const fixture = TestBed.createComponent(Fila, {
    bindings: [
      inputBinding('titulo', () => 'Sala de espera'),
      outputBinding<string>('entrou', (pet) => avisos.push(pet)),
    ],
  });
  await fixture.whenStable();
  const tela: HTMLElement = fixture.nativeElement;

  async function entrar(nome: string) {
    tela.querySelector('input')!.value = nome;
    tela.querySelector('button')!.click();
    await fixture.whenStable();
  }
  return { tela, avisos, entrar };
}

describe('Fila', () => {
  it('começa vazia', async () => {
    const { tela } = await montar();
    expect(tela.textContent).toContain('Sala de espera');
    expect(tela.textContent).toContain('Ninguém esperando.');
  });

  it('põe o pet no fim e avisa', async () => {
    const { tela, avisos, entrar } = await montar();
    await entrar('Pipoca');
    await entrar('Mingau');
    const nomes = [...tela.querySelectorAll('li')].map((li) => li.textContent);
    expect(nomes).toEqual(['Pipoca', 'Mingau']);
    expect(avisos).toEqual(['Pipoca', 'Mingau']);
  });

  it('ignora nome em branco', async () => {
    const { tela, entrar } = await montar();
    await entrar('   ');
    expect(tela.textContent).toContain('Ninguém esperando.');
  });
});
```

As peças:

| Peça | Papel |
| --- | --- |
| `createComponent` | Monta o componente e devolve a **fixture**, o controle dele |
| `inputBinding`, `outputBinding` | Fazem o papel do componente pai |
| `whenStable()` | Espera a tela se atualizar |
| `nativeElement` | O HTML de verdade |

A função `montar` evita repetir o começo em cada teste, e o teste lê como uma história.

## Esperar é obrigatório

A tela do Angular se atualiza **um instante depois** do signal. Conferir logo após o clique pega a tela velha.

> [!nao] `fixture.detectChanges()` depois de cada linha
>
> É o costume antigo, e ainda funciona. Só que força a atualização, e esconde um defeito real: um campo comum que muda [sem avisar](/conceitos/angular-sem-zonejs). O `whenStable()` se comporta como a aplicação.

## Formulário

Para um campo ligado a um formulário, avise que ele mudou, como o navegador faz:

```ts digitar.ts
export function digitar(campo: HTMLInputElement, texto: string) {
  campo.value = texto;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  campo.dispatchEvent(new Event('blur'));
}
```

O `input` entrega o valor; o `blur` marca o campo como **tocado**, e as mensagens de erro costumam depender disso. Filho pesado, como um mapa, pode ser trocado por um de brinquedo com `TestBed.overrideComponent`.

> [!atencao] Achar como a pessoa acha
>
> A biblioteca `@testing-library/angular` procura por **papel e nome**: `getByRole('button', { name: 'Entrar na fila' })`. Se o teste não acha o botão, talvez o leitor de tela também não ache.
