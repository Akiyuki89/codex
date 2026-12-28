> [!definicao]
>
> O **`@defer`** envolve um pedaço do template. O código dos componentes que estão **dentro** dele vai para um arquivo separado, e o navegador só baixa esse arquivo quando um **gatilho** dispara.

> [!analogia] A sobremesa depois
>
> O garçom não traz a sobremesa junto com a entrada. Ela ficaria no caminho, e talvez você nem queira. Ele deixa o **cardápio de doces** na mesa e, quando você chama, a cozinha manda.

```animacao
sobremesa-depois-angular
```

## Um calendário que quase ninguém abre

```ts calendario.ts
import { Component } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatCalendar } from '@angular/material/datepicker';

@Component({
  selector: 'app-calendario',
  imports: [MatCalendar],
  providers: [provideNativeDateAdapter()],
  template: `<mat-calendar />`,
})
export class Calendario {}
```

```ts marcar.ts
import { Component } from '@angular/core';
import { Calendario } from './calendario';

@Component({
  selector: 'app-root',
  imports: [Calendario],
  template: `
    <h1>Marcar consulta</h1>
    @defer (on interaction) {
      <app-calendario />
    } @placeholder {
      <button type="button">Escolher o dia</button>
    } @loading (after 100ms; minimum 500ms) {
      <p>Abrindo o calendário…</p>
    } @error {
      <p>O calendário não abriu. Ligue para nós.</p>
    }
  `,
})
export class Marcar {}
```

O `import` continua no topo, normal. Quem separa os arquivos é o compilador. Veja o `ng build`, antes e depois do `@defer`:

| | Baixa ao abrir | Baixa ao clicar |
| --- | --- | --- |
| Sem `@defer` | 78,38 kB | |
| Com `@defer` | 48,40 kB | 35,07 kB |

## Os quatro blocos

| Bloco | Aparece |
| --- | --- |
| `@defer` | Quando o código chegou |
| `@placeholder` | Antes do gatilho |
| `@loading` | Enquanto baixa |
| `@error` | Se o arquivo não desceu |

Os tempos evitam que a tela **pisque**. O `after 100ms` só mostra o aviso se demorar mais que isso. O `minimum 500ms` o segura por meio segundo, depois que apareceu.

## Os gatilhos

| Gatilho | Dispara |
| --- | --- |
| `on idle` | Quando o navegador fica à toa. É o padrão |
| `on viewport` | Quando o lugar aparece na tela |
| `on interaction` | No clique ou na tecla |
| `on hover` | Ao passar o mouse, ou receber foco |
| `on immediate` | Logo depois do resto da tela |
| `on timer(5s)` | Depois de um tempo |
| `when aberto()` | Quando a sua condição ficar verdadeira |

Separe por `;` para usar mais de um: o primeiro que acontecer vale. O disparo é **único**: se o `when` voltar a ser falso, o bloco continua na tela.

## Baixar antes, mostrar depois

```html
@defer (on interaction; prefetch on idle) {
  <app-calendario />
} @placeholder {
  <button type="button">Escolher o dia</button>
}
```

Com `prefetch on idle`, o arquivo desce enquanto a pessoa lê, e o clique abre na hora.

## Por que às vezes não separa

> [!nao] Usar o componente também **fora** do bloco
>
> Se ele aparece em outro ponto do mesmo arquivo, ou num `viewChild`, já veio junto.

> [!nao] Importar por um `index.ts` que reexporta tudo
>
> O empacotador trata o arquivo como uma peça só. Importe direto de `./calendario`.

> [!nao] Componente declarado em NgModule
>
> Só os standalone são adiados.

Durante o `ng serve`, os blocos descem todos de uma vez, por causa da troca a quente. Para ver o adiamento, use `ng serve --no-hmr`.

## Cuidados

> [!nao] Adiar o que está no topo da página
>
> O principal aparece mais tarde, e o conteúdo **pula** quando chega. Adie o que fica abaixo da dobra ou atrás de um clique.

> [!sim] Placeholder do mesmo tamanho
>
> Se o mapa tem 320 pixels de altura, dê a mesma altura à vaga. Nada se mexe quando ele entra.

> [!atencao] Rota ou `@defer`?
>
> Uma **tela** inteira: [rota sob demanda](/conceitos/carregamento-sob-demanda-no-angular). Um **pedaço** pesado de uma tela: `@defer`. Os dois se somam.
