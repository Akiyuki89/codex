> [!definicao]
>
> Enviar um arquivo para o servidor se chama **upload**, e baixar, **download**. No Spring, o arquivo enviado chega como um **MultipartFile**, e o que será baixado sai como um **Resource**.

> [!analogia] A encomenda na portaria
>
> Chega uma caixa. O porteiro **não abre** a caixa no meio da rua nem a leva para dentro de casa. Ele pesa, confere se não passa do limite, cola uma etiqueta **com o número dele** e põe na prateleira. O que está escrito na caixa, “entregar na cozinha, em cima do fogão”, ele lê e **ignora**. Quem decide onde a caixa fica é o prédio.

```animacao
encomenda-na-portaria-java
```

## Receber

```yaml src/main/resources/application.yml
spring:
  servlet:
    multipart:
      max-file-size: 2MB
      max-request-size: 3MB
cantina:
  pasta: guardados
```

O padrão do Boot é 1 MB por arquivo e 10 MB por pedido.

```java src/main/java/cantina/FotoController.java
package cantina;

import java.io.*;
import java.nio.file.*;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/fotos")
class FotoController {
    private static final byte[] COMECO_PNG = {(byte) 0x89, 'P', 'N', 'G'};
    private final Path pasta;

    FotoController(@Value("${cantina.pasta}") Path pasta) throws IOException {
        this.pasta = Files.createDirectories(pasta.toAbsolutePath());
    }

    @PostMapping
    ResponseEntity<String> receber(@RequestParam MultipartFile arquivo) throws IOException {
        try (var entrada = new PushbackInputStream(arquivo.getInputStream(), 4)) {
            byte[] comeco = entrada.readNBytes(4);
            if (!java.util.Arrays.equals(comeco, COMECO_PNG)) {
                return ResponseEntity.status(415).body("só aceito PNG");
            }
            entrada.unread(comeco);
            String id = UUID.randomUUID().toString();          // o nome é nosso
            Files.copy(entrada, pasta.resolve(id));
            return ResponseEntity.status(201).body(id);
        }
    }

    @GetMapping("/{id}")
    ResponseEntity<Resource> entregar(@PathVariable UUID id) {
        var arquivo = new FileSystemResource(pasta.resolve(id.toString()));
        if (!arquivo.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
            .contentType(MediaType.IMAGE_PNG)
            .header("Content-Disposition", ContentDisposition.attachment().filename("foto.png").build().toString())
            .body(arquivo);
    }
}
```

Quatro decisões, uma a uma:

1. **O nome é um código nosso.** O nome original pode ser `../../config/app.yml`, uma tentativa de escapar da pasta. Se ele nunca vira caminho, isso não importa
2. **Os primeiros bytes** dizem o tipo. Um PNG começa sempre com os mesmos quatro. A extensão qualquer um troca
3. **`Files.copy`** passa o arquivo em pedaços. O `getBytes()` traria tudo para a memória
4. Na saída, o `id` é um **UUID**: qualquer outro texto é recusado antes de tocar no disco

```text saída
foto: 97effc6a-4a5d [201]
falso: só aceito PNG [415]
grande:  [413]
a que voltou é igual à que foi
```

O `falso.png` era um texto com extensão trocada, e foi barrado. O grande nem chegou ao seu método: **413**, “grande demais”.

## Entregar

O `Resource` também sai em pedaços. O cabeçalho `Content-Disposition` com `attachment` manda o navegador **baixar**, em vez de abrir. Isso importa: um arquivo HTML enviado por alguém e **aberto** no seu endereço roda como se fosse uma página sua.

## Onde guardar

| Lugar | Quando |
| --- | --- |
| Disco do servidor | Um servidor só, e com backup |
| Serviço de objetos (S3 e parecidos) | **Quase sempre** |
| Banco de dados | Poucos e pequenos |

Com dois servidores, a foto salva no disco de um não existe no outro. No serviço de objetos, dá para ir além: o seu programa gera um **endereço temporário**, e o navegador envia o arquivo direto para lá, sem passar por você.

- [ ] Há limite de tamanho no programa **e** no servidor da frente
- [ ] O nome original nunca entra em um caminho
- [ ] O tipo é conferido pelo conteúdo
- [ ] Os arquivos ficam fora da pasta do programa
- [ ] Arquivos de estranhos passam por um antivírus

> [!nao] O arquivo temporário
>
> Arquivos maiores que um limite são guardados em uma pasta temporária enquanto chegam, e apagados ao fim do pedido. Garanta espaço em disco para isso.

> [!atencao] getOriginalFilename no caminho
>
> `pasta.resolve(arquivo.getOriginalFilename())` é a falha mais comum em uploads. Se precisar mostrar o nome original, guarde-o em uma coluna do banco, como texto.
