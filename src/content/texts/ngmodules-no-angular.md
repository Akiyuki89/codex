> [!definicao]
>
> Até a versão 14, um componente não podia ser usado sozinho: precisava ser registrado num **NgModule**, uma classe que agrupa peças. Hoje cada componente traz os próprios `imports`, o chamado **standalone**, e o módulo é dispensável.

> [!analogia] A caixa de mudança
>
> Na mudança, tudo vai em caixas, com a lista colada: “cozinha: panelas, pratos”. Para achar um garfo, é preciso saber **em que caixa** está. Na casa arrumada, cada gaveta tem o que usa, e as caixas vão embora.

```animacao
caixa-de-mudanca-angular
```

## Ler um NgModule

```ts etiqueta-antiga.ts
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-etiqueta-antiga',
  standalone: false,
  template: `<b>{{ texto }}</b>`,
})
export class EtiquetaAntigaComponent {
  @Input() texto = '';
}
```

```ts pets.module.ts
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EtiquetaAntigaComponent } from './etiqueta-antiga';

@NgModule({
  declarations: [EtiquetaAntigaComponent],
  imports: [CommonModule],
  exports: [EtiquetaAntigaComponent],
  providers: [],
})
export class PetsModule {}
```

| Lista | O que vai nela |
| --- | --- |
| `declarations` | Componentes, diretivas e pipes **deste** grupo |
| `imports` | Outros módulos de que o grupo precisa |
| `exports` | O que quem importar este módulo pode usar |
| `providers` | [Serviços](/conceitos/providers-no-angular) |
| `bootstrap` | Só no módulo raiz: o primeiro componente |

O `standalone: false` marca o componente que ainda depende de módulo. Em projetos de antes da versão 19, essa era a regra, e a linha nem aparecia.

## Os dois convivem

Um componente atual importa um **módulo inteiro**, e um módulo importa um componente standalone:

```ts tela-nova.ts
import { Component } from '@angular/core';
import { PetsModule } from './pets.module';

@Component({
  selector: 'app-tela-nova',
  imports: [PetsModule],
  template: `<app-etiqueta-antiga texto="Pipoca" />`,
})
export class TelaNova {}
```

Por isso a troca pode ser aos poucos. E é por isso também que você ainda vê módulos no `imports`: bibliotecas os usam para levar várias peças juntas, como o `MatDialogModule`.

## O erro clássico

```text Compilador
'app-etiqueta-antiga' is not a known element
```

A tela usa uma peça que ninguém trouxe. Num projeto com módulos, confira três coisas:

1. O componente está no `declarations` de **algum** módulo?
2. Esse módulo o põe em `exports`?
3. O módulo da tela **importa** esse módulo?

Num projeto atual, a resposta é uma só: falta no `imports` do componente.

> [!nao] Declarar o mesmo componente em dois módulos
>
> Não pode. Ponha num só, e exporte.

> [!nao] O `SharedModule` com tudo
>
> Cem peças num módulo que todos importam. Ninguém sabe quem usa o quê, e o [@defer](/conceitos/defer-no-angular) não consegue separar nada.

## Converter

```bash
ng generate @angular/core:standalone
```

Rode **três vezes**, uma opção por vez, conferindo o build entre elas:

**Os três passos, na ordem**

```fluxo
Converter componentes, diretivas e pipes
Remover os NgModules que sobraram vazios
Trocar a inicialização para bootstrapApplication
```

Rodei o conversor sobre um grupo pequeno, com um módulo e uma lista. Depois do segundo passo, o arquivo do módulo foi **apagado**, e a tela passou a importar a lista direto. O build passou sem ajuste nenhum. Num projeto grande, sobram casos para resolver à mão.

> [!sim] Aproveite para dividir
>
> Sem módulos, cada rota pode carregar [só o que usa](/conceitos/carregamento-sob-demanda-no-angular).

> [!atencao] Precisa converter já?
>
> Não. NgModule não está obsoleto, e projetos com ele continuam recebendo versões novas. Converta para ganhar clareza, e não por medo.
