> [!definicao]
>
> O pacote **`os`** lê, grava, cria e apaga arquivos. O **`path/filepath`** monta caminhos. O **`os.Root`** limita o programa a **uma pasta**.

> [!analogia] O estagiário no arquivo morto
>
> Você pede: “traga a pasta 12”. Ele traz. Mas alguém esperto pede: “traga a pasta 12, **suba dois andares e abra o cofre**”. O `os.Root` é a porta trancada do andar: ele pega qualquer coisa **lá dentro**, e nada além disso.

```animacao
estagiario-no-andar-go
```

## O arquivo pequeno

```go
pasta, _ := os.MkdirTemp("", "loja")
defer os.RemoveAll(pasta)

caminho := filepath.Join(pasta, "notas.txt")

if err := os.WriteFile(caminho, []byte("cola: 5\nfita: 3\n"), 0o644); err != nil {
	fmt.Println(err)
	return
}
dados, err := os.ReadFile(caminho)
fmt.Printf("%s%v\n", dados, err)
```

```text
cola: 5
fita: 3
<nil>
```

- **`0o644`** é a permissão: o dono lê e escreve, os outros só leem. Para um segredo, use `0o600`.
- **`filepath.Join`** põe a barra certa. No Windows, ela é invertida.
- O `WriteFile` **apaga** o que havia antes.

## O arquivo grande

Abra, use em pedaços e feche:

```go
pasta, _ := os.MkdirTemp("", "loja")
defer os.RemoveAll(pasta)

f, err := os.OpenFile(filepath.Join(pasta, "vendas.log"),
	os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644) // acrescenta no fim
if err != nil {
	fmt.Println(err)
	return
}
defer f.Close()

fmt.Fprintln(f, "10:01 cola")
fmt.Fprintln(f, "10:02 fita")

info, _ := f.Stat()
fmt.Println(info.Name(), info.Size(), "bytes")
```

```text
vendas.log 22 bytes
```

| Função | Faz |
| --- | --- |
| `os.Open` | Abre só para ler |
| `os.Create` | Cria, ou **esvazia** o que existe |
| `os.OpenFile` | Você escolhe tudo |

## Existe ou não?

```go
_, err := os.Stat("/loja/nada.txt")
fmt.Println(errors.Is(err, os.ErrNotExist))
```

```text
true
```

> [!nao] Conferir antes de abrir
>
> “Se existe, abra” tem uma brecha: o arquivo pode sumir entre uma coisa e outra. Tente abrir e trate o [erro](/conceitos/errors-is-as-e-astype).

## Percorrer pastas

```go
raiz, _ := os.MkdirTemp("", "loja")
defer os.RemoveAll(raiz)
os.MkdirAll(filepath.Join(raiz, "fotos", "2026"), 0o755)
os.WriteFile(filepath.Join(raiz, "fotos", "2026", "bolo.jpg"), nil, 0o644)
os.WriteFile(filepath.Join(raiz, "leia.txt"), nil, 0o644)

err := filepath.WalkDir(raiz, func(p string, d fs.DirEntry, err error) error {
	if err != nil {
		return err
	}
	if !d.IsDir() {
		rel, _ := filepath.Rel(raiz, p)
		fmt.Println(rel)
	}
	return nil
})
fmt.Println(err)
```

```text
fotos/2026/bolo.jpg
leia.txt
<nil>
```

O `WalkDir` entra em todas as subpastas. Para uma pasta só, use `os.ReadDir`.

## Trancar numa pasta: os.Root

Um site recebe o **nome** de um arquivo e o abre. Alguém manda `../segredo.txt`:

```go
base, _ := os.MkdirTemp("", "site")
defer os.RemoveAll(base)
os.Mkdir(filepath.Join(base, "publico"), 0o755)
os.WriteFile(filepath.Join(base, "publico", "foto.txt"), []byte("uma foto"), 0o644)
os.WriteFile(filepath.Join(base, "segredo.txt"), []byte("senha"), 0o600)

pedido := "../segredo.txt"

// Sem proteção
dados, _ := os.ReadFile(filepath.Join(base, "publico", pedido))
fmt.Printf("sem Root: %s\n", dados)

// Com os.Root
raiz, err := os.OpenRoot(filepath.Join(base, "publico"))
if err != nil {
	fmt.Println(err)
	return
}
defer raiz.Close()

_, err = raiz.ReadFile(pedido)
fmt.Println("com Root:", err)
dados, err = raiz.ReadFile("foto.txt")
fmt.Printf("%s %v\n", dados, err)
```

```text
sem Root: senha
com Root: openat ../segredo.txt: path escapes from parent
uma foto <nil>
```

O `Root` também não segue atalhos (*links simbólicos*) que apontem para fora. Sempre que o nome vem **de fora do programa**, passe por ele.

> [!atencao] Gravar sem deixar pela metade
>
> Se faltar luz no meio de um `WriteFile`, sobra meio arquivo. Grave num nome temporário **na mesma pasta** e troque com `os.Rename`. No Linux, a troca acontece de uma vez: quem lê vê o velho ou o novo, inteiro.
