> [!definicao]
>
> Você pode guardar toda a infraestrutura em **um** repositório (*monorepo*) ou dividir em **vários**. Não existe certo para todos. Existe o que combina com o tamanho do time.

> [!analogia] Uma cozinha ou várias
>
> Em uma casa, uma cozinha basta: tudo à mão. Em um hotel, a cozinha do restaurante, a do café e a dos funcionários são **separadas**, e cada chefe tem a sua chave. Mas todos usam as **mesmas receitas** da casa.

```animacao
cozinhas-do-hotel-terraform
```

## Os três desenhos

**Um repositório de infraestrutura:**

```arvore
infra/
  modulos/
    rede/
    servico/
  producao/
    rede/
    loja/
  homologacao/
    rede/
    loja/
```

**Junto com a aplicação:**

```arvore
loja/
  src/
  Dockerfile
  infra/  # só o que é desta aplicação
    main.tf
```

**Vários repositórios:** um para a plataforma, um para os módulos, e a pasta `infra/` em cada aplicação.

## O que muda

| | Um só | Junto da aplicação | Vários |
| --- | --- | --- | --- |
| Achar as coisas | Fácil | Fácil para o time dono | Precisa de mapa |
| Mudar módulo e uso juntos | Um pull request | Dois | Dois |
| Permissão por pasta | Limitada | Natural | Natural |
| Código e infraestrutura no mesmo pull request | Não | Sim | Só na aplicação |
| CI | Precisa saber o que mudou | Direto | Direto |

## Um caminho que costuma dar certo

**Conforme o time cresce**

```fluxo
Um repositório infra, com pastas e módulos locais
Os módulos ganham repositório e versões próprias
O que é só de uma aplicação muda para junto dela
A plataforma fica com rede, contas e segurança
```

Não precisa chegar ao fim. Muitas empresas vivem bem no primeiro passo.

## Repositório não é estado

É a confusão mais comum. Um repositório pode ter **trinta estados**, um por pasta. O tamanho do estrago é decidido pelo [estado](/conceitos/dividir-o-state-em-camadas), e não pelo repositório.

## Em um repositório só, rode apenas o que mudou

```yaml exemplo
on:
  pull_request:
    paths:
      - "producao/loja/**"
      - "modulos/servico/**"
```

A segunda linha é a que se esquece: mudar o módulo muda quem o usa.

> [!sim] Um arquivo CODEOWNERS
>
> Ele exige a aprovação do time certo em cada pasta. É a versão simples da permissão por pasta.

> [!nao] Dividir em vários antes de ter vários times
>
> Uma pessoa com cinco repositórios só ganhou cinco lugares para atualizar.

> [!atencao] A pergunta que decide
>
> “Quem precisa aprovar esta mudança?” Se é sempre o mesmo grupo, um repositório. Se são grupos diferentes, vários.
