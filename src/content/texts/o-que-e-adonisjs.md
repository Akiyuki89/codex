> [!definicao]
>
> O **AdonisJS** é um **framework completo** para criar o lado do servidor com Node.js e TypeScript. *Framework* é uma estrutura pronta: ela já decide onde cada coisa fica, e você escreve a parte que é só do seu projeto.

> [!analogia] A chave da pousada pronta
>
> Duas pessoas vão abrir uma pousada. A primeira recebe um terreno: compra tijolo, cama, fogão, e descobre no caminho que o fogão não cabe na cozinha. A segunda recebe a **chave** de uma casa com camas feitas, cozinha equipada e campainha ligada. Ela só decide os quartos, os preços e o nome na placa. O Adonis é a segunda chave.

```animacao
chave-da-pousada-adonisjs
```

## O que já vem dentro

Quase todo sistema precisa das mesmas peças. No Adonis, elas são da mesma família:

| Você precisa de | A peça do Adonis |
| --- | --- |
| Endereços e respostas | [Rotas](/conceitos/rotas-no-adonis) e [controllers](/conceitos/controllers-do-adonis) |
| Conferir o que a pessoa mandou | [VineJS](/conceitos/validacao-no-adonis) |
| Guardar dados | [Lucid](/conceitos/lucid-no-adonis), o ORM |
| Saber quem é a pessoa | [Autenticação](/conceitos/autenticacao-no-adonis) |
| Montar páginas | [Edge](/conceitos/edge-no-adonis) ou [Inertia](/conceitos/inertia-no-adonis) |
| E-mail, filas, cache, arquivos | Pacotes oficiais, instalados com um comando |
| Provar que funciona | [Japa](/conceitos/testes-no-adonis), o executor de testes |

**ORM** é a ferramenta que deixa você ler e gravar no banco usando classes, em vez de escrever SQL à mão o tempo todo.

## A cara do código

Um endereço que responde, no arquivo de rotas:

```ts start/routes.ts
import router from '@adonisjs/core/services/router'

router.get('/ola/:nome', ({ params }) => {
  return { mensagem: `Bem-vindo à pousada, ${params.nome}!` }
})
```

```bash
curl http://localhost:3333/ola/Bia
```

```json
{ "mensagem": "Bem-vindo à pousada, Bia!" }
```

Você devolveu um objeto comum. O Adonis percebeu, transformou em JSON e respondeu. Nesta trilha, as respostas longas aparecem quebradas em linhas para facilitar a leitura; no terminal, elas saem numa linha só.

## O caminho de um pedido

**Do navegador até a resposta**

```fluxo
A pessoa pede um endereço
A rota descobre quem atende aquele endereço
O middleware confere o que precisa, como o login
O controller faz o trabalho
O model busca ou grava no banco
A resposta volta como página ou como JSON
```

Esse desenho se chama [MVC](/conceitos/introducao-a-arquitetura-mvc): *model* cuida dos dados, *view* cuida da tela e *controller* liga os dois.

## Quando usar

> [!sim] Boa escolha
>
> Sistemas com cadastro, login, banco e várias telas ou uma API. Equipes que querem todo projeto com a mesma cara. Quem gosta do jeito do Laravel, do Rails ou do Django e trabalha com TypeScript.

> [!nao] Talvez não
>
> Uma função minúscula que só repassa um dado, ou um projeto em que você quer escolher cada peça. Nesse caso, um framework mínimo pesa menos na cabeça.

## O preço da casa pronta

Vir pronto tem um custo: há **convenções** para aprender. Os arquivos têm lugar, os nomes têm padrão e a documentação é a do próprio Adonis. A comunidade também é menor que a do Express, então você vai achar menos respostas prontas em fóruns. Em troca, as peças não brigam entre si.

> [!atencao] Cuidado com a idade do tutorial
>
> O nome é o mesmo desde 2015, mas a versão 4 usava JavaScript puro, a 5 trocou tudo para TypeScript, a 6 adotou os módulos ES e a **7**, de fevereiro de 2026, mudou a geração de tipos e os models. Se o exemplo importa de `@ioc:Adonis/...`, ele é da versão 5 e não funciona aqui. Veja [como migrar](/conceitos/migrar-do-adonis-6).
