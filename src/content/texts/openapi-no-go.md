> [!definicao]
>
> O **OpenAPI** (antes chamado de Swagger) é um formato para **descrever** uma API REST num arquivo: rotas, parâmetros, corpos e respostas. Dele saem a página de documentação, os clientes e até o esqueleto do servidor.

> [!analogia] A planta da casa
>
> O pedreiro, o eletricista e o dono olham a **mesma planta**. Se a janela muda de lugar, muda **na planta**, e todos ficam sabendo. Sem ela, cada um lembra da conversa do seu jeito, e a tomada fica atrás do armário.

```animacao
planta-da-casa-go
```

## O contrato

```yaml api/openapi.yaml
openapi: 3.0.3
info:
  title: Oficina
  version: 1.0.0
paths:
  /pecas/{id}:
    get:
      operationId: verPeca
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200":
          description: A peça pedida
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Peca" }
        "404":
          description: Não existe
components:
  schemas:
    Peca:
      type: object
      required: [id, nome]
      properties:
        id: { type: integer }
        nome: { type: string }
        preco: { type: integer, description: em centavos }
```

O `operationId` vira o **nome** da função em Go. Escolha com carinho.

## Gerar

```yaml api/config.yaml
package: api
output: api.gen.go
generate:
  models: true
  std-http-server: true
  strict-server: true
```

O `std-http-server` usa as [rotas da biblioteca padrão](/conceitos/rotas-no-go). O `strict-server` deixa os tipos de entrada e saída bem definidos.

```bash
go get -tool github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.9.0 2> /dev/null
cd api && go tool oapi-codegen -config config.yaml openapi.yaml
go get github.com/oapi-codegen/runtime 2> /dev/null   # o código gerado usa esta
grep -A 5 '^type StrictServerInterface' api.gen.go
```

```text
type StrictServerInterface interface {

    // (GET /pecas/{id})
    VerPeca(ctx context.Context, request VerPecaRequestObject) (VerPecaResponseObject, error)
}
```

O `-tool` anota a ferramenta no `go.mod`, e o time inteiro usa a mesma versão. É o caminho normal do [go tool](/conceitos/go-generate-e-go-tool).

## Cumprir o contrato

```go main.go
package main

import (
	"context"
	"fmt"
	"net/http/httptest"

	"exemplo/api"
)

type Oficina struct{ pecas map[int]string }

func (o Oficina) VerPeca(ctx context.Context, p api.VerPecaRequestObject) (api.VerPecaResponseObject, error) {
	nome, ok := o.pecas[p.Id] // já é int: a conversão foi feita e conferida
	if !ok {
		return api.VerPeca404Response{}, nil
	}
	return api.VerPeca200JSONResponse{Id: p.Id, Nome: nome}, nil
}

func main() {
	o := Oficina{pecas: map[int]string{7: "cola"}}
	h := api.Handler(api.NewStrictHandler(o, nil))

	for _, url := range []string{"/pecas/7", "/pecas/9", "/pecas/x"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", url, nil))
		fmt.Println(w.Code, w.Body)
	}
}
```

```bash
go run .
```

```text
200 {"id":7,"nome":"cola"}

404
400 Invalid format for parameter id: error binding string parameter: strconv.ParseInt: parsing "x": invalid syntax
```

Repare no que você **não** escreveu: o cadastro da rota, a leitura do `id`, o 400 para `x`, o JSON. E a função só pode devolver respostas que **existem no contrato**. Acrescente um campo obrigatório ou uma rota nova no YAML, gere outra vez, e o compilador aponta o que falta.

## Contrato ou código primeiro?

| | Contrato primeiro | Código primeiro |
| --- | --- | --- |
| Você escreve | O YAML | Tipos e handlers em Go |
| A ferramenta gera | O código | O YAML |
| Ferramentas | `oapi-codegen`, `ogen` | `huma`, `swag` (por comentários) |
| Bom quando | Outro time depende da API, ou ela é pública | A API é pequena e só sua |

No `swag`, o contrato fica em **comentários**, e nada impede que eles contem uma história velha. Se for por esse caminho, confira na [integração contínua](/conceitos/ci-para-projetos-go).

## Mostrar para as pessoas

O arquivo sozinho já serve: ferramentas como o Swagger UI e o Redoc o transformam numa página onde dá para testar cada rota. Embuta o YAML com [embed](/conceitos/embed-no-go) e sirva em `/openapi.yaml`.

> [!sim] Gere na integração contínua e compare
>
> Rode a geração e depois `git diff --exit-code`. Se alguém mexeu no YAML e esqueceu de gerar, o pedido de mudança falha ali.

> [!nao] Editar o arquivo gerado
>
> A próxima geração apaga a sua mudança. O que é seu fica em outro arquivo. O gerado tem no topo o aviso `DO NOT EDIT`.

> [!atencao] Campo opcional vira ponteiro
>
> O `preco` não está em `required`, então em Go ele é `*int`: dá para distinguir “não veio” de “veio zero”. Se isso atrapalha, a causa costuma ser o contrato, que esqueceu de marcar o campo como obrigatório.
