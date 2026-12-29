> [!definicao]
>
> **`Path`** representa o **caminho** de um arquivo ou pasta. **`Files`** tem as **ações**: criar, copiar, mover, apagar, listar, ler e escrever.

> [!analogia] O endereço e o carteiro
>
> “Rua das Flores, 10” escrito no papel é só um **endereço**. Pode não haver casa nenhuma lá, e o papel não reclama. Quem descobre é o **carteiro**, quando vai. Dá para anotar, comparar e corrigir endereços o dia todo sem sair da cadeira. `Path` é o papel. `Files` é o carteiro.

```animacao
endereco-e-carteiro-java
```

## O papel

```java Endereco.java
void main() {
    Path nota = Path.of("vendas", "2026", "dezembro.txt");
    IO.println(nota);
    IO.println(nota.getFileName() + " em " + nota.getParent());
    IO.println(nota.getParent().resolve("janeiro.txt"));
    IO.println("Existe? " + Files.exists(nota));
}
```

Rodando com `java Endereco.java`:

```text saída
vendas/2026/dezembro.txt
dezembro.txt em vendas/2026
vendas/2026/janeiro.txt
Existe? true
```

Passar as partes separadas é melhor que escrever `"vendas/2026/..."`: o Java usa a barra certa de cada sistema. `resolve` lê-se “dentro dessa pasta, o arquivo tal”.

## O carteiro

```java Carteiro.java
void main() throws IOException {
    Path pasta = Files.createDirectories(Path.of("vendas", "2026"));
    Path nota = pasta.resolve("dezembro.txt");

    Files.writeString(nota, "suco;5\n");
    IO.println(Files.size(nota) + " bytes");

    Files.copy(nota, pasta.resolve("copia.txt"), StandardCopyOption.REPLACE_EXISTING);

    try (var itens = Files.list(pasta)) {
        itens.sorted().forEach(IO::println);
    }

    IO.println("Apagou? " + Files.deleteIfExists(pasta.resolve("copia.txt")));
}
```

Rodando com `java Carteiro.java`:

```text saída
7 bytes
vendas/2026/copia.txt
vendas/2026/dezembro.txt
Apagou? true
```

| Quero | Uso |
| --- | --- |
| Criar pastas, inclusive as do meio | `createDirectories` |
| Copiar, mover | `copy`, `move` |
| Apagar | `delete`, `deleteIfExists` |
| O que há em uma pasta | `list` |
| Em todas as subpastas | `walk` |

`list` e `walk` ficam nos parênteses do `try`: eles seguram a pasta aberta. E quase tudo pede `throws IOException`, porque o disco pode dizer não.

## Onde estou?

```java Onde.java
void main() {
    IO.println(Path.of("cardapio.txt").isAbsolute());
    IO.println(Path.of("/dados/cantina").resolve("../fotos/bolo.jpg").normalize());
}
```

Rodando com `java Onde.java`:

```text saída
false
/dados/fotos/bolo.jpg
```

Caminho **relativo** parte da pasta em que o programa foi **iniciado**, e não da pasta do código. Por isso “arquivo não encontrado” quando, na sua frente, ele está ali. Mostre `caminho.toAbsolutePath()` e você verá onde ele procurou.

## Nome que vem de fora

Se o usuário escolhe o nome do arquivo, ele pode mandar `../../senhas.txt` e **subir** de pasta. Confira depois de normalizar:

```java Seguro.java
Path abrir(Path base, String nome) {
    Path alvo = base.resolve(nome).normalize();
    if (!alvo.startsWith(base)) throw new IllegalArgumentException("Fora da pasta permitida");
    return alvo;
}

void main() {
    var base = Path.of("/dados/fotos");
    IO.println(abrir(base, "bolo.jpg"));
    IO.println(abrir(base, "../segredos.txt"));
}
```

Rodando com `java Seguro.java`:

```text saída
/dados/fotos/bolo.jpg
Exception in thread "main" java.lang.IllegalArgumentException: Fora da pasta permitida
	at Seguro.abrir(Seguro.java:3)
	at Seguro.main(Seguro.java:10)
```

- [ ] Monto caminhos com `Path.of` e `resolve`
- [ ] `list` e `walk` estão no `try`
- [ ] Confiro nomes vindos de fora

> [!nao] exists antes de tudo
>
> Entre perguntar e agir, outro programa pode apagar o arquivo. Tente a ação e trate a exceção: ela é a única resposta garantida.

> [!atencao] A classe File
>
> É a antiga. O `delete()` dela devolve só `false`, sem dizer por quê. Se uma biblioteca exigir, `caminho.toFile()` converte.
