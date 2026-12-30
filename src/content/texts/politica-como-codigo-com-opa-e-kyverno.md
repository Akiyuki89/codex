> [!definicao]
>
> **Política como código** é escrever as regras da casa em uma linguagem que o computador executa. O **OPA** (*Open Policy Agent*) serve para qualquer coisa: arquivos, APIs, nuvem. O **Kyverno** é feito para o Kubernetes, e as regras dele parecem os próprios manifestos.

> [!analogia] A régua do brinquedo no parque
>
> “Só para maiores de 1,20 m” em um cartaz gera discussão: o pai jura que o filho tem. A **régua** de madeira na entrada resolve. É a mesma para todos, não tem dia ruim, e a criança pode se medir em casa antes de sair.

```animacao
regua-do-brinquedo
```

## Onde a regra atua

| Lugar | Quem barra | Para quê |
| --- | --- | --- |
| computador de quem escreve | a pessoa roda o comando | descobrir em segundos |
| esteira | [análise](/conceitos/analisar-terraform-e-manifestos) | antes de juntar |
| entrada do ambiente | o porteiro (*admission controller*) | ninguém contorna, nem pelo painel |
| o que já roda | varredura periódica | o que entrou antes da regra |

O ideal é **uma** regra, nos quatro.

## OPA: a regra em Rego

Três regras da escola para tudo que sobe no Kubernetes:

```text politica/portal.rego
package escola

import rego.v1

deny contains msg if {
	some c in input.spec.template.spec.containers
	c.securityContext.privileged
	msg := sprintf("%s: tire 'privileged'; peça ajuda no canal #plataforma", [c.name])
}

deny contains msg if {
	some c in input.spec.template.spec.containers
	not contains(c.image, "@sha256:")
	msg := sprintf("%s: use a imagem pelo digest, e não pela etiqueta", [c.name])
}

deny contains msg if {
	not input.metadata.labels.dono
	msg := "falta a etiqueta 'dono': quem recebe o chamado?"
}
```

Leia assim: “**nega**, com esta mensagem, **se** todas as linhas de dentro forem verdade”.

```bash
opa eval -f pretty -d politica -i portal.json 'data.escola.deny'
```

```text saída
[
  "falta a etiqueta 'dono': quem recebe o chamado?",
  "portal: tire 'privileged'; peça ajuda no canal #plataforma",
  "portal: use a imagem pelo digest, e não pela etiqueta"
]
```

## A regra também tem teste

Regra errada barra gente certa. Por isso, casos bons e ruins, no mesmo lugar:

```text politica/portal_test.rego
package escola_test

import rego.v1

import data.escola

bom := {
	"metadata": {"name": "portal", "labels": {"dono": "eva"}},
	"spec": {"template": {"spec": {"containers": [{"name": "portal", "image": "portal@sha256:aa11"}]}}},
}

test_bom_passa if count(escola.deny) == 0 with input as bom

test_privilegiado_para if {
	ruim := json.patch(bom, [{"op": "add", "path": "/spec/template/spec/containers/0/securityContext", "value": {"privileged": true}}])
	count(escola.deny) == 1 with input as ruim
}

test_iniciador_privilegiado_para if {
	ruim := json.patch(bom, [{"op": "add", "path": "/spec/template/spec/initContainers", "value": [{"name": "prepara", "image": "x@sha256:bb", "securityContext": {"privileged": true}}]}])
	count(escola.deny) == 1 with input as ruim
}
```

```text saída
FAIL: 1/3
PASS: 2/3
data.escola_test.test_iniciador_privilegiado_para: FAIL (340.904µs)
```

O terceiro teste **falhou** e achou um buraco: o Kubernetes tem outra lista, a dos contêineres que rodam antes (`initContainers`), e a nossa regra nunca olhou para ela. O conserto:

```text
todos contains c if some c in input.spec.template.spec.containers
todos contains c if some c in input.spec.template.spec.initContainers
```

```text saída
PASS: 3/3
```

## Kyverno: a regra no próprio ambiente

O Kyverno roda dentro do Kubernetes e responde a cada pedido de criação. A mesma ideia, no formato dele:

```yaml imagem.yaml
apiVersion: policies.kyverno.io/v1
kind: ValidatingPolicy
metadata:
  name: imagem-pelo-digest
spec:
  validationActions: [Audit]
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [deployments]
  validations:
    - expression: >-
        object.spec.template.spec.containers.all(c, c.image.contains("@sha256:"))
      message: use a imagem pelo digest, e não pela etiqueta
```

`Audit` **anota**, sem recusar. Quando a lista de infrações zerar, troque por `Deny`. O programa de linha de comando testa sem precisar de um cluster:

```bash
kyverno apply imagem.yaml --resource portal.yaml
```

```text saída
Applying 1 policy rule(s) to 1 resource(s)...
policy imagem-pelo-digest -> resource escola/Deployment/portal failed:
1 - validation use a imagem pelo digest, e não pela etiqueta
pass: 0, fail: 1, warn: 0, error: 0, skip: 0 

pass: 1, fail: 0, warn: 0, error: 0, skip: 0 
```

## Cuidado com exemplos antigos

Quase todo tutorial de Kyverno usa `ClusterPolicy`. A versão **1.20**, de novembro de 2026, deixou de executá-la:

```text saída
Kyverno v1.20 removed execution of legacy kyverno.io policy types and no longer accepts 
create or update requests for them
```

Quem atualizar sem migrar fica com regras que **existem na lista e não protegem**. Confira antes.

## Exigir assinatura

Aqui se fecha o ciclo do [Cosign](/conceitos/sigstore-e-cosign): uma `ImageValidatingPolicy` recusa imagem que não tenha sido assinada pela **sua** esteira. (O formato está na documentação do Kyverno; não o executamos aqui.) Ela também evita o caso mais simples de todos: alguém subir, pelo painel, uma imagem baixada da internet.

## E se o porteiro cair?

| Escolha | O porteiro caiu | Use em |
| --- | --- | --- |
| falha **fechada** (`Fail`) | nada novo sobe, nem o conserto | produção, com o porteiro em 3 cópias |
| falha **aberta** (`Ignore`) | tudo passa | começo, ambientes de teste |

Exclua da regra o espaço do próprio porteiro e o `kube-system`. Já houve quem trancasse a chave do lado de dentro.

- [ ] Cinco regras, no máximo, para começar
- [ ] Teste de caso bom **e** ruim para cada uma
- [ ] Um mês só anotando
- [ ] Exceção em arquivo, com dono e validade
- [ ] Decisão escrita sobre o porteiro caído

> [!nao] A regra que ninguém entende
>
> “Violação da política SEC-0043.” E agora? Se a mensagem não diz o que fazer, a pessoa vai procurar quem **desligue** a regra.

> [!atencao] Comece pela etiqueta “dono”
>
> É inofensiva, todos entendem e, no próximo incidente às 3h, alguém vai agradecer.
