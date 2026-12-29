> [!definicao]
>
> **Validar um arquivo** é conferir, antes de guardar ou abrir, se ele é o que diz ser e se não faz mal a quem o processar. O artigo de [upload](/conceitos/upload-e-download-no-spring) mostrou como receber. Este mostra como **desconfiar**.

> [!analogia] A quarentena do peixe novo
>
> Quem tem aquário sabe: o peixe novo **não vai direto** para a água dos outros. Fica uns dias em um pote separado. Parece saudável, a loja garantiu, e mesmo assim. Se tiver algo, só o pote se perde. E a água em que ele veio nunca é despejada no aquário: você pega o **peixe**, com a redinha, e joga a água fora.

```animacao
quarentena-do-peixe-java
```

## Imagem: fique com o peixe, jogue a água

Uma foto de celular leva junto o lugar onde foi tirada. E um arquivo pode ser uma imagem perfeita com outra coisa escondida no fim. Uma medida resolve os dois: **abrir e gravar de novo**.

```java Fotos.java
import java.awt.image.BufferedImage;
import java.io.*;
import javax.imageio.*;
import javax.imageio.stream.ImageInputStream;

static final int LADO_MAXIMO = 4000;

byte[] refazer(byte[] veio) throws IOException {
    try (ImageInputStream e = ImageIO.createImageInputStream(new ByteArrayInputStream(veio))) {
        var leitores = ImageIO.getImageReaders(e);
        if (!leitores.hasNext()) throw new IOException("não é uma imagem");
        ImageReader leitor = leitores.next();
        try {
            leitor.setInput(e, true, true);
            if (leitor.getWidth(0) > LADO_MAXIMO || leitor.getHeight(0) > LADO_MAXIMO)
                throw new IOException("imagem grande demais");       // antes de abrir
            var limpa = new ByteArrayOutputStream();
            ImageIO.write(leitor.read(0), "png", limpa);
            return limpa.toByteArray();
        } finally { leitor.dispose(); }
    }
}

void main() throws IOException {
    var b = new ByteArrayOutputStream();
    ImageIO.write(new BufferedImage(200, 100, BufferedImage.TYPE_INT_RGB), "png", b);
    b.write("um texto escondido no fim do arquivo".getBytes());

    byte[] limpa = refazer(b.toByteArray());
    IO.println("texto escondido antes? " + new String(b.toByteArray()).contains("escondido"));
    IO.println("e depois? " + new String(limpa).contains("escondido"));
    try { refazer("sou um texto".getBytes()); } catch (IOException e) { IO.println("recusado: " + e.getMessage()); }
}
```

O resultado:

```text saída
texto escondido antes? true
e depois? false
recusado: não é uma imagem
```

Repare que o tamanho é conferido **antes** do `read`. Uma imagem de poucos kilobytes pode dizer que tem 50.000 por 50.000 pontos, e abri-la pediria 10 GB de memória.

## Zip: duas armadilhas

**A primeira** é o tamanho. Um arquivo compactado pequeno pode virar algo enorme ao abrir. O tamanho que ele **declara** não vale: conte o que realmente sai.

**A segunda** é o nome. Dentro do zip, cada arquivo tem um caminho, e quem o criou escreveu o que quis. Um nome com `../` tenta sair da pasta.

```java Abrir.java
import java.io.*;
import java.nio.file.*;
import java.util.zip.*;

static final long MAXIMO = 1_000_000;
static final int ARQUIVOS = 100;

void abrir(InputStream veio, Path pasta) throws IOException {
    pasta = pasta.toAbsolutePath().normalize();
    long total = 0;
    int quantos = 0;
    try (var zip = new ZipInputStream(veio)) {
        for (ZipEntry item; (item = zip.getNextEntry()) != null; ) {
            if (++quantos > ARQUIVOS) throw new IOException("arquivos demais");
            Path destino = pasta.resolve(item.getName()).normalize();
            if (!destino.startsWith(pasta)) throw new IOException("tentou sair da pasta: " + item.getName());
            if (item.isDirectory()) { Files.createDirectories(destino); continue; }
            Files.createDirectories(destino.getParent());
            try (var saida = Files.newOutputStream(destino)) {
                byte[] pedaco = new byte[8192];
                for (int n; (n = zip.read(pedaco)) > 0; ) {
                    if ((total += n) > MAXIMO) throw new IOException("passou de " + MAXIMO + " bytes abertos");
                    saida.write(pedaco, 0, n);
                }
            }
        }
    }
    IO.println("aberto: " + quantos + " arquivo(s), " + total + " bytes");
}

byte[] compactar(String nome, byte[] conteudo) throws IOException {
    var b = new ByteArrayOutputStream();
    try (var z = new ZipOutputStream(b)) { z.putNextEntry(new ZipEntry(nome)); z.write(conteudo); z.closeEntry(); }
    return b.toByteArray();
}

void provar(String nome, byte[] conteudo) throws IOException {
    byte[] zip = compactar(nome, conteudo);
    IO.print("zip de " + zip.length + " bytes -> ");
    Path pasta = Files.createTempDirectory("quarentena");
    try { abrir(new ByteArrayInputStream(zip), pasta); }
    catch (IOException e) { IO.println("recusado, " + e.getMessage()); }
}

void main() throws IOException {
    provar("cardapio.txt", "café, bolo".getBytes());
    provar("zeros.bin", new byte[5_000_000]);
    provar("../fora.txt", "oi".getBytes());
}
```

O resultado:

```text saída
zip de 151 bytes -> aberto: 1 arquivo(s), 11 bytes
zip de 5006 bytes -> recusado, passou de 1000000 bytes abertos
zip de 140 bytes -> recusado, tentou sair da pasta: ../fora.txt
```

O segundo tinha menos de 6 mil bytes por fora, e 5 milhões por dentro. A leitura parou em 1 milhão.

O `normalize` com `startsWith` é a conferência do caminho. Serve sempre que um nome de fora virar um `Path`.

## A ordem das conferências

**Do mais barato ao mais caro**

```fluxo
tamanho -> começo do arquivo -> dimensões ou caminhos -> refazer ou abrir -> antivírus -> liberar
```

Até o fim, o arquivo fica em uma área que ninguém de fora acessa.

## Na hora de entregar

- Mande de **outro domínio**, como `arquivos.cantina.exemplo`: um HTML malicioso ali não alcança os cookies do site
- `Content-Disposition: attachment`, para baixar em vez de abrir
- `X-Content-Type-Options: nosniff`, para o navegador não adivinhar o tipo

- [ ] Há limite para o que chega **e** para o que sai ao abrir
- [ ] Imagens são refeitas, e as posições de GPS somem
- [ ] Todo caminho passa por `normalize` e `startsWith`
- [ ] O processamento roda com pouca memória e com prazo
- [ ] SVG é tratado como página, e não como foto

> [!nao] SVG não é foto
>
> É um texto que pode conter scripts. Ou não aceite, ou converta para PNG no servidor.

> [!atencao] Confiar no Content-Type
>
> Esse cabeçalho é escrito por quem envia. Vale tanto quanto a extensão do nome: nada.
