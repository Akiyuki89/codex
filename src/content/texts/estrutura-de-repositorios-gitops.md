> [!definicao]
>
> A **estrutura de repositórios** é a decisão de **onde cada arquivo mora**: o código da aplicação, a base dos manifestos e o que muda em cada ambiente.

> [!analogia] O caderno de receitas e o quadro de pedidos
>
> No restaurante, a receita do bolo fica no **caderno**. No **quadro** fica o que servir hoje em cada salão. O cozinheiro melhora a receita dez vezes por semana. O quadro só muda quando alguém decide servir. Se os dois fossem a mesma folha, cada rabisco na receita mudaria o jantar.

```animacao
caderno-e-quadro-argocd
```

## Dois repositórios

| | Código (`vitrine`) | Entregas (`entregas`) |
| --- | --- | --- |
| Guarda | programa e testes | manifestos |
| Muda | várias vezes ao dia | quando algo é publicado |
| Quem aprova | o time | o time e, em produção, mais alguém |
| Quem lê | o CI | o Argo CD |

Há três motivos para separar. O CI grava a nova versão nas entregas; se fosse o mesmo repositório, esse commit dispararia o CI outra vez, num círculo. O histórico de entregas fica limpo: cada commit é uma publicação. E dá para ter permissões diferentes.

Num projeto de uma pessoa, uma pasta `entregas/` dentro do próprio repositório funciona. Só faça o CI ignorar essa pasta.

## Uma pasta por ambiente

```arvore
entregas/
  aplicacoes/
    loja-teste.yaml
    loja-producao.yaml
  loja/
    base/
      deployment.yaml
      service.yaml
      kustomization.yaml
    teste/
      kustomization.yaml
    producao/
      kustomization.yaml
```

A `base` é o que é igual. Cada ambiente diz **só o que muda**:

```yaml loja/producao/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../base
replicas:
- count: 2
  name: vitrine
images:
- digest: sha256:74e709ee61beea900601e7ac55e3c5fc3e864ba11b853c4264aa4cbb6087429e
  name: ghcr.io/stefanprodan/podinfo
```

Quer saber a diferença entre teste e produção? Compare as duas pastas. Ela cabe na tela.

## Por que não uma branch por ambiente

Parece natural: `teste` e `producao`, e publicar é fazer *merge*. O problema aparece com o tempo.

- Produção tem 2 cópias e teste tem 1. O *merge* tenta levar o 1 junto. Alguém precisa separar, a cada publicação, o que vai e o que não vai.
- Uma correção urgente entra direto na `producao` e nunca volta para `teste`. As branches se afastam em silêncio.
- Para ver o estado de tudo, é preciso trocar de branch várias vezes.

Com pastas, publicar é mudar **uma linha** na pasta de produção.

As branches de ambiente que aparecem em [Manifestos renderizados](/conceitos/manifestos-renderizados-no-argo-cd) são outra coisa: ninguém escreve nelas à mão. Uma ferramenta as gera a partir das pastas.

## Quem aprova o quê

No GitHub, o arquivo `CODEOWNERS` liga pastas a donos:

```text .github/CODEOWNERS
/loja/producao/   @loja-exemplo/plataforma
/aplicacoes/      @loja-exemplo/plataforma
/loja/            @loja-exemplo/vendas
```

Cuidado com a ordem: vale a **última** linha que combina. Do jeito acima, `/loja/` vence também para a pasta de produção. O certo é pôr a regra geral **primeiro** e as específicas depois:

```text .github/CODEOWNERS
/loja/            @loja-exemplo/vendas
/loja/producao/   @loja-exemplo/plataforma
/aplicacoes/      @loja-exemplo/plataforma
```

## Um repositório ou vários

Comece com **um** repositório de entregas para a empresa. É mais fácil de procurar e de mudar em lote. Divida quando os times precisarem de permissões que as pastas não dão, ou quando ele ficar tão grande que cada commit de um time faça o Argo CD reler o dos outros. Para esse segundo caso há remédio em [Desempenho e alta disponibilidade](/conceitos/desempenho-e-alta-disponibilidade-do-argo-cd).

> [!sim] A `base` sem versão de ambiente
>
> Nela fica o que vale para todos. Imagem, cópias e endereço ficam na pasta de cada um.

> [!nao] Copiar a base inteira para cada ambiente
>
> Três cópias começam iguais e terminam com três comportamentos. Ninguém lembra qual diferença foi de propósito.

> [!atencao] Mudar a base muda produção na hora
>
> Um commit em `base/` vale para **todos** os ambientes ao mesmo tempo. Se a mudança é arriscada, faça-a primeiro como ajuste na pasta `teste`. Depois de aprovada, mova para a `base` e apague o ajuste.
