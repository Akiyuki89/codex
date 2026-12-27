> [!definicao]
>
> O **pacote** é o JavaScript e o CSS que a pessoa baixa. Quanto maior, mais ela espera, e em celular simples o pior nem é baixar: é **ler e executar**. O número a vigiar é o **inicial**, o que desce antes de a tela funcionar.

> [!analogia] O bote com limite de peso
>
> A plaquinha diz: 300 quilos. Cada mochila sozinha parece leve, e ninguém percebe quando passou. Por isso há uma **balança no píer**: passou do limite, o bote não sai, e alguém decide o que fica.

```animacao
bote-com-limite-angular
```

## Ler a tabela

O `ng build` termina assim (exemplo do [artigo anterior](/conceitos/defer-no-angular)):

```text Saída
Initial chunk files | Names         |  Raw size | Estimated transfer size
chunk-IW34S3KD.js   | -             | 161.68 kB |                47.63 kB
main-BUDMG7NZ.js    | main          | 773 bytes |               773 bytes
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 162.45 kB |                48.40 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-CWVGZ33H.js   | calendario    | 192.12 kB |                35.07 kB
```

| Coluna | O que é |
| --- | --- |
| *Initial* | Desce sempre, em qualquer página |
| *Lazy* | Só desce quando a rota ou o `@defer` pede |
| *Raw size* | O que o navegador precisa executar |
| *Estimated transfer size* | O que viaja pela rede, comprimido |

## A balança do píer

O projeto novo já traz **orçamentos** no `angular.json`:

```json
{
  "budgets": [
    { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" },
    { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
  ]
}
```

Eles olham o tamanho **sem** compressão. Passou do `maximumError`, o build **falha**:

```text Saída, com um limite de 100 kB
✘ [ERROR] bundle initial exceeded maximum budget. Budget 100.00 kB was not met by 62.45 kB with a total of 162.45 kB.
```

> [!nao] Aumentar o limite para o erro sumir
>
> Às vezes é justo, e muitas vezes é uma biblioteca que entrou sem ninguém ver. Descubra **quem** pesou antes de mexer no número.

> [!sim] Limite perto do tamanho atual
>
> Se o seu inicial tem 320 kB, ponha o erro em 400 kB. Com folga grande demais, a balança nunca apita.

## Achar quem pesa

```bash
ng build --stats-json
```

Isso grava um arquivo `browser-stats.json`. Abra-o no [analisador do esbuild](https://esbuild.github.io/analyze/), uma página que desenha cada arquivo com a área do seu tamanho. Os suspeitos de sempre saltam aos olhos.

| Suspeito | O que fazer |
| --- | --- |
| Biblioteca de datas | O `Intl` e o [DatePipe](/conceitos/pipes-no-angular) já resolvem? |
| Biblioteca de utilidades inteira | Importe só a função, ou escreva as três linhas |
| Editor de texto, gráfico, mapa | Ponha atrás de um `@defer` |
| Ícones, todos | Importe um por um |
| Tela que quase ninguém abre | [`loadComponent`](/conceitos/carregamento-sob-demanda-no-angular) |

## O que o Angular já faz

O build tira o que ninguém importa. O nome disso é *tree shaking*, “sacudir a árvore” para as folhas secas caírem. Um [serviço](/conceitos/servicos-no-angular) que nenhuma tela usa não entra. Um componente importado e não usado no template gera um aviso.

> [!nao] “CommonJS or AMD dependencies can cause optimization bailouts”
>
> Esse aviso diz que uma biblioteca usa um formato antigo de módulo. Dela, vem **tudo**. Procure a versão moderna, com [módulos ES](/conceitos/modulos-es), antes de silenciar.

> [!atencao] Olhe a cada mudança grande
>
> Anote o inicial comprimido no pedido de revisão: “de 82 para 85 kB”. Assim, cada quilo tem dono, e a conversa acontece na hora certa.
