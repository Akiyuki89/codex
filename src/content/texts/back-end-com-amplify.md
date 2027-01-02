> [!definicao]
>
> O **back-end** do Amplify dá ao seu site três peças ligadas entre si: um **banco PostgreSQL**, **cadastro e login** de usuários e uma **API** criada a partir das tabelas. Você escreve as tabelas e as regras em arquivos no repositório. O resto ele monta.

> [!analogia] O armário de encomendas
>
> Na portaria há uma parede de portinhas. Qualquer morador chega até a parede, sem falar com porteiro. Mas a senha de cada um abre **só a própria portinha**. A segurança está **na portinha**, e não na entrada do corredor. Se instalarem uma parede sem portinhas, todo mundo vê a encomenda de todo mundo.

```animacao
armario-de-encomendas-aws
```

## Por que isso é diferente

Em um sistema comum, o navegador pede ao **seu servidor**, e o seu código confere se a pessoa pode ver aquele pedido. Aqui não há servidor seu no meio: o navegador fala com a API, e a API fala com o banco. A conferência tem de morar no único lugar que sobra, o banco.

O PostgreSQL tem esse recurso. Chama-se **segurança por linha** (*row-level security*, RLS).

## A tabela com a portinha

```sql migrations/0001_pedidos.sql
create table pedidos (
  id      bigint generated always as identity primary key,
  dono    text not null default auth.uid(),
  cesta   text not null
);

alter table pedidos enable row level security;

create policy "ver os meus" on pedidos
  for select to authenticated using (auth.uid() = dono);
create policy "criar os meus" on pedidos
  for insert to authenticated with check (auth.uid() = dono);

grant select, insert on pedidos to authenticated;
```

São duas camadas, e as duas são obrigatórias. O `grant` deixa a pessoa **chegar à parede**. A `policy` decide **que portinha abre**. `auth.uid()` é o código de quem está logado.

Para ver a regra agir, rodamos essa migração em um PostgreSQL comum, com uma função `auth.uid()` de mentira no lugar da do Amplify:

```sql teste.sql
set role authenticated;

set app.uid = 'ana';
insert into pedidos (cesta) values ('frutas'), ('verduras');
set app.uid = 'bia';
insert into pedidos (cesta) values ('temperos');

select dono, cesta from pedidos;          -- a Bia pede "tudo"
insert into pedidos (dono, cesta) values ('ana', 'por conta dela');
```

```text saída
 dono |  cesta   
------+----------
 bia  | temperos
(1 row)

ERROR:  new row violates row-level security policy for table "pedidos"
```

A Bia pediu a tabela inteira e recebeu **só a linha dela**. E a tentativa de gravar em nome da Ana foi recusada pelo banco, sem uma linha de código no site.

## Sem a portinha

O erro que mais vaza dados nesse modelo é criar a tabela e esquecer o `enable row level security`:

```text A mesma consulta da Bia, sem a regra
 dono |  cesta   
------+----------
 ana  | frutas
 ana  | verduras
 bia  | temperos
(3 rows)
```

Nenhum erro, nenhum aviso. O site parece funcionar, porque a tela da Bia filtra. Se ela abrir as ferramentas do navegador e refizer a chamada sem o filtro, vê tudo. Teste sempre com **dois usuários**, pedindo o que é do outro.

O contrário também aparece: `permission denied for table pedidos` quer dizer que falta o `grant`.

## No código do site

```ts lib/pedidos.ts
import { createClient } from "@aws-amplifygen3/backend-client-js";

const nuvem = createClient(
  process.env.AMPLIFY_BACKEND_URL!,
  process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
);

await nuvem.auth.signIn.email({ email, password });
await nuvem.from("pedidos").insert({ cesta: "frutas" });
const { data } = await nuvem.from("pedidos").select("id, cesta").order("id");
```

A chave publicável pode aparecer no navegador: ela não abre nada sozinha. Este trecho segue a documentação e precisa da sua conta.

```bash
aws amplifygen3 local init --type fullstack
aws amplifygen3 local migration create --description "pedidos"
aws amplifygen3 local run
aws amplifygen3 deploy
```

O `local run` sobe banco, login e API no seu computador, com Docker e sem credencial da AWS. O `deploy` aplica a migração na prévia, em um banco separado do de produção.

## Gen 2 ou Gen 3

| | Gen 2 | Gen 3 |
| --- | --- | --- |
| Banco | [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb) | PostgreSQL 17 |
| API | GraphQL, com [AppSync](/conceitos/aws-appsync-graphql-gerenciado) | REST, criada das tabelas |
| Login | [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito) | Embutido, com Google, GitHub ou um user pool do Cognito |
| Como se escreve | TypeScript | SQL |
| Onde fica | Recursos na sua conta | Operado pela AWS |
| Dados em tempo real | Assinaturas do GraphQL | Não faz parte da API de tabelas |

Não há passagem automática de uma para a outra: as tabelas são refeitas, e os usuários criam senha nova. Um sistema em Gen 2 que funciona pode ficar onde está.

## Custo e sono

No plano gratuito são até 2 back-ends, com 100 horas de capacidade e 1 GB por banco. Sem visitas por **cinco minutos**, o banco dorme e para de contar. A primeira pessoa que chega espera alguns segundos. Sem uso por sete dias no plano gratuito, ele é pausado até alguém religar.

```ramos
Serve para o meu sistema?
Protótipo, ferramenta interna, produto começando -> Sim
Regras que são consulta e gravação de dados -> Sim
Muita lógica no servidor, integrações, filas -> API própria, com Lambda ou ECS
Exigência de banco dentro da minha rede -> RDS ou Aurora
```

> [!nao] Nem toda regra cabe em uma policy
>
> "O total do pedido é calculado pelo servidor" não se resolve confiando no navegador. Quem manda o preço pelo navegador compra a cesta por um centavo. Calcule no banco ou em uma função.

> [!atencao] Volta atrás do site não volta o banco
>
> O `rollback` desfaz o front-end. A migração já aplicada fica. Escreva mudanças de tabela que a versão anterior do site ainda entenda.
