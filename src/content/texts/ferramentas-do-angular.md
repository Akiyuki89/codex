> [!definicao]
>
> Quatro ferramentas acompanham quem programa em Angular: a **extensão do editor**, a **extensão do navegador**, o **compilador**, que confere tudo, e o **formatador**. Nenhuma é obrigatória, e todas economizam tempo.

> [!analogia] O consultório do dentista
>
> O **espelhinho** mostra o que está à vista. O **raio X** mostra a raiz. E a luz forte ajuda nos dois. Dá para examinar sem nada disso, mas o buraco pequeno passa. O editor é o espelhinho, o DevTools é o raio X.

```animacao
consultorio-do-dentista-angular
```

## No editor: Language Service

No VS Code, instale a extensão **Angular Language Service**. O projeto novo já a sugere ao ser aberto. Em outros editores, como os da JetBrains, o suporte ao Angular cumpre esse papel.

Dentro do HTML você passa a ter:

- sugestões ao digitar `{{ pet().` ;
- erro sublinhado quando um nome não existe;
- o tipo de cada coisa, ao parar o mouse;
- **ir para a definição**, do HTML para a classe.

## O compilador é seu amigo

O Angular confere os tipos **também no template**. Isto não monta:

```html
<app-cartao-pet [idade]="'três'" />
```

Se `idade` pede um número, o `ng build` acusa `Type 'string' is not assignable to type 'number'`, com arquivo e linha. Essa checagem rigorosa é o padrão desde a versão 22. Deixe-a ligada: ela encontra em segundos o que a pessoa que usa o sistema encontraria depois.

## No navegador: Angular DevTools

É uma extensão para Chrome e Firefox. Abra as ferramentas do desenvolvedor com `F12` e procure a aba **Angular**:

| Aba | Mostra |
| --- | --- |
| Components | A árvore de componentes e os valores de cada um, que você pode editar |
| Profiler | O que foi conferido a cada mudança, e quanto demorou |
| Injector Tree | De onde vem cada [serviço](/conceitos/hierarquia-de-injetores-no-angular) |
| Router Tree | A árvore de [rotas](/conceitos/rotas-no-angular) |

Na aba Components, o botão **Show Signal Graph** desenha a ligação entre [signals](/conceitos/signals-no-angular), `computed` e o template: quem depende de quem.

## Formatar o código

O projeto novo já traz o **Prettier** configurado, inclusive para os templates:

```bash
npx prettier --write src
```

O exame de estilo e de erros comuns (*lint*) não vem de fábrica. Ele chega com `ng add angular-eslint`, e o assunto está em [organização de projeto](/conceitos/organizacao-de-projeto-angular).

## Se você usa um assistente de IA

Modelos de IA costumam sugerir Angular **antigo**, porque leram muito código antigo. A CLI oferece dois remédios:

```bash
ng generate ai-config
ng mcp
```

O primeiro cria arquivos de instrução com as boas práticas atuais. O segundo é um servidor que o assistente consulta: ele pesquisa a documentação oficial, lista os projetos e roda tarefas. Você não o chama à mão; quem o liga é a configuração do assistente.

> [!sim] Confira o que veio
>
> Código com `*ngIf`, `@Input()` ou `constructor(private http: HttpClient)` funciona, mas é o [estilo anterior](/conceitos/sintaxe-antiga-do-angular).

> [!atencao] DevTools vazio num site publicado
>
> A montagem de produção tira as informações de depuração. O DevTools só enxerga a aplicação ligada com `ng serve`, ou montada com `--configuration development`.
