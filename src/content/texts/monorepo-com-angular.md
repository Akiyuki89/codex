> [!definicao]
>
> Um **monorepo** é um repositório com **vários projetos**: o site da clínica, o painel da equipe e a biblioteca que os dois usam. No Angular, isso já vem pronto e se chama **workspace**.

> [!analogia] O condomínio
>
> Cada família tem a sua porta, e a caixa d'água é uma só. Trocou o encanamento? Todos ganham no mesmo dia. Em troca, ninguém decide sozinho a cor do prédio, e a obra de um **faz barulho** para os outros.

```animacao
condominio-de-projetos-angular
```

## Montar

```bash
ng new bichobom --no-create-application
cd bichobom
ng generate application site --ssr
ng generate application painel
ng generate library bicho-ui
```

```arvore
bichobom/
  angular.json
  package.json
  projects/
    site/
    painel/
    bicho-ui/
```

Há **um** `package.json`, com as versões de todos, e um `angular.json`, com um bloco para cada projeto. Os comandos recebem o nome:

```bash
ng serve painel
ng test bicho-ui
ng build site
```

A ordem importa: a biblioteca se constrói **antes** de quem a usa.

## O que se ganha

- Mudar uma entrada da biblioteca e consertar os dois usos, **no mesmo commit**.
- Um só `ng update` para todos.
- Procurar quem usa uma função e achar **tudo**.

## O que custa

> [!nao] Times que publicam em ritmos muito diferentes
>
> A versão do Angular é compartilhada. Um time preso à antiga segura os outros.

> [!nao] Testar tudo a cada mudança
>
> Mexeu no texto do site, e a integração roda os testes do painel. Com dez projetos, isso vira espera.

## Quando o Nx ajuda

A CLI não sabe quais projetos foram afetados por uma mudança. O **Nx**, uma ferramenta à parte, desenha esse mapa e guarda resultados:

```bash
npx nx affected -t test
```

| | Workspace da CLI | Nx |
| --- | --- | --- |
| Várias aplicações | Sim | Sim |
| Testar só o que foi afetado | Não | Sim |
| Reaproveitar resultado de outra máquina | Não | Sim |
| Regras de quem importa quem | Com [lint à mão](/conceitos/organizacao-de-projeto-angular) | Prontas, por etiqueta |
| Mais uma ferramenta para aprender e atualizar | Não | Sim |

> [!sim] Comece pela CLI
>
> Duas ou três aplicações vão bem. O Nx pode entrar depois, num repositório que já existe, com `npx nx init`.

## E os microfrontends?

São aplicações **publicadas em separado** que se juntam no navegador. Cada time entrega a sua sem esperar os outros. O preço é alto: versões que precisam combinar, erro que só aparece com tudo junto, páginas mais pesadas.

> [!nao] Dividir porque o projeto cresceu
>
> O que resolve tamanho é [separar por assunto](/conceitos/organizacao-de-projeto-angular) e [carregar sob demanda](/conceitos/carregamento-sob-demanda-no-angular).

> [!sim] Dividir porque há **muitos times** e a fila de publicação virou o gargalo
>
> Aí o preço pode valer. A ferramenta mais usada no Angular atual é a Native Federation.

> [!atencao] Monorepo não é monólito
>
> O repositório é um, e cada aplicação tem o próprio build, o próprio endereço e a própria publicação.
