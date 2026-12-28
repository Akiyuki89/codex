> [!definicao]
>
> O **Ace** é o programa de linha de comando do Adonis. Ele roda dentro do seu projeto e conhece a sua aplicação: cria arquivos, mexe no banco, lista rotas e executa testes.

> [!analogia] O controle remoto da pousada
>
> Você poderia levantar para ligar a luz, a bomba da piscina e o portão, um por um. Com o **controle**, faz tudo da cadeira, e os botões têm nome. Se esquecer para que serve um botão, o próprio visor explica. O Ace é esse controle.

```animacao
controle-remoto-adonisjs
```

## Os botões mais usados

| Comando | O que faz |
| --- | --- |
| `node ace serve --hmr` | Liga o servidor de desenvolvimento |
| `node ace make:controller quarto` | Cria um controller |
| `node ace make:model Quarto -m` | Cria um model e a migration dele |
| `node ace migration:run` | Aplica as mudanças no banco |
| `node ace list:routes` | Mostra todas as rotas |
| `node ace test` | Executa os testes |
| `node ace add @adonisjs/mail` | Instala e configura um pacote |
| `node ace codegen` | Refaz os arquivos gerados |

Digite só `node ace` para ver todos.

## Criar arquivos

```bash
node ace make:controller comodidade
```

```text Saída
DONE:    create app/controllers/comodidades_controller.ts
```

Você escreveu `comodidade`, no singular. O Ace pôs no plural, acrescentou `_controller` e escolheu a pasta. É a convenção em ação.

## Pedir ajuda

```bash
node ace make:controller --help
```

```text Ajuda do comando
Description:
  Create a new HTTP controller class in app/controllers. Use --resource for CRUD methods or --api
  for API-only CRUD (no create/edit)

Usage:
  node ace make:controller [options] [--] <name> [<actions...>]

Arguments:
  name                             The name of the controller
  [actions...]                     Create controller with custom method names

Options:
  -s, --singular                   Generate controller in singular form
  -r, --resource                   Generate resourceful controller with methods to perform CRUD
                                   actions on a resource
  -a, --api                        Generate resourceful controller without the "edit" and the
                                   "create" methods
  --contents-from[=CONTENTS-FROM]  Use the contents of the given file as the generated output
  -f, --force                      Forcefully overwrite existing files
```

## O REPL: conversar com a aplicação

**REPL** é um console em que cada linha roda na hora. O do Adonis já vem com o banco e os models ao alcance:

```text node ace repl
> (js) await loadModels()
> (js) const quarto = await models.quarto.find(1)
> (js) quarto.nome
'Jatobá'
> (js) .exit
```

O `loadModels` guarda todos os models em `models`. Digite `.ls` para ver as outras ajudas, como `loadRouter` e `loadHash`. Se você mudar o código, saia e entre de novo.

## O nosso arquivo de rascunho

O REPL é bom para uma linha. Para dez, um arquivo é melhor. Crie este comando no seu projeto. Os exemplos curtos da trilha usam ele:

```ts commands/rascunho.ts
import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class Rascunho extends BaseCommand {
  static commandName = 'rascunho'
  static description = 'Executa o arquivo rascunho.ts com a aplicação ligada'
  static options: CommandOptions = { startApp: true }

  async run() {
    await import(this.app.makeURL('rascunho.ts').href)
  }
}
```

O `startApp: true` liga a aplicação antes, e por isso o banco funciona. Agora escreva o que quiser em `rascunho.ts`, na raiz do projeto:

```ts rascunho.ts
import Quarto from '#models/quarto'

const quartos = await Quarto.all()

for (const quarto of quartos) {
  console.log(quarto.nome, quarto.capacidade)
}
```

```bash
node ace rascunho
```

```text Saída
Pitanga 3
Araucária 2
Ipê 4
Jatobá 2
```

A Pitanga, última cadastrada, veio primeiro: o `all()` ordena do registro mais novo para o mais antigo. Os [comandos próprios](/conceitos/comandos-ace-proprios) têm um artigo inteiro.

## Erro comum: a pasta errada

Fora da pasta do projeto, o Node responde que não achou o módulo `ace`. O programa é o arquivo `ace.js` que mora no **seu** projeto, e não um comando instalado no computador.

> [!atencao] add ou configure?
>
> O `node ace add` baixa o pacote e configura. Se ele já está em `node_modules`, use `node ace configure`, que só faz a segunda parte. Leia o que ele imprime: cada linha `DONE` é um arquivo do seu projeto que mudou.
