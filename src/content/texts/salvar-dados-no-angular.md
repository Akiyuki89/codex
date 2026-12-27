> [!definicao]
>
> Para **gravar**, o `HttpClient` tem um método por intenção: **`post`** cria, **`put`** substitui, **`patch`** muda uma parte e **`delete`** exclui. Todos devolvem um Observable, e a gravação só sai quando alguém **assina**.

> [!analogia] O protocolo do cartório
>
> Você entrega o papel no balcão e **não vai embora ainda**. Espera o carimbo com o número do protocolo. Sem ele, você não sabe se foi registrado. A resposta do servidor é o carimbo, e é dela que sai o número do novo registro.

```animacao
protocolo-do-cartorio-angular
```

## O serviço

```ts consultas.ts
import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';

export interface Consulta {
  id: number;
  pet: string;
  hora: string;
}

@Service()
export class Consultas {
  private readonly http = inject(HttpClient);

  criar(nova: Omit<Consulta, 'id'>) {
    return this.http.post<Consulta>('/api/consultas', nova);
  }

  remarcar(id: number, hora: string) {
    return this.http.patch<Consulta>(`/api/consultas/${id}`, { hora });
  }

  desmarcar(id: number) {
    return this.http.delete<void>(`/api/consultas/${id}`);
  }
}
```

O objeto vira JSON sozinho. `Omit<Consulta, 'id'>` diz que a consulta nova **ainda não tem** número: quem dá é o servidor.

## O componente

```ts agendar.ts
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Consulta, Consultas } from './consultas';

@Component({
  selector: 'app-agendar',
  template: `
    <button [disabled]="salvando()" (click)="agendar()">
      {{ salvando() ? 'Agendando…' : 'Agendar Pipoca às 9h' }}
    </button>
    @if (erro()) {
      <p role="alert">{{ erro() }}</p>
    }
    @for (c of agenda(); track c.id) {
      <li>{{ c.pet }}, {{ c.hora }}</li>
    }
  `,
})
export class Agendar {
  private readonly consultas = inject(Consultas);
  protected readonly agenda = signal<Consulta[]>([]);
  protected readonly salvando = signal(false);
  protected readonly erro = signal('');

  protected async agendar() {
    this.salvando.set(true);
    this.erro.set('');
    try {
      const criada = await firstValueFrom(this.consultas.criar({ pet: 'Pipoca', hora: '9h' }));
      this.agenda.update((atual) => [...atual, criada]);
    } catch {
      this.erro.set('Não deu para agendar. Tente de novo.');
    } finally {
      this.salvando.set(false);
    }
  }
}
```

O **`firstValueFrom`** assina e transforma a resposta em Promise. Para uma gravação, que tem **uma** resposta, `async` e `await` deixam o passo a passo claro. O `subscribe({ next, error })` também serve.

Três cuidados estão aí: o botão **trava**, o erro **aparece**, e o `finally` destrava nos dois casos.

## Como atualizar a lista

| Caminho | Bom quando |
| --- | --- |
| Acrescentar a resposta à lista | Você tem tudo na tela |
| Buscar de novo, com `reload()` | O servidor ordena, filtra ou calcula |
| Mudar antes da resposta e desfazer se falhar | Ação leve, como curtir |

O último se chama **atualização otimista**: a tela responde na hora, e uma cópia do estado anterior permite voltar atrás.

> [!nao] Guardar o que você enviou, e não o que voltou
>
> O servidor pode ter dado um número, arredondado ou limpado o texto. Use a **resposta**.

## Enviar um arquivo

```ts envio-de-foto.ts
import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';

@Service()
export class Fotos {
  private readonly http = inject(HttpClient);

  enviar(pet: number, foto: File) {
    const corpo = new FormData();
    corpo.append('foto', foto);
    return this.http.post<{ url: string }>(`/api/pets/${pet}/foto`, corpo);
  }
}
```

> [!nao] Escrever o `Content-Type` à mão num envio de arquivo
>
> O navegador precisa criar esse cabeçalho com uma marca que separa as partes. Deixe em branco.

## put ou patch?

`put` manda o registro **inteiro** e substitui o que havia. `patch` manda **só o que mudou**. Quem decide qual funciona é a API, então confira a documentação dela.

> [!atencao] Clique duplo no servidor
>
> Travar o botão ajuda, mas a rede pode repetir um pedido. Em pagamentos, o servidor deve aceitar uma chave única por tentativa. Isso se chama [idempotência](/conceitos/idempotencia).
