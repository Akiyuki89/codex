> [!definicao]
>
> O **IAM** (*Identity and Access Management*) é o serviço que responde a uma pergunta, em cada chamada: **quem** está pedindo, e **pode**? As identidades dele são três: **usuário**, **grupo** e **papel** (*role*). Todas nascem sem permissão nenhuma.

> [!analogia] O crachá, a equipe e o colete
>
> Na quitanda da Jandira, a Ana tem um **crachá** com o nome dela. Ela faz parte da **equipe** do estoque, e a lista do que a equipe pode está na parede. E há um **colete de caixa** pendurado: quem está autorizado veste, trabalha no caixa e devolve no fim do turno. O colete não é de ninguém.

```animacao
cracha-equipe-colete-aws
```

## As três identidades

| | Usuário | Grupo | Papel |
| --- | --- | --- | --- |
| O que é | Uma identidade fixa | Um conjunto de usuários | Uma identidade para **vestir** |
| Tem senha ou chave? | Sim, e não vence sozinha | Não | Não. Entrega credencial que vence |
| Faz chamadas à AWS? | Sim | Não | Sim, depois de assumido |
| Serve para | Casos antigos ou sem saída | Dar permissão por função | Programas, serviços, outras contas, pessoas |

O root, dono da conta, fica fora desta tabela: ele pode tudo e [não se usa no dia a dia](/conceitos/usuario-root-e-mfa-na-aws).

## Nasce sem poder nada

Vamos criar a usuária `ana` e um bucket com um arquivo. As saídas desta trilha vêm de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack); na AWS, os códigos e horários mudam.

```bash
aws iam create-user --user-name ana --query User.Arn --output text
aws s3 mb s3://quitanda-estoque
aws s3 cp estoque.csv s3://quitanda-estoque/ --quiet
```

```text saída
arn:aws:iam::123456789012:user/ana
make_bucket: quitanda-estoque
```

O texto que começa com `arn:` é o [endereço completo](/conceitos/arn-o-endereco-de-cada-recurso-na-aws) da identidade. Agora a própria Ana tenta ler o arquivo, com a chave dela guardada no perfil `ana`:

```bash
aws s3 ls s3://quitanda-estoque --profile ana
```

```text saída
aws: [ERROR]: An error occurred (AccessDenied) when calling the ListObjectsV2 operation: Access Denied
```

`AccessDenied` é o erro mais visto da AWS. Ninguém proibiu a Ana. Só que ninguém **permitiu**, e o silêncio vale como não.

## Dar a permissão ao grupo

Dar permissão pessoa por pessoa vira bagunça no décimo funcionário. O grupo resolve:

```bash
aws iam create-group --group-name estoque --query Group.Arn --output text
aws iam attach-group-policy --group-name estoque \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess
aws iam add-user-to-group --group-name estoque --user-name ana
```

```text saída
arn:aws:iam::123456789012:group/estoque
```

```bash
aws s3 ls s3://quitanda-estoque --profile ana
aws s3 rm s3://quitanda-estoque/estoque.csv --profile ana
```

```text saída
2027-01-02 03:51:53         10 estoque.csv
delete failed: s3://quitanda-estoque/estoque.csv An error occurred (AccessDenied) when calling the DeleteObject operation: Access Denied
```

Ela lê, e não apaga. `AmazonS3ReadOnlyAccess` é uma **política gerenciada** pela AWS: uma lista de permissões pronta. A [anatomia dela](/conceitos/anatomia-de-uma-politica-em-json-na-aws) é o próximo artigo.

## O papel, que ninguém possui

Um papel tem **duas** listas, e confundi-las é o tropeço do primeiro mês:

**Duas perguntas sobre um papel**

```fluxo
Política de confiança | Quem pode vestir o colete?
Política de permissões | O que se faz com ele vestido?
```

Quem assume recebe três valores (chave, segredo e *token*) que param de funcionar na hora marcada. Um vazamento vira problema de **uma hora**, e não de anos. O caminho inteiro está em [AWS STS](/conceitos/aws-sts).

## Qual usar em 2027

```ramos
Quem vai acessar?
Uma pessoa da equipe -> Identity Center, que entrega um papel temporário
Um programa dentro da AWS -> Papel ligado à Lambda, à task ou à instância
O GitHub Actions -> Papel, por OIDC, sem chave guardada
Um servidor fora da AWS -> IAM Roles Anywhere, com certificado
Um sistema antigo que só aceita chave fixa -> Usuário próprio, com o mínimo, e chave trocada
```

Contas novas abertas pela experiência simplificada trazem ainda o **role manager** (desde agosto de 2026): ao configurar um serviço pelo console, ele cria o papel padrão sozinho. Ajuda a começar. Depois, vale apertar as permissões com o [Access Analyzer](/conceitos/iam-access-analyzer).

## Custo e limites

O IAM é **gratuito**. Os números que aparecem na prática:

| Limite | Valor inicial |
| --- | --- |
| Usuários por conta | 5.000 (não aumenta) |
| Grupos por usuário | 10 (não aumenta) |
| Papéis por conta | 1.000, até 10.000 a pedido |
| Políticas gerenciadas por papel | 20, até 25 a pedido |
| Chaves de acesso por usuário | 2 |

Duas chaves existem para a **troca**: cria-se a segunda, atualiza-se o programa, e só então se apaga a primeira.

> [!nao] Grupo não entra em política
>
> Não dá para escrever "o grupo estoque pode" na política de um bucket. Grupo não é uma identidade que faz chamadas, só um jeito de distribuir permissões. Aponte para o papel.

> [!atencao] Uma pessoa, uma identidade
>
> Três funcionários com a mesma chave são, para o [registro da conta](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail), uma pessoa só. Quando algo sumir, ninguém saberá quem foi.
