> [!definicao]
>
> O **Terratest** é uma biblioteca de Go. O teste chama o `terraform apply`, **usa** o que foi criado, por exemplo abrindo o site, e no fim chama o `destroy`.

> [!analogia] O test drive
>
> Você pode ler a ficha do carro: potência, freios, consumo. Ou pode **dar uma volta no quarteirão**. A volta demora mais, gasta gasolina e descobre o que a ficha não conta.

```animacao
volta-no-quarteirao-terraform
```

## Um teste

```go test/site_test.go
package test

import (
	"crypto/tls"
	"testing"
	"time"

	"github.com/gruntwork-io/terratest/modules/core/v2/random"
	"github.com/gruntwork-io/terratest/modules/httphelper/v2"
	"github.com/gruntwork-io/terratest/modules/terraform/v2"
)

func TestSiteResponde(t *testing.T) {
	t.Parallel()
	ctx := t.Context()

	opcoes := terraform.WithDefaultRetryableErrors(t, &terraform.Options{
		TerraformDir: "../exemplos/simples",
		Vars: map[string]any{
			"nome": "teste-" + random.UniqueID(),
		},
	})

	defer terraform.DestroyContext(t, ctx, opcoes)
	terraform.InitAndApplyContext(t, ctx, opcoes)

	url := terraform.OutputContext(t, ctx, opcoes, "url")
	httphelper.HTTPGetWithRetryContext(t, ctx, url, &tls.Config{}, 200, "olá", 30, 5*time.Second)
}
```

```bash
cd test
go mod init exemplo.com/test
go mod tidy
go test -v -timeout 30m
```

## Linha por linha

| Trecho | Por quê |
| --- | --- |
| `t.Parallel()` | Vários testes ao mesmo tempo |
| `random.UniqueID()` | Dois testes não disputam o mesmo nome |
| `defer terraform.DestroyContext` | Apaga **mesmo que** o teste falhe |
| `HTTPGetWithRetryContext` | O site demora a subir: tenta 30 vezes |
| `-timeout 30m` | O padrão do Go é 10 minutos, e um banco demora mais |

O `defer` vem **antes** do `apply`. Se o `apply` falhar no meio, o que já nasceu é apagado também.

## Terratest ou terraform test?

| | `terraform test` | Terratest |
| --- | --- | --- |
| Linguagem | HCL | Go |
| Instalar | Nada | Go |
| Mocks | Sim | Não |
| Abrir o site, conectar no banco | Limitado | Sim |
| Testa Kubernetes, Packer, Docker | Não | Sim |

```ramos
Qual eu uso?
Conferir valores e regras do módulo -> terraform test
Conferir se o sistema funciona de fora -> Terratest
O time não conhece Go -> terraform test, e um curl no CI
```

## Cuidado com a conta

- Use uma conta **só de testes**, com um limite de gasto.
- Um robô caiu no meio? Os recursos ficam. Um programa como o `cloud-nuke` apaga, toda noite, o que tem mais de um dia. **Só** na conta de testes.

> [!nao] Rodar todos os testes a cada commit
>
> São 40 minutos e alguns dólares. Rode os rápidos sempre, e os completos na `main` ou à noite.

> [!atencao] Tutorial antigo?
>
> A versão 2 saiu em setembro de 2026 e trocou os endereços: cada parte agora termina em `/v2`, e `terraform.Apply` virou `terraform.ApplyContext`. Quase tudo que você achar na internet usa os nomes antigos. Escrevi este exemplo pelo código oficial, sem executar.
