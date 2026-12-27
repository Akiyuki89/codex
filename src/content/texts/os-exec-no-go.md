> [!definicao]
>
> O pacote **`os/exec`** roda **outro programa** do computador: o `git`, o `ffmpeg`, um script. Você entrega os argumentos e a entrada, e recebe a saída e o jeito como ele terminou.

> [!analogia] O despachante
>
> Você precisa de um documento num órgão que só ele conhece. Entrega uma pasta com **cada papel no seu envelope**, combina um prazo e espera. Ele volta com o documento, ou com um bilhete dizendo o que faltou. Você não entrou no prédio.

```animacao
despachante-go
```

## Rodar e pegar a saída

```go
saida, err := exec.Command("echo", "bom", "dia").Output()
if err != nil {
	fmt.Println(err)
	return
}
fmt.Printf("%q\n", saida)
```

```text
"bom dia\n"
```

O primeiro texto é o **programa**. Os outros são os argumentos, um em cada. O resultado são bytes, com a quebra de linha do fim.

| Método | Faz |
| --- | --- |
| `Run()` | Roda e espera |
| `Output()` | Roda, espera e devolve a saída |
| `CombinedOutput()` | A saída e as reclamações, juntas |
| `Start()` e `Wait()` | Começa agora, e você espera depois |

## Não há shell

```go
saida, _ := exec.Command("echo", "*.go", "|", "sort").Output()
fmt.Printf("%s", saida)
```

```text
*.go | sort
```

Quem troca `*.go` pela lista de arquivos e liga programas com `|` é o **shell**, e ele não está aqui. Isso é uma proteção. Se um cliente digitar `fotos; rm -rf /` como nome de arquivo, o programa recebe esse texto **como um nome**, esquisito e inofensivo.

## Entregar a entrada

`Stdin` e `Stdout` são [`io.Reader` e `io.Writer`](/conceitos/io-reader-e-io-writer):

```go
cmd := exec.Command("sort")
cmd.Stdin = strings.NewReader("fita\ncola\narame\n")
cmd.Stdout = os.Stdout // sai direto na tela, sem guardar na memória

if err := cmd.Run(); err != nil {
	fmt.Println(err)
}
```

```text
arame
cola
fita
```

## Como ele terminou

Todo programa devolve um número: `0` é sucesso. Diferente disso, vem um `*exec.ExitError`:

```go
_, err := exec.Command("ls", "/pasta-que-nao-existe").Output()

if saida, ok := errors.AsType[*exec.ExitError](err); ok {
	fmt.Println("código:", saida.ExitCode())
	fmt.Println("reclamação guardada:", len(saida.Stderr) > 0)
}

_, err = exec.Command("programa-que-nao-tenho").Output()
fmt.Println(err)
fmt.Println(errors.Is(err, exec.ErrNotFound))
```

```text
código: 2
reclamação guardada: true
exec: "programa-que-nao-tenho": executable file not found in $PATH
true
```

São duas falhas diferentes: o programa **rodou e reclamou**, ou ele **nem existe** aqui. Para conferir antes, use `exec.LookPath`.

## Com prazo

```go
ctx, cancelar := context.WithTimeout(context.Background(), 50*time.Millisecond)
defer cancelar()

inicio := time.Now()
err := exec.CommandContext(ctx, "sleep", "10").Run()

fmt.Println(err)
fmt.Println("motivo:", ctx.Err())
fmt.Println("esperou menos de 5 s:", time.Since(inicio) < 5*time.Second)
```

```text
signal: killed
motivo: context deadline exceeded
esperou menos de 5 s: true
```

Passou o prazo, o programa é **morto** na hora. Para pedir com educação antes, defina o `Cancel` e uma tolerância:

```go
cmd := exec.CommandContext(context.Background(), "sleep", "0")
cmd.Cancel = func() error { return cmd.Process.Signal(syscall.SIGTERM) } // peço
cmd.WaitDelay = 5 * time.Second                                          // e, se não sair, mato
fmt.Println(cmd.Run())
```

```text
<nil>
```

Em servidores, use **sempre** `CommandContext`. Um programa externo travado segura a sua goroutine para sempre.

## Pasta e variáveis

- `cmd.Dir = "/projetos/loja"` escolhe a pasta em que ele roda.
- `cmd.Env = append(os.Environ(), "IDIOMA=pt")` acrescenta uma variável às que já existem. Só `cmd.Env = []string{…}` **substitui** todas.

> [!nao] exec.Command("sh", "-c", textoDoCliente)
>
> Aqui o shell volta, e com ele a porta aberta: `; rm -rf /` funciona. Se precisa mesmo do shell, o texto tem de ser fixo, escrito por você, com os dados do cliente passados como argumentos separados.

> [!sim] Prefira a biblioteca ao programa
>
> Para copiar arquivo, baixar uma página ou compactar, o Go já tem pacote. Um programa externo precisa estar instalado em toda máquina, na versão certa, e uma [imagem mínima](/conceitos/docker-minimo-para-go) não tem nem `ls`.

> [!atencao] Um argumento que parece opção
>
> Se o nome de um arquivo começa com traço, como `-rf`, o programa o lê como opção. Muitos aceitam `--` para dizer “daqui em diante, só nomes”: `exec.Command("ls", "--", nome)`. Ou passe o caminho com `./` na frente.
