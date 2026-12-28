> [!definicao]
>
> Escolher um framework é escolher **quanto vem decidido**. Os mínimos deixam quase tudo com você. Os completos já trazem as respostas mais comuns.

> [!analogia] Onde dormir na serra
>
> Você pode levar **lona e corda** e armar do seu jeito. Pode levar uma **barraca** leve, que abre rápido. Pode contratar um **engenheiro** que entrega a planta com cada viga numerada. Ou pode pegar a chave de um **chalé** com cama e chuveiro. Todos protegem da chuva. O que muda é o trabalho antes da primeira noite.

```animacao
noite-na-serra-adonisjs
```

## Lado a lado

| | Express | Fastify | NestJS | AdonisJS |
| --- | --- | --- | --- | --- |
| Ideia | O mínimo | Mínimo, com schemas e plugins | Arquitetura com módulos e decorators | Tudo incluído, por convenção |
| TypeScript | Tipos à parte | Tipos inclusos | Feito nele | Feito nele |
| Validação | Você escolhe | JSON Schema incluso | Via pipes, com biblioteca | VineJS |
| Banco | Você escolhe | Você escolhe | Integra TypeORM, Prisma e outros | Lucid |
| Login | Você monta | Você monta | Módulos com Passport | Pacote oficial |
| Páginas HTML | Motor à sua escolha | Plugin | Motor à sua escolha | Edge ou Inertia |
| Comunidade | A maior | Grande | Grande | Menor |

Por baixo, os quatro rodam no mesmo [servidor HTTP do Node](/conceitos/servidor-http-no-node).

## AdonisJS e NestJS

Os dois organizam projetos grandes, por caminhos diferentes.

- O [NestJS](/conceitos/introducao-ao-nestjs) pede que você declare **módulos** e ligue as classes com *decorators*, as marcas com `@`. A estrutura é explícita e combina com equipes grandes e com microsserviços.
- O Adonis prefere **convenção**: o controller mora numa pasta conhecida e já é encontrado. Há menos cerimônia, e o banco e o login têm uma resposta oficial.

A mesma rota, no Adonis:

```ts start/routes.ts
import router from '@adonisjs/core/services/router'
import Quarto from '#models/quarto'

router.get('/quartos/:id', async ({ params }) => {
  return Quarto.findOrFail(params.id)
})
```

```bash
curl http://localhost:3333/quartos/3
```

```json
{
  "id": 3,
  "nome": "Araucária",
  "capacidade": 2,
  "diariaCentavos": 19000,
  "ativo": true,
  "descricao": null,
  "createdAt": "2026-12-27T21:35:37.000+00:00",
  "updatedAt": "2026-12-27T21:35:37.000+00:00"
}
```

Não houve módulo para declarar nem repositório para registrar. No Nest, essas peças seriam escritas, e em troca ficaria visível quem depende de quem.

## AdonisJS e Laravel

Quem conhece Laravel se sente em casa: migrations, models, factories, um comando no terminal que cria arquivos. A diferença está embaixo. Laravel é PHP e tem um ecossistema muito maior, com produtos pagos de hospedagem e administração. O Adonis roda no Node, usa a **mesma linguagem do front-end** e gera tipos que a tela pode usar.

## E a velocidade?

Os testes que medem “olá, mundo” comparam o custo do framework sozinho. Num sistema de verdade, quase todo o tempo vai para o banco e para outras redes. Não escolha por esse número. Se a velocidade for crítica, meça o **seu** caso.

## Como decidir

```ramos
O que pesa mais no seu projeto?
Poucas rotas e liberdade total -> Express ou Fastify
API com contratos em JSON Schema e plugins -> Fastify
Equipe grande, muitos serviços, arquitetura explícita -> NestJS
Produto completo com banco, login e telas -> AdonisJS
A equipe já domina PHP -> Laravel
```

> [!sim] Combine com a equipe
>
> O melhor framework é o que as pessoas do projeto conseguem manter daqui a dois anos.

> [!nao] Não troque por moda
>
> Reescrever um sistema que funciona custa caro e raramente entrega algo que o usuário perceba.

> [!atencao] Dá para misturar
>
> As peças do Adonis também existem separadas. O VineJS, o Edge e o Japa funcionam em qualquer projeto Node. Você pode validar com o Vine dentro do Express e nunca usar o resto.
