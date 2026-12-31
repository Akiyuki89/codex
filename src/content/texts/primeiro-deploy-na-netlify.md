> [!definicao]
>
> O **Netlify Drop** é uma página em que você solta uma pasta, e ela vira um site no ar. É o deploy mais curto que existe.

> [!analogia] Soltar a carta na caixa do correio
>
> Você não precisa conhecer o carteiro nem a rota. Põe a carta **já fechada** na caixa, e ela chega. Mas o correio não escreve a carta por você.

```animacao
carta-na-caixa-netlify
```

## Passo a passo

1. Gere a pasta final do projeto:

```bash
cd web
npm run build
```

2. Abra `app.netlify.com/drop` e entre com GitHub, GitLab, Bitbucket ou e-mail.
3. Abra o gerenciador de arquivos na pasta `web`.
4. Arraste a pasta **`dist`** para o espaço indicado na página.
5. Espere alguns segundos. O endereço aparece, com um nome sorteado terminado em `netlify.app`.
6. Abra no celular, fora do Wi-Fi de casa. Se abriu, está no mundo.

## Site só com HTML

Não tem build? A pasta do site é a própria pasta que você arrasta. Ela precisa ter um `index.html` na raiz:

```arvore
meu-site/
├── index.html
├── estilo.css
└── fotos/
    └── capa.webp
```

## Troque o nome sorteado

No projeto, procure a configuração do **nome do projeto** (*Project name*). O nome vira o começo do endereço: `recados-da-bia.netlify.app`. Ele precisa ser único no mundo todo.

## O que o Drop não faz

| Você espera | O que acontece |
| --- | --- |
| Que ele rode `npm run build` | Não roda. A pasta vai como está |
| Que ele atualize sozinho | Não atualiza. Arraste de novo |
| Que as funções funcionem | Funções pedem Git ou a [CLI](/conceitos/netlify-cli) |

> [!sim] Use para mostrar uma ideia
>
> Protótipo, trabalho da faculdade, página de festa. Em minutos o endereço está no grupo.

> [!nao] Arrastar a pasta do projeto inteira
>
> Vão junto o código, o `node_modules` e talvez o `.env`. Só a pasta `dist` interessa.

> [!atencao] Página em branco depois do arrasto
>
> Abra o console do navegador (F12). Arquivos com 404 costumam indicar que o build foi feito para uma subpasta. No Vite, confira a opção `base` do `vite.config.js`.
