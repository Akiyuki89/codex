> [!definicao]
>
> A **Angular CLI** (*command line interface*, interface de linha de comando) é o programa **`ng`**. Ele executa as tarefas do projeto: criar arquivos, ligar o servidor, rodar testes, montar a versão final e atualizar versões.

> [!analogia] O canivete suíço
>
> Num acampamento, você pode levar faca, tesoura, saca-rolhas e chave de fenda, cada uma numa bolsa. Ou levar **um canivete**, com tudo preso no mesmo cabo. Cada lâmina faz uma coisa, e você nunca procura onde ficou a tesoura. O `ng` é o cabo; os comandos são as lâminas.

```animacao
canivete-suico-angular
```

## Os comandos principais

| Comando | Faz |
| --- | --- |
| `ng serve` | Liga o servidor de desenvolvimento |
| `ng generate` | Cria arquivos (atalho: `ng g`) |
| `ng test` | Roda os [testes](/conceitos/testes-no-angular) |
| `ng build` | [Monta](/conceitos/build-do-angular) a versão para publicar |
| `ng add` | Instala um pacote e já o configura |
| `ng update` | [Atualiza](/conceitos/ng-update) o Angular e conserta o código |
| `ng version` | Mostra as versões em uso |

## Como chamar

A CLI está dentro do projeto. Dentro da pasta, use o `npx`:

```bash
npx ng serve
npx ng version
```

Para digitar só `ng`, em qualquer pasta, instale também no computador:

```bash
npm install -g @angular/cli
```

Dentro de um projeto, vale sempre a versão **do projeto**. Por isso a instalação geral pode envelhecer sem estragar nada.

## Criar arquivos

```bash
ng generate component pets/cartao-pet
```

```text Saída
CREATE src/app/pets/cartao-pet/cartao-pet.css (0 bytes)
CREATE src/app/pets/cartao-pet/cartao-pet.spec.ts (554 bytes)
CREATE src/app/pets/cartao-pet/cartao-pet.ts (200 bytes)
CREATE src/app/pets/cartao-pet/cartao-pet.html (25 bytes)
```

A lógica, o HTML, o estilo e o teste nascem juntos, com os nomes combinados. Outros geradores úteis:

| Comando | Cria |
| --- | --- |
| `ng g service pets/pets` | Um [serviço](/conceitos/servicos-no-angular), em `pets.ts` |
| `ng g directive destaque` | Uma [diretiva](/conceitos/diretivas-no-angular), em `destaque.ts` |
| `ng g pipe idade` | Um [pipe](/conceitos/pipes-no-angular), em `idade-pipe.ts` |
| `ng g guard logado` | Um [guard](/conceitos/guards-no-angular), em `logado-guard.ts` |
| `ng g interceptor token` | Um [interceptador](/conceitos/interceptadores-no-angular), em `token-interceptor.ts` |

Quer ver antes de criar? Acrescente `--dry-run`: ele lista os arquivos e não grava nada.

## Opções úteis

```bash
ng serve --open               # abre o navegador
ng serve --port 4300          # outra porta
ng g c aviso --inline-style --inline-template   # tudo num arquivo só
ng build --configuration development            # montagem sem compactar
```

Para não repetir opções, grave-as no `angular.json`. Este comando faz todo componente novo nascer com o estilo embutido:

```bash
ng config schematics.@schematics/angular:component.inlineStyle true
```

## Instalar × adicionar

`npm install` só baixa um pacote. O **`ng add`** baixa **e configura**: altera o `angular.json`, inclui estilos, registra o que for preciso.

> [!sim] ng add
>
> Para pacotes feitos para o Angular, como `@angular/material`, `@angular/ssr` e `@angular/pwa`.

> [!nao] ng add em tudo
>
> Uma biblioteca comum de JavaScript não tem receita de instalação. Para ela, `npm install` basta.

> [!atencao] A CLI pergunta sobre estatísticas
>
> Na primeira vez, ela pede licença para enviar dados de uso ao time do Angular. É opcional. Para recusar de vez neste projeto, rode `ng analytics disable`.
