> [!definicao]
>
> Um **módulo** é um projeto Go: uma pasta com um ou mais [pacotes](/conceitos/pacotes-no-go) e um arquivo **`go.mod`** na raiz. Esse arquivo guarda o nome do projeto, a versão do Go e as peças que vêm de fora.

> [!analogia] A certidão de nascimento
>
> O papel diz o **nome completo**, a **data** e quem são os **pais**. Sem ele, ninguém consegue provar quem é a criança. O `go.mod` é a certidão do projeto: nome, versão do Go e de quem ele depende.

```animacao
certidao-do-projeto-go
```

## Criar

```bash
go mod init exemplo.com/oficina
cat go.mod
```

```text
go: creating new go.mod: module exemplo.com/oficina
module exemplo.com/oficina

go 1.27.5
```

São duas linhas:

- **`module`**: o nome. Todo import de um pacote seu começa por ele.
- **`go`**: a versão **mínima** do Go. Quem tiver uma mais velha é avisado.

O `init` escreve a versão que **você** tem instalada. Se o projeto precisa rodar para quem ainda está numa versão anterior, baixe a exigência:

```bash
go get go@1.26.0
cat go.mod
```

```text
go: downgraded go 1.27.5 => 1.26.0
module exemplo.com/oficina

go 1.26.0
```

O preço: as novidades da versão mais nova ficam proibidas neste projeto, e o compilador avisa se você usar alguma.

## Que nome escolher

| Situação | Nome |
| --- | --- |
| Vai para o GitHub | `github.com/sua-conta/oficina` |
| É só um estudo | `oficina` |
| É da empresa | O endereço do repositório interno |

O endereço no nome tem um motivo: se alguém quiser usar o seu projeto, o Go sabe **onde buscar**. Não precisa existir nada na internet para você começar.

## Módulo, pacote e arquivo

```ramos
módulo (oficina)
pacote main -> arquivo main.go
pacote estoque -> arquivos item.go e busca.go
pacote pedido -> arquivo pedido.go
```

Um módulo tem pacotes. Um pacote tem arquivos. Cada nível é um tamanho de caixa.

## O erro clássico

Rodar um comando fora do projeto:

```bash
mkdir -p ../fora && cd ../fora
echo 'package main' > main.go
go build
```

```text
go: go.mod file not found in current directory or any parent directory; see 'go help modules'
```

O Go procurou o `go.mod` na pasta atual e nas de cima, e não achou. Ou você está na pasta errada, ou falta o `go mod init`.

> [!sim] Um módulo por repositório
>
> É o arranjo mais tranquilo para quase todo projeto. Vários módulos no mesmo lugar é possível, e aí entram os [workspaces](/conceitos/workspaces-no-go).

> [!atencao] Guarde o go.mod no Git
>
> Ele e o irmão `go.sum` fazem parte do projeto. Com os dois, qualquer pessoa monta exatamente a mesma coisa. O executável, esse não vai para o Git: qualquer um consegue gerar.
