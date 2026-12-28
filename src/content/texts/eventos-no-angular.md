> [!definicao]
>
> Um **evento** é o navegador avisando que algo aconteceu: um clique, uma tecla, um campo alterado. No Angular, **parênteses** ligam o evento a um comando: **`(click)="salvar()"`**.

> [!analogia] A campainha
>
> Quem está fora aperta o botão, e **alguém dentro** decide o que fazer: abrir, olhar pelo olho mágico, fingir que não está. A campainha não abre a porta. Ela só avisa. Os parênteses instalam a campainha; o seu método é quem atende.

```animacao
campainha-da-porta-angular
```

## Escutar

```ts contador-de-racao.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-contador-de-racao',
  template: `
    <p>{{ potes() }} potes</p>
    <button type="button" (click)="servir()">Servir</button>
    <button type="button" (click)="potes.set(0)">Zerar</button>
  `,
})
export class ContadorDeRacao {
  protected readonly potes = signal(0);

  protected servir() {
    this.potes.update((n) => n + 1);
  }
}
```

Colchetes **levam** dados para o elemento. Parênteses **trazem** notícias dele. Vale decorar o desenho: `[ ]` entra, `( )` sai.

## O que veio junto: $event

O **`$event`** é o objeto que o navegador entrega, com os detalhes:

```ts busca-de-pets.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-busca-de-pets',
  template: `
    <label>
      Nome
      <input #campo type="search" (input)="termo.set(campo.value)" (keydown.escape)="limpar(campo)" />
    </label>
    <a href="/ajuda" (click)="mostrarAjuda($event)">Ajuda</a>
    <p>Procurando: {{ termo() }}</p>
  `,
})
export class BuscaDePets {
  protected readonly termo = signal('');
  protected readonly ajuda = signal(false);

  protected limpar(campo: HTMLInputElement) {
    campo.value = '';
    this.termo.set('');
  }

  protected mostrarAjuda(evento: Event) {
    evento.preventDefault();
    this.ajuda.set(true);
  }
}
```

O `preventDefault()` impede o que o navegador faria sozinho, que era seguir o link. O `#campo` é um [apelido para o elemento](/conceitos/variaveis-no-template-do-angular). Num `<input>`, também funciona `$event.target.value`, sem apelido.

## Teclas

| Escreva | Escuta |
| --- | --- |
| `(keydown.enter)` | Enter |
| `(keydown.escape)` | Esc |
| `(keydown.control.s)` | Ctrl com S |
| `(keydown.shift.enter)` | Shift com Enter |
| `(keydown.code.keya)` | A tecla **física** A, em qualquer teclado |

## Eventos da janela inteira

Para escutar algo fora do elemento, como o Esc em qualquer lugar da página, use os prefixos **`window:`**, **`document:`** ou **`body:`**: `(document:keydown.escape)="fechar()"`. O Angular desliga a escuta quando o componente sai da tela.

## Bons nomes

> [!sim] O que faz
>
> `(click)="agendarConsulta()"`. Quem lê o HTML já entende.

> [!nao] O que aconteceu
>
> `(click)="handleClick()"` ou `(click)="onClick()"`. O clique já está escrito ao lado.

## O erro comum: escutar em quem não é botão

`<div (click)="abrir()">` funciona com o mouse e falha com o teclado: não recebe foco, e o Enter não faz nada. Para ações, use `<button type="button">`. Para ir a outra página, `<a>`. Mais em [acessibilidade](/conceitos/acessibilidade-no-angular).

> [!atencao] Nome de evento errado passa calado
>
> `(clik)="salvar()"` monta sem erro e nunca dispara: o Angular supõe que possa ser um evento personalizado. Desde a versão 22.2, a opção `strictUnclaimedEventNames`, em `angularCompilerOptions` no `tsconfig.json`, aponta esses nomes.
