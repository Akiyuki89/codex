> [!definicao]
>
> São dois ajustes finos dos signals. **`untracked`** lê um valor **sem ficar ligado** a ele. A opção **`equal`** define quando dois valores são **o mesmo**, para o signal não avisar à toa.

> [!analogia] Espiar pela janela
>
> Você quer saber se chove **agora**, para decidir a roupa. Dá uma espiada e pronto. Não precisa assinar o boletim do tempo e receber mensagem a cada nuvem. O `untracked` é a espiada. A leitura comum é a assinatura.

```animacao
espiar-pela-janela-angular
```

## Espiar com untracked

Queremos registrar quem está logado **quando a pessoa muda**, junto com a página em que ela estava. A página é um detalhe: sua mudança não deve gerar um registro.

```ts registro.ts
import { Component, effect, signal, untracked } from '@angular/core';

@Component({ selector: 'app-registro', template: '' })
export class Registro {
  readonly pessoa = signal('Marina');
  readonly pagina = signal('agenda');
  readonly linhas: string[] = [];

  constructor() {
    effect(() => {
      const pessoa = this.pessoa();
      const pagina = untracked(this.pagina);
      this.linhas.push(`${pessoa} em ${pagina}`);
    });
  }
}
```

| O que muda | O effect roda? |
| --- | --- |
| `pessoa` | Sim |
| `pagina` | Não |

Também dá para proteger um trecho inteiro: `untracked(() => gravar(texto))`. Se `gravar` ler signals por dentro, eles não contam.

## Quando um valor é novo

O signal compara o que chega com o que tem, usando `Object.is`, quase igual ao `===`. Se for o mesmo, **ninguém é avisado**:

```ts mesmo-valor.ts
import { computed, signal } from '@angular/core';

const temperatura = signal(38);
let contas = 0;
const febre = computed(() => {
  contas++;
  return temperatura() > 39;
});

febre();
temperatura.set(38);
febre();
console.log('mesmo número:', contas);

temperatura.set(38.5);
febre();
console.log('outro número:', contas);
```

```text Saída
mesmo número: 1
outro número: 2
```

O `computed` também compara. O `febre` refez a conta, mas deu `false` de novo. Quem depende **dele** não é incomodado.

## A sua regra: equal

Com objetos, dois iguais por dentro são **diferentes** para o JavaScript. Se o servidor devolve a mesma ficha a cada minuto, você pode dizer o que importa:

```ts posicao.ts
import { computed, signal } from '@angular/core';

interface Ficha {
  id: number;
  versao: number;
}

const ficha = signal<Ficha>(
  { id: 7, versao: 1 },
  { equal: (a, b) => a.id === b.id && a.versao === b.versao },
);

let avisos = 0;
const texto = computed(() => {
  avisos++;
  return `Ficha ${ficha().id}, versão ${ficha().versao}`;
});

texto();
ficha.set({ id: 7, versao: 1 });
texto();
ficha.set({ id: 7, versao: 2 });
console.log(texto(), avisos);
```

```text Saída
Ficha 7, versão 2 2
```

A opção `equal` existe em `signal`, `computed`, `linkedSignal` e `resource`.

> [!sim] Vale a pena
>
> Quando a repetição é comum e o que depende do valor é caro, como um gráfico.

> [!nao] Comparar tudo por precaução
>
> Conferir objetos grandes, campo a campo, a cada troca pode custar mais do que atualizar a tela.

> [!atencao] equal que mente
>
> Se a sua regra disser que são iguais quando algo visível mudou, a tela **não atualiza**, e nenhum erro aparece. Compare todos os campos que alguém mostra.
