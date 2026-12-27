> [!definicao]
>
> O create-vue entrega uma pasta com **poucos arquivos importantes** e vários de configuração. Quase todo o seu trabalho acontece dentro de **`src/`**.

> [!analogia] A planta do teatro
>
> Antes do primeiro ensaio, alguém mostra o prédio: a **porta de entrada**, o **palco**, os **camarins**, o **depósito**, a **sala de máquinas**. Você não vai mexer na sala de máquinas toda semana. Basta saber onde ela fica.

```animacao
planta-do-predio-vuejs
```

## O mapa

```arvore
loja-de-plantas/
├── index.html  # a porta de entrada
├── package.json  # dependências e comandos
├── vite.config.ts  # configuração do Vite
├── tsconfig.json  # configuração do TypeScript
├── env.d.ts  # tipos que o Vite oferece
├── public/  # arquivos copiados sem mudança
│   └── favicon.ico
└── src/  # o seu código
    ├── main.ts  # liga tudo
    ├── App.vue  # o componente raiz
    ├── assets/  # estilos e imagens usados pelo código
    └── components/  # as peças da tela
```

Se você escolheu a página em branco, `assets/` e `components/` ainda não existem. Crie quando precisar.

## Como a página nasce

São três arquivos em sequência. Primeiro, o `index.html`, com um espaço vazio:

```html index.html
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
```

Depois, o `main.ts`, que põe o Vue nesse espaço:

```ts src/main.ts
import { createApp } from 'vue'
import App from './App.vue'

createApp(App).mount('#app')
```

Por fim, o `App.vue`, que mostra a tela e chama os outros componentes.

**Do endereço à tela**

```fluxo
O navegador abre o index.html
O index.html carrega o main.ts
O main.ts cria a aplicação com o App.vue
O App.vue entra na div com id app
```

A página é uma só, e o Vue troca o que há dentro dela. O nome disso é **SPA**, *Single-Page Application*.

## public ou assets?

| | `public/` | `src/assets/` |
| --- | --- | --- |
| Como usar | Pelo endereço: `/favicon.ico` | Com `import` ou caminho no template |
| O Vite mexe? | Não, só copia | Sim: otimiza e põe um código no nome |
| Bom para | Ícone do site, `robots.txt` | Imagens e estilos dos componentes |

Na dúvida, fique com `src/assets/`. Se o arquivo não existir, o build avisa.

## O atalho @

O projeto já vem com um apelido: **`@` significa `src`**. Em vez de contar pontinhos:

```ts antes.ts
import CartaoPlanta from '../../../components/CartaoPlanta.vue'
```

escreva:

```ts depois.ts
import CartaoPlanta from '@/components/CartaoPlanta.vue'
```

O segundo continua certo mesmo se você mudar o arquivo de pasta.

## Os comandos

| Comando | Faz |
| --- | --- |
| `npm run dev` | Liga o servidor de desenvolvimento |
| `npm run build` | Confere os tipos e gera a pasta `dist/` |
| `npm run preview` | Mostra o resultado do build |
| `npm run type-check` | Só confere os tipos |

> [!atencao] O servidor não confere tipos
>
> O `npm run dev` **ignora** erros de TypeScript, para ser rápido. Quem os mostra é o editor e o `npm run type-check`. Por isso um projeto pode funcionar na sua máquina e falhar no build.
