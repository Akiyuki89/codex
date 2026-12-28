> [!definicao]
>
> Um projeto Angular nasce de um comando da **Angular CLI**, o programa oficial de linha de comando. Ele cria as pastas, instala os pacotes e deixa pronto o servidor, a montagem e os testes.

> [!analogia] O bolo de caixinha
>
> Dá para medir farinha, fermento e açúcar um por um. Ou abrir uma caixa em que tudo já vem na **proporção certa**, com o modo de preparo no verso. O bolo continua sendo seu: você escolhe a forma, o recheio e a cobertura. A CLI é a caixinha.

```animacao
bolo-de-caixinha-angular
```

## Antes de começar

Você precisa do [Node.js](/tecnologias/nodejs). O Angular 22 aceita as versões 22.22.3 em diante na linha 22, 24.15 em diante na linha 24, e a 26. Confira a sua:

```bash
node --version
```

## Criar

```bash
npm init @angular@latest clinica
```

O assistente pergunta algumas coisas. Para começar:

| Pergunta | O que é | Sugestão |
| --- | --- | --- |
| Sistema de estilos | [CSS](/tecnologias/css), [Tailwind](/tecnologias/tailwindcss), [Sass](/tecnologias/sass) ou Less | CSS |
| SSR e SSG | Montar as páginas [no servidor](/conceitos/ssr-no-angular) | Não, por enquanto |
| Ferramentas de IA | Criar arquivos de instrução para assistentes | O que você usa, ou nenhuma |

Nada disso é definitivo: tudo pode ser acrescentado depois.

## Ligar

```bash
cd clinica
npm start
```

O `npm start` chama o `ng serve`. Quando aparecer o endereço `http://localhost:4200/`, abra no navegador. Para desligar, aperte `Ctrl+C`.

## A primeira mudança

O componente principal é o `src/app/app.ts`. Troque o conteúdo por este, bem menor:

```ts src/app/app.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>{{ titulo() }}</h1>
    <p>Cuidamos do seu melhor amigo.</p>
    <button (click)="abrir()">Abrir a clínica</button>
  `,
})
export class App {
  protected readonly titulo = signal('Bicho Bom');

  protected abrir() {
    this.titulo.set('Bicho Bom está aberta!');
  }
}
```

Salve. A página muda sem recarregar. Clique no botão, e o título troca.

Repare numa diferença: o projeto criado usa **`templateUrl: './app.html'`**, com o HTML num arquivo separado. Aqui, o **`template`** ficou dentro da classe, entre crases. As duas formas valem. Se usar esta, pode apagar o `app.html`.

## O que o clique causou

**Do clique à tela**

```fluxo
A pessoa clica no botão
O Angular chama o método abrir()
O signal titulo recebe o novo texto
O Angular troca só o texto do título
```

## Preparar para publicar

```bash
npm run build
```

O resultado vai para `dist/clinica/browser`: um `index.html`, o CSS e o JavaScript já compactados. É essa pasta que se [publica](/conceitos/deploy-do-angular).

> [!sim] Use a CLI sempre
>
> Ela acerta a combinação de versões do Angular, do TypeScript e da montagem.

> [!nao] Montar na mão
>
> Instalar os pacotes um a um dá trabalho e costuma terminar em versões que não se entendem.

> [!atencao] Versão do TypeScript
>
> Cada versão do Angular aceita uma faixa do TypeScript. A 22 pede a **6.0**, embora já exista a 7. Não atualize o TypeScript por conta própria: espere o Angular pedir, no [ng update](/conceitos/ng-update).
