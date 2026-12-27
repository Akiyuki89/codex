> [!definicao]
>
> Um [serviço](/conceitos/servicos-no-angular) guarda regra, e regra é o melhor lugar para testar: sem tela, sem clique, **rápido**. O `TestBed.inject` entrega o serviço, e os vizinhos dele podem ser trocados por **dublês**.

> [!analogia] O motor na bancada
>
> O mecânico não testa um motor subindo a serra. Ele tira o motor do carro, prende na **bancada**, liga numa bateria e escuta. Se falhar, a culpa é do motor: não há estrada, pneu nem motorista na conta.

```animacao
motor-na-bancada-angular
```

## O serviço e o vizinho

```ts agenda.ts
import { Service, computed, inject, signal } from '@angular/core';

@Service()
export class Avisos {
  enviar(texto: string) {
    console.log('Enviando:', texto);
  }
}

@Service()
export class Agenda {
  private readonly avisos = inject(Avisos);
  private readonly horas = signal<Record<string, string>>({});
  readonly total = computed(() => Object.keys(this.horas()).length);

  marcar(hora: string, pet: string): boolean {
    if (this.horas()[hora]) return false;
    this.horas.update((atual) => ({ ...atual, [hora]: pet }));
    this.avisos.enviar(`${pet} às ${hora}`);
    return true;
  }
}
```

## O teste

```ts agenda.spec.ts
import { TestBed } from '@angular/core/testing';
import { Agenda, Avisos } from './agenda';

describe('Agenda', () => {
  const enviar = vi.fn();
  let agenda: Agenda;

  beforeEach(() => {
    enviar.mockClear();
    TestBed.configureTestingModule({
      providers: [{ provide: Avisos, useValue: { enviar } }],
    });
    agenda = TestBed.inject(Agenda);
  });

  it('marca e avisa', () => {
    expect(agenda.marcar('9h', 'Pipoca')).toBe(true);
    expect(agenda.total()).toBe(1);
    expect(enviar).toHaveBeenCalledWith('Pipoca às 9h');
  });

  it('não marca dois na mesma hora', () => {
    agenda.marcar('9h', 'Pipoca');
    expect(agenda.marcar('9h', 'Mingau')).toBe(false);
    expect(agenda.total()).toBe(1);
    expect(enviar).toHaveBeenCalledTimes(1);
  });
});
```

O **`vi.fn()`** é uma função que não faz nada e **anota** cada chamada. O `providers` é o mesmo [da aplicação](/conceitos/providers-no-angular): por isso `inject` compensa.

O `beforeEach` roda antes de **cada** teste, com serviços novos: um não suja o outro.

> [!nao] Trocar todos os vizinhos por dublês
>
> O teste passa a conferir os dublês. Troque o que sai da sua mão, como rede, relógio e avisos, e deixe o resto de verdade.

## Signals se leem direto

O `computed` se atualiza quando você lê. O `effect` roda **um pouco depois**, e o `TestBed.tick()` faz esse depois acontecer:

```ts lembrete.spec.ts
import { effect, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

it('grava quando o pet muda', () => {
  const pet = signal('Pipoca');
  let gravado = '';
  TestBed.runInInjectionContext(() => effect(() => (gravado = pet())));
  TestBed.tick();
  pet.set('Farofa');
  expect(gravado).toBe('Pipoca');
  TestBed.tick();
  expect(gravado).toBe('Farofa');
});
```

## O tempo passa quando você manda

```ts sessao.spec.ts
import { Service, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Service()
class Sessao {
  readonly aberta = signal(true);
  iniciar() {
    setTimeout(() => this.aberta.set(false), 15 * 60 * 1000);
  }
}

it('fecha depois de 15 minutos', () => {
  vi.useFakeTimers();
  const sessao = TestBed.inject(Sessao);
  sessao.iniciar();
  vi.advanceTimersByTime(15 * 60 * 1000);
  expect(sessao.aberta()).toBe(false);
  vi.useRealTimers();
});
```

Quinze minutos em um milissegundo. O `fakeAsync` e o `tick`, comuns em tutoriais, fazem algo parecido, mas dependem do **Zone.js**, que o projeto novo não tem.

> [!atencao] Pipe e função
>
> Um [pipe](/conceitos/pipe-personalizado-no-angular) sem dependência é uma classe comum: `new IdadePipe().transform(14)`. Nada de TestBed.
