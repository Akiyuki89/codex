> [!definicao]
>
> **WebAssembly** (*wasm*) é um formato de programa que roda **dentro de outro programa**, com cercas em volta. O Go compila para ele como compila para qualquer sistema: trocando `GOOS` e `GOARCH`.

> [!analogia] A peça que viaja de palco
>
> A companhia ensaiou a peça no seu teatro. Agora vai apresentar na **escola**. O texto é o mesmo. Muda o palco: não há cortina, e quem acende a luz é o **zelador**. Os atores pedem a ele. No navegador, o zelador é o JavaScript.

```animacao
peca-em-outro-palco-go
```

## No navegador

A função em Go fica disponível para a página:

```go main.go
//go:build js

package main

import (
	"strings"
	"syscall/js"
)

func iniciais(this js.Value, args []js.Value) any {
	var b strings.Builder
	for p := range strings.FieldsSeq(args[0].String()) {
		b.WriteString(strings.ToUpper(string([]rune(p)[:1])))
	}
	return b.String()
}

func main() {
	js.Global().Set("iniciais", js.FuncOf(iniciais))
	select {} // fica no ar, esperando ser chamada
}
```

```bash
GOOS=js GOARCH=wasm go build -o app.wasm .
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" .
ls -sh app.wasm
```

```text
2.0M app.wasm
```

O `wasm_exec.js` vem com o Go. É a ponte entre os dois mundos, e deve ser **da mesma versão** do Go que compilou.

```html index.html
<!doctype html>
<meta charset="utf-8" />
<input id="nome" value="ana maria braga" />
<output id="saida"></output>

<script src="wasm_exec.js"></script>
<script type="module">
  const go = new Go();
  const { instance } = await WebAssembly.instantiateStreaming(
    fetch("app.wasm"),
    go.importObject,
  );
  go.run(instance); // sem await: o main não termina

  nome.oninput = () => (saida.textContent = iniciais(nome.value));
  nome.oninput();
</script>
```

Abra com um servidor, e não com dois cliques no arquivo, porque o `fetch` precisa de HTTP. Para uma conferência sem navegador, o Node faz o mesmo papel:

```js prova.mjs
import { readFile } from "node:fs/promises";
import "./wasm_exec.js";

const go = new Go();
const { instance } = await WebAssembly.instantiate(
  await readFile("app.wasm"),
  go.importObject,
);
go.run(instance);
console.log(iniciais("ana maria braga"));
process.exit();
```

```bash
node prova.mjs
```

```text
AMB
```

## Quanto pesa

O arquivo carrega o [coletor de lixo](/conceitos/coletor-de-lixo-do-go) e o [scheduler](/conceitos/scheduler-do-go) junto. Comprimido com gzip, cai bastante:

```bash
gzip -9 -k app.wasm
du -k app.wasm app.wasm.gz
```

```text
2024    app.wasm
596    app.wasm.gz
```

| Vale para | Não vale para |
| --- | --- |
| Reaproveitar uma regra complexa já escrita em Go | Validar um formulário |
| Conta pesada: imagem, simulação | Mexer em botões e textos |
| Ferramenta interna, demonstração | Página pública que precisa abrir rápido |

> [!sim] Quando o tamanho manda
>
> O TinyGo é outro compilador de Go, que gera arquivos de dezenas de KB. Em troca, nem toda a biblioteca padrão funciona.

## Fora do navegador

O alvo `wasip1` gera um programa para rodar em servidores e em ferramentas que aceitam **extensões**. Quem hospeda decide o que ele pode ver:

```go wasi/main.go
package main

import (
	"fmt"
	"os"
)

func main() {
	_, err := os.ReadFile("/etc/passwd")
	fmt.Println("rodei; e o arquivo do sistema?", err != nil)
}
```

```bash
GOOS=wasip1 GOARCH=wasm go build -o plugin.wasm ./wasi
wazero run plugin.wasm
```

```text
rodei; e o arquivo do sistema? true
```

O `true` diz que ele **não conseguiu** ler. O programa só enxerga o que lhe derem. É por isso que muita gente usa wasm para rodar código de terceiros. O `wazero`, usado aqui, é um executor escrito em Go, que você pode embutir no **seu** programa.

> [!nao] Esperar que tudo funcione igual
>
> No navegador não há arquivos, nem servidor HTTP, nem vários processadores. `http.Get` funciona, porque por baixo ele usa o `fetch`, e segue as mesmas regras de CORS.

> [!atencao] Uma conversa de cada vez
>
> Cada ida e volta entre Go e JavaScript custa. Mande um pacote grande de dados uma vez, e não mil pedacinhos.
