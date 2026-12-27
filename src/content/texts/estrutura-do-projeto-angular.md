> [!definicao]
>
> Um projeto Angular é uma pasta com **o seu código** (em `src`) e **as instruções das ferramentas** (na raiz). No dia a dia, você vive em `src/app`.

> [!analogia] A mochila da escola
>
> Tem o bolso grande para os cadernos, o da frente para o estojo e o lateral para a garrafa. Dá para jogar tudo no mesmo buraco, e funciona até o dia em que você precisa da borracha com pressa. Quando cada coisa tem o **seu bolso**, a mão vai direto. As pastas do projeto são os bolsos.

```animacao
mochila-da-escola-angular
```

## A árvore

```arvore
clinica/
├── angular.json  # receita para servir, montar e testar
├── package.json  # pacotes e comandos
├── tsconfig.json  # regras do TypeScript e do compilador do Angular
├── tsconfig.app.json  # ajustes para o código da aplicação
├── tsconfig.spec.json  # ajustes para os testes
├── public/  # arquivos servidos como estão
│   └── favicon.ico
└── src/
    ├── index.html  # a única página HTML
    ├── main.ts  # liga a aplicação
    ├── styles.css  # estilos que valem para tudo
    └── app/
        ├── app.ts  # componente principal: lógica
        ├── app.html  # componente principal: marcação
        ├── app.css  # componente principal: estilo
        ├── app.spec.ts  # teste do componente principal
        ├── app.config.ts  # ajustes da aplicação
        └── app.routes.ts  # lista de rotas
```

## Quem chama quem

O `index.html` tem uma etiqueta que o navegador não conhece:

```html src/index.html
<body>
  <app-root></app-root>
</body>
```

O `main.ts` a encontra e põe a aplicação ali dentro:

```ts src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

A história completa desse começo está em [como a aplicação liga](/conceitos/inicializacao-do-angular).

## Onde mexer

| Arquivo | Você mexe |
| --- | --- |
| `src/app/**` | Todo dia |
| `app.routes.ts` | A cada página nova |
| `app.config.ts` | Ao ligar um recurso: rotas, HTTP, idioma |
| `src/styles.css` | De vez em quando: cores e fontes gerais |
| `public/` | Ao pôr imagens, ícones, `robots.txt` |
| `angular.json` | Raramente, e quase sempre pela CLI |
| `tsconfig*.json` | Quase nunca |

## Onde pôr o que você criar

Agrupe por **assunto**, e não por tipo de arquivo. É o que recomenda o guia de estilo oficial:

```arvore
src/app/
├── pets/  # tudo sobre os animais
│   ├── cartao-pet/
│   ├── lista-de-pets/
│   └── pets.ts  # o serviço
└── consultas/
    └── agenda/
```

> [!nao] Pastas components, services e pipes
>
> Para mexer numa tela, você abriria três pastas distantes. O assunto [reúne o que muda junto](/conceitos/organizacao-de-projeto-angular).

## Os nomes dos arquivos

- Palavras separadas por hífen: `cartao-pet.ts`.
- O nome segue a classe: `CartaoPet` mora em `cartao-pet.ts`.
- O teste fica ao lado, com `.spec` no fim: `cartao-pet.spec.ts`.

> [!atencao] E o app.component.ts?
>
> Até a versão 19, a CLI criava `cartao-pet.component.ts` e `pets.service.ts`. Projetos antigos continuam assim, e está tudo bem. Num projeto novo, dá para pedir o jeito antigo com `ng new clinica --file-name-style-guide=2016`. O importante é não misturar os dois.
