> [!definicao]
>
> O **Checkov** é uma ferramenta livre que confere arquivos de infraestrutura (Terraform, Kubernetes, Dockerfile) contra regras prontas. O **OPA** (*Open Policy Agent*) é um avaliador de políticas de uso geral: você escreve a regra na linguagem **Rego** e ele responde sobre qualquer JSON.

> [!analogia] O fiscal que olha a planta antes da obra
>
> Com a planta na mesa, ele aponta: “falta a saída de emergência”. Risca-se com lápis. Depois do prédio pronto, a mesma frase custa uma parede. E há dois tipos de exigência: a do corpo de bombeiros, igual para todos, e a do condomínio, que só vale ali.

```animacao
fiscal-e-a-planta
```

## Regras dos bombeiros: Checkov

```bash
checkov -d infra/ --compact
```

Sem escrever nada, ele confere centenas de pontos: armazenamento público, disco sem cifra, porta de administração aberta ao mundo, contêiner como administrador. Cada achado tem um código (`CKV_…`) e uma explicação.

É o começo certo para quem nunca conferiu. Rode, conserte o que é grave, e registre o que ficou.

## Regras do condomínio: OPA

“Todo recurso da escola tem **dono**, e nada fica fora do **Brasil**.” Nenhuma ferramenta pronta sabe disso. Em Rego:

```text casa.rego
package escola

import rego.v1

recusas contains texto if {
	some r in input.resource_changes
	"create" in r.change.actions
	not r.change.after.tags.dono
	texto := sprintf("%s: falta a etiqueta 'dono'. Acrescente tags = { dono = \"equipe\" }", [r.address])
}

recusas contains texto if {
	some r in input.resource_changes
	regiao := r.change.after.region
	regiao != "sa-east-1"
	texto := sprintf("%s: região %s. Os dados da escola ficam em sa-east-1", [r.address, regiao])
}
```

Leia assim: *há uma recusa com este texto **se** todas as linhas de dentro forem verdade*. Duas regras de mesmo nome se somam.

O que se avalia é o **plano**, em JSON, e não os arquivos. O plano já resolveu variáveis e módulos:

```json plano.json
{
  "resource_changes": [
    {"address": "aws_s3_bucket.fotos", "change": {"actions": ["create"], "after": {"region": "sa-east-1", "tags": {"dono": "secretaria"}}}},
    {"address": "aws_s3_bucket.copias", "change": {"actions": ["create"], "after": {"region": "us-east-1", "tags": {"dono": "ti"}}}},
    {"address": "aws_instance.teste", "change": {"actions": ["create"], "after": {"region": "sa-east-1", "tags": {}}}}
  ]
}
```

```bash
opa eval --data casa.rego --input plano.json --format raw 'concat("\n", data.escola.recusas)'
```

```text saída
aws_instance.teste: falta a etiqueta 'dono'. Acrescente tags = { dono = "equipe" }
aws_s3_bucket.copias: região us-east-1. Os dados da escola ficam em sa-east-1
```

Cada recusa traz o conserto. Quem lê não precisa procurar a segurança para perguntar.

## Teste a regra

Uma regra que nunca recusa pode estar errada, e ninguém nota. Rego tem teste embutido:

```text casa_test.rego
package escola_test

import rego.v1

recurso(depois) := {"resource_changes": [{"address": "x", "change": {"actions": ["create"], "after": depois}}]}

test_recusa_sem_dono if {
	count(data.escola.recusas) == 1 with input as recurso({"region": "sa-east-1", "tags": {}})
}

test_aceita_completo if {
	count(data.escola.recusas) == 0 with input as recurso({"region": "sa-east-1", "tags": {"dono": "ti"}})
}

test_recusa_sem_bloco_de_etiquetas if {
	count(data.escola.recusas) == 1 with input as recurso({"region": "sa-east-1"})
}
```

```bash
opa test casa.rego casa_test.rego -v | grep -E 'PASS|FAIL'
```

```text saída
data.escola_test.test_aceita_completo: PASS
data.escola_test.test_recusa_sem_bloco_de_etiquetas: PASS
data.escola_test.test_recusa_sem_dono: PASS
PASS: 3/3
```

O terceiro teste pega o caso mais traiçoeiro: o campo que **não existe**. Em Rego, algo indefinido faz a regra simplesmente não valer. Por isso a primeira usa `not`. Repare que a segunda regra **não** cobre um recurso sem região declarada. É uma lacuna a decidir, e agora ela está à vista.

## Onde colocar

| Momento | Ferramenta |
| --- | --- |
| no computador de quem escreve | Checkov, no editor |
| no pedido de mudança | os dois, sobre o plano |
| na entrada do cluster | [Kyverno ou Gatekeeper](/conceitos/politica-como-codigo-com-opa-e-kyverno) |
| depois de pronto | conferir de novo, porque alguém pode mudar à mão |

- [ ] Comece com avisos. Bloqueie depois de um mês.
- [ ] Poucas regras da casa: cinco que todos entendem.
- [ ] Exceção no próprio arquivo, com motivo e data.
- [ ] Regras no Git, com revisão de quem **usa** a infraestrutura.

O plano do Terraform pode conter senhas em claro. Trate o arquivo como segredo e apague ao final da etapa.

## OPA serve para mais

Como ele avalia qualquer JSON, times usam o OPA para decidir **permissões** dentro de sistemas: “esta pessoa pode ver este boletim?”. A regra sai do código e passa a ter teste e histórico. Vale quando há muitas regras e muitos sistemas. Para um só, é peso demais.

> [!nao] OPA de verdade, Checkov não
>
> A avaliação e os testes rodaram com o OPA. O plano é um recorte escrito à mão. O Checkov não foi instalado, e a descrição segue a documentação.

> [!atencao] Uma regra que todos já aceitam
>
> Comece por algo sem discussão, como a etiqueta de dono. A equipe se acostuma com o mecanismo antes da primeira regra que incomoda.

## Fontes

- [Checkov: documentação](https://www.checkov.io/1.Welcome/What%20is%20Checkov.html)
- [OPA: linguagem Rego](https://www.openpolicyagent.org/docs/policy-language)
