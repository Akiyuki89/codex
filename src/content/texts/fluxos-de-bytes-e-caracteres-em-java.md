> [!definicao]
>
> Um **fluxo** é uma torneira por onde os dados passam. **`InputStream`** e **`OutputStream`** levam **bytes**, os números de 0 a 255 de que tudo é feito. **`Reader`** e **`Writer`** levam **caracteres**, já traduzidos.

> [!analogia] O cano e o filtro
>
> Pelo **cano** passa o que vier: água, suco, tinta. Ele não olha. Na ponta, você pode encaixar um **filtro** que transforma aquilo em algo que se bebe. Para levar tinta de um balde a outro, basta o cano: filtrar só **estragaria** a tinta. Para matar a sede, o cano sozinho não serve.

```animacao
cano-e-filtro-java
```

## O mesmo arquivo, dois olhares

```java Olhares.java
void main() throws IOException {
    var arquivo = Path.of("oi.txt");
    Files.writeString(arquivo, "Pão");

    try (InputStream cano = Files.newInputStream(arquivo)) {
        int b;
        while ((b = cano.read()) != -1) IO.print(b + " ");
        IO.println("<- bytes");
    }

    try (Reader filtro = Files.newBufferedReader(arquivo)) {
        int c;
        while ((c = filtro.read()) != -1) IO.print((char) c + " ");
        IO.println("<- letras");
    }
}
```

Rodando com `java Olhares.java`:

```text saída
80 195 163 111 <- bytes
P ã o <- letras
```

Três letras, **quatro** bytes: o `ã` ocupa dois. O próximo artigo é só sobre isso.

`read()` devolve **-1** quando acaba.

## Copiar qualquer coisa

```java Copiar.java
void main() throws IOException {
    var foto = Path.of("foto.jpg");
    Files.write(foto, new byte[] {(byte) 0xFF, (byte) 0xD8, 1, 2, 3});

    try (var de = Files.newInputStream(foto);
         var para = Files.newOutputStream(Path.of("copia.jpg"))) {
        long bytes = de.transferTo(para);
        IO.println("copiou " + bytes + " bytes");
    }
    IO.println("iguais? " + (Files.mismatch(foto, Path.of("copia.jpg")) == -1));
}
```

Rodando com `java Copiar.java`:

```text saída
copiou 5 bytes
iguais? true
```

`transferTo` leva tudo do cano de entrada ao de saída, aos poucos, sem encher a memória. Serve para arquivo, download, upload: tudo o que é cano.

## Encaixar peças

Cada peça acrescenta algo à anterior:

```java Zip.java
import java.util.zip.*;

void main() throws IOException {
    var texto = "coxinha ".repeat(1000);
    try (var saida = new GZIPOutputStream(Files.newOutputStream(Path.of("t.gz")))) {
        saida.write(texto.getBytes());
    }
    IO.println(texto.length() + " letras viraram " + Files.size(Path.of("t.gz")) + " bytes");
}
```

Rodando com `java Zip.java`:

```text saída
8000 letras viraram 57 bytes
```

O arquivo está por dentro; a compressão, por fora. Quem escreve nem percebe.

| Tenho | Uso |
| --- | --- |
| Texto pequeno | `readString` |
| Texto grande | `newBufferedReader` |
| Foto, PDF, áudio, zip | `InputStream` / `OutputStream` |
| De um lugar a outro, sem olhar | `transferTo` |

- [ ] Texto? `Reader`. O resto? `InputStream`
- [ ] Os dois lados estão no `try`
- [ ] Copio com `transferTo` ou `Files.copy`

> [!nao] Abrir foto como texto
>
> Ler um JPG com `readString` cai com `MalformedInputException`. E, se você forçar outra tabela de letras, ele “funciona” e grava uma foto **destruída**.

> [!atencao] Byte negativo
>
> Em Java, `byte` vai de -128 a 127. O 255 aparece como **-1**. Por isso `read()` devolve `int`: assim o -1 do “acabou” não se confunde com um dado.
