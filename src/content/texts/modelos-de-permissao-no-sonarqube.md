> [!definicao]
>
> Um **modelo de permissão** é uma lista pronta de quem pode o quê. Quando um projeto nasce, o SonarQube **copia** essa lista para ele. Com um padrão no nome da chave, cada time recebe o modelo certo sem ninguém clicar.

> [!analogia] A forma de gelo
>
> Você não esculpe cada cubo: enche a **forma**, e saem todos iguais. Trocou a forma por uma de estrelinha? Os **próximos** saem em estrela. Os que já estão no copo continuam quadrados, e ninguém estranha, porque gelo não se reforma.

```animacao
forma-de-gelo-sonar
```

## Um modelo para o time de vendas

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/permissions/create_template" \
  -d name="Vendas" -d projectKeyPattern="vendas-.*"
for p in user codeviewer issueadmin; do
  curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/permissions/add_group_to_template" \
    -d templateName="Vendas" -d groupName=time-vendas -d permission=$p
done
```

`vendas-.*` é uma expressão regular: "começa com `vendas-`".

## Crie dois projetos e compare

```bash
for p in vendas-novo estoque-novo; do
  curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/projects/create" \
    -d project=$p -d name=$p -d visibility=private -o /dev/null
done
```

```text o que o time de vendas recebeu em cada um
vendas-novo: codeviewer, issueadmin, user
estoque-novo: nada
```

O primeiro já nasceu com o time certo. O segundo usou o modelo padrão.

## Mudou o modelo. E os antigos?

Continuam como estavam. Para reaplicar em todos os de vendas:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/permissions/bulk_apply_template" \
  -d templateName="Vendas" --data-urlencode "q=vendas-"
```

> [!sim] Reaplicar substitui
>
> A lista antiga do projeto é **trocada** pela do modelo. Permissões dadas à mão, uma por uma, somem. É um bom motivo para não dá-las à mão.

```ramos
Dois modelos servem para a mesma chave
Um tem padrão, e o outro é o padrão do servidor -> Ganha o que tem padrão
Dois têm padrões que casam -> O SonarQube recusa criar o projeto
Nenhum casa -> Vale o modelo padrão
```

> [!nao] Três ou quatro modelos
>
> Um por área costuma bastar, mais o padrão. Se cada projeto pede o seu, o problema está no desenho dos times, e não no SonarQube.

> [!atencao] Encha a forma certa
>
> O nome escolhe a forma, e o cubo já sai pronto. Trocar a forma só muda os próximos.
