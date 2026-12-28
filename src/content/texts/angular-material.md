> [!definicao]
>
> O **Angular Material** é uma coleção de componentes prontos, feita pela **mesma equipe do Angular**, com o visual do Material Design do Google. Traz botão, campo, janela, tabela, calendário e dezenas de outros, já **acessíveis**.

> [!analogia] Os móveis planejados
>
> Você escolhe a linha, a cor e a medida, e o armário chega pronto, com dobradiça que funciona. É rápido e bem-feito. Só que ele tem **o estilo da loja**: se quiser um armário redondo, vai brigar com o marceneiro o tempo todo.

```animacao
moveis-planejados-angular
```

## Instalar

```bash
ng add @angular/material
```

Ele pergunta a cor do tema, instala o CDK junto e escreve no estilo global:

```scss styles.scss
@use '@angular/material' as mat;

html {
  @include mat.theme((
    color: (
      primary: mat.$azure-palette,
      tertiary: mat.$blue-palette,
    ),
    typography: Roboto,
    density: 0,
  ));
}

body {
  color-scheme: light dark;
  background-color: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
}
```

O **`mat.theme`** cria as cores como [variáveis CSS](/conceitos/variaveis-css), que começam com `--mat-sys-`. Use-as nos seus componentes também, e tudo combina.

O `light dark` segue o sistema da pessoa. De fábrica vem só `light`; para um botão de [tema escuro](/conceitos/tema-claro-e-escuro), troque o `color-scheme` por código.

## Um formulário

```ts novo-pet.ts
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-novo-pet',
  imports: [FormField, MatInputModule],
  template: `
    <mat-form-field>
      <mat-label>Nome do pet</mat-label>
      <input matInput [formField]="f.nome" />
      <mat-error>Diga o nome.</mat-error>
    </mat-form-field>
  `,
})
export class NovoPet {
  readonly dados = signal({ nome: '' });
  readonly f = form(this.dados, (campo) => {
    required(campo.nome);
  });
}
```

O `mat-form-field` cuida do rótulo, da dica e do erro: o `mat-error` só aparece quando o campo está **inválido e já foi tocado**. Ele funciona com os três [sistemas de formulário](/conceitos/formularios-no-angular).

## Uma janela

```ts confirmar.ts
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-confirmar',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Desmarcar {{ pet }}?</h2>
    <mat-dialog-actions>
      <button matButton mat-dialog-close>Voltar</button>
      <button matButton [mat-dialog-close]="true">Desmarcar</button>
    </mat-dialog-actions>
  `,
})
export class Confirmar {
  protected readonly pet = inject<string>(MAT_DIALOG_DATA);
}

@Component({
  selector: 'app-consulta',
  imports: [MatButtonModule],
  template: `<button matButton (click)="desmarcar()">{{ estado() }}</button>`,
})
export class Consulta {
  private readonly janela = inject(MatDialog);
  protected readonly estado = signal('Desmarcar');

  protected async desmarcar() {
    const aberta = this.janela.open(Confirmar, { data: 'Pipoca' });
    if (await firstValueFrom(aberta.afterClosed())) this.estado.set('Desmarcada');
  }
}
```

A janela já prende o foco, fecha com Esc e devolve o foco ao botão.

## Mudar a aparência

Outra cor em tudo: troque a paleta no `mat.theme`. Peças mais baixas: `density: -1`. Uma peça só: o `overrides` dela, como `mat.button-overrides`.

> [!nao] Escrever CSS nas classes internas, como `.mdc-button__label`
>
> Elas não fazem parte do contrato e **mudam numa atualização**. Use os `overrides`.

## Vale a pena?

> [!sim] Sistema interno, painel, protótipo
>
> Fica bom logo, já com boa acessibilidade.

> [!nao] A marca tem desenho próprio
>
> Você passará os dias desfazendo o estilo pronto. Veja o [CDK](/conceitos/angular-cdk) e o [Angular Aria](/conceitos/angular-aria): o comportamento, sem a roupa.

> [!atencao] Versão junto
>
> O Material acompanha a versão do Angular. Atualize os dois no mesmo comando: `ng update @angular/core @angular/cli @angular/material`.
