> [!definicao]
>
> Instalar o Go é pôr na máquina **um pacote só**, que traz o compilador, a biblioteca padrão e o comando `go`, que cuida de todo o resto.

> [!analogia] A caixa de ferramentas que chega montada
>
> Em algumas linguagens, você compra o martelo numa loja, a trena em outra e descobre depois que faltou o prego. Aqui chega **uma caixa fechada**, com tudo dentro. Falta só dizer à casa **em qual prateleira** ela ficou. Essa anotação é o `PATH`.

```animacao
caixa-que-chega-montada-go
```

## Baixar

| Sistema | Caminho mais curto |
| --- | --- |
| Windows | Instalador `.msi` em go.dev/dl |
| macOS | Instalador `.pkg` em go.dev/dl, ou `brew install go` |
| Linux | Arquivo `.tar.gz` em go.dev/dl, extraído em `/usr/local` |

No Linux, são dois passos. Troque a versão pela que estiver no site:

```bash
sudo rm -rf /usr/local/go
sudo tar -C /usr/local -xzf go1.27.5.linux-amd64.tar.gz
echo 'export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin' >> ~/.bashrc
```

O `PATH` é a lista de pastas onde o terminal procura programas. A segunda pasta, `$HOME/go/bin`, é onde caem as ferramentas que você instalar depois.

## Conferir

Abra um terminal **novo** e digite:

```bash
go version
```

```text
go version go1.27.5 linux/amd64
```

Apareceu a versão? Pronto. Apareceu `command not found`? O Go pode estar instalado, mas o terminal não sabe onde. Confira a linha do `PATH` e abra outro terminal.

O comando `go env` mostra a configuração. Duas pastas aparecem muito em mensagens de erro:

```bash
go env GOROOT GOPATH
```

```text
/usr/local/go
/home/ana/go
```

- **`GOROOT`**: onde mora o próprio Go. Não mexa.
- **`GOPATH`**: onde ele guarda o que baixa para você.

O seu projeto **não** precisa ficar em nenhuma das duas. Tutoriais antigos pediam isso. Hoje, qualquer pasta serve.

## O editor

O **gopls** (diga “go please”) é um programa oficial que ajuda o editor. Ele completa nomes, mostra a documentação ao passar o mouse e sublinha erros enquanto você digita.

- **VS Code**: instale a extensão chamada *Go*, da equipe do Go. Na primeira vez, ela oferece baixar o gopls. Aceite.
- **GoLand**: já vem pronto. É pago, com período de teste.
- **Vim, Neovim, Zed e outros**: conversam com o gopls por um protocolo comum, o LSP.

> [!sim] Ligue o formatar ao salvar
>
> Na extensão do VS Code, isso já vem ligado para Go. Cada vez que você salva, o código se alinha sozinho, e os `import` que faltam aparecem.

## Testar sem instalar

O site **go.dev/play** roda programas no navegador. Serve para testar uma ideia ou mandar um exemplo a alguém pelo link.

> [!atencao] O Go sabe baixar outra versão dele mesmo
>
> Se um projeto pede uma versão mais nova que a sua, o comando `go` baixa a versão certa e a usa só naquele projeto. Por isso, `go version` pode responder números diferentes em pastas diferentes. Não é defeito.
