## O que o Vite cria

> [!definicao]
>
> O projeto nasce pequeno: um **HTML**, um arquivo que **liga o React à página** e um **componente**. O resto é configuração.

```arvore
meu-app/
├── public/ # Arquivos copiados como estão
│   ├── favicon.svg
│   └── icons.svg
├── src/ # O código da aplicação
│   ├── assets/ # Imagens importadas pelos componentes
│   ├── App.css
│   ├── App.tsx # O componente principal
│   ├── index.css # Estilos globais
│   └── main.tsx # Ponto de entrada
├── .gitignore # O que o Git ignora
├── .oxlintrc.json # Regras do lint
├── index.html # A página
├── package.json # Dependências e comandos
├── README.md
├── tsconfig.json # Configuração do TypeScript
└── vite.config.ts # Configuração do Vite
```

Depois do `npm install` aparecem também a pasta `node_modules/`, com as bibliotecas, e o `package-lock.json`, com as versões exatas. Nunca edite a `node_modules/`.

> [!atencao] O index.html fica na raiz
>
> No Vite, o `index.html` **não** vai dentro de `public/`. Ele é o ponto de partida da aplicação e fica ao lado do `package.json`.

## Como a tela aparece — do HTML ao componente

```fluxo
index.html: tem uma div vazia
main.tsx: encontra essa div
App.tsx: preenche a div
```

```tsx src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

O `createRoot` recebe a `div` de id `root`, que está no `index.html`. Tudo o que o React desenha fica dentro dela. O `StrictMode` é um ajudante que só age em desenvolvimento e aponta erros comuns.

## Public ou assets?

| | `public/` | `src/assets/` |
| --- | --- | --- |
| Como usar | Pelo endereço: `/favicon.svg` | Com `import` no componente |
| Nome no build | Continua igual | Ganha um código, para o cache funcionar |
| Se o arquivo sumir | Erro só no navegador | Erro já no build |
| Bom para | Favicon, `robots.txt` | Imagens e ícones da interface |

```tsx
import logo from "./assets/logo.svg";

export function Cabecalho() {
  return <img src={logo} alt="Minha empresa" />;
}
```

## Conforme o projeto cresce

O React não obriga nenhuma organização. No começo, uma pasta de componentes basta. Quando houver vários assuntos, **agrupe por funcionalidade**: o que muda junto fica junto.

Em um projeto pequeno:

```arvore
src/
├── components/ # Peças reutilizáveis
├── hooks/ # Hooks próprios
├── pages/ # Uma por tela
└── App.tsx
```

Em um projeto maior:

```arvore
src/
├── features/
│   ├── carrinho/ # Componentes, hooks e chamadas do carrinho
│   └── produtos/ # Tudo o que é de produtos
├── components/ # Só o que várias funcionalidades usam
├── lib/ # Configuração de bibliotecas
└── App.tsx
```

> [!nao] Erro comum
>
> Criar dez pastas vazias no primeiro dia. Comece com poucas e separe quando a bagunça aparecer.
