> [!definicao]
>
> A **JCA** (*Java Cryptography Architecture*) é a parte do Java que oferece criptografia: cifras, assinaturas, hashes e sorteios. Você pede pelo **nome**, e ela entrega uma implementação testada.

> [!analogia] O cadeado de quatro números
>
> O cadeado é ótimo: aço, à prova de serra. E a combinação é **0000**. Ou está anotada em um papel colado nele. Ou é a mesma do armário do lado. Ninguém vai serrar um cadeado desses, porque não precisa. Com criptografia é igual. O aço do Java é excelente. Os roubos acontecem pela combinação e pelo papelzinho.

```animacao
cadeado-de-numeros-java
```

## Cifrar, do jeito certo

```java Cofre.java
import java.nio.ByteBuffer;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;

static final SecureRandom SORTEIO = new SecureRandom();

byte[] fechar(SecretKey chave, String texto, String dono) throws GeneralSecurityException {
    byte[] unico = new byte[12];
    SORTEIO.nextBytes(unico);                                  // novo a cada vez
    var c = Cipher.getInstance("AES/GCM/NoPadding");
    c.init(Cipher.ENCRYPT_MODE, chave, new GCMParameterSpec(128, unico));
    c.updateAAD(dono.getBytes());                              // vai às claras, mas protegido
    byte[] cifrado = c.doFinal(texto.getBytes());
    return ByteBuffer.allocate(12 + cifrado.length).put(unico).put(cifrado).array();
}

String abrir(SecretKey chave, byte[] caixa, String dono) throws GeneralSecurityException {
    var c = Cipher.getInstance("AES/GCM/NoPadding");
    c.init(Cipher.DECRYPT_MODE, chave, new GCMParameterSpec(128, caixa, 0, 12));
    c.updateAAD(dono.getBytes());
    return new String(c.doFinal(caixa, 12, caixa.length - 12));
}

void tentar(String nome, SecretKey k, byte[] caixa, String dono) {
    try { IO.println(nome + ": " + abrir(k, caixa, dono)); }
    catch (GeneralSecurityException e) { IO.println(nome + ": " + e.getClass().getSimpleName()); }
}

void main() throws Exception {
    var gerador = KeyGenerator.getInstance("AES");
    gerador.init(256);
    SecretKey chave = gerador.generateKey();

    byte[] a = fechar(chave, "alérgica a amendoim", "cliente-7");
    byte[] b = fechar(chave, "alérgica a amendoim", "cliente-7");
    IO.println("mesmo texto, mesmo resultado? " + Arrays.equals(a, b));
    tentar("aberto", chave, a, "cliente-7");

    byte[] mexido = a.clone();
    mexido[20] ^= 1;                                           // um bit só
    tentar("um bit trocado", chave, mexido, "cliente-7");
    tentar("colado em outro cliente", chave, a, "cliente-8");
}
```

O resultado:

```text saída
mesmo texto, mesmo resultado? false
aberto: alérgica a amendoim
um bit trocado: AEADBadTagException
colado em outro cliente: AEADBadTagException
```

Linha por linha:

- **`AES/GCM/NoPadding`**, por inteiro. O GCM esconde **e** avisa se alguém mexeu
- **O número único** (*nonce*) nunca pode se repetir com a mesma chave. Ele não é segredo, e vai junto
- **`updateAAD`** amarra o texto ao dono. Quem copiar o campo do cliente 7 para a linha do 8 será descoberto

## Pelo nome inteiro

```java
Cipher.getInstance("AES")
```

Compila, funciona, e é uma **armadilha**: o Java completa com o modo ECB. Nele, blocos iguais de texto geram blocos iguais cifrados, e o desenho do conteúdo aparece. Escreva sempre os três pedaços do nome.

## Sorteio

`Random` é para jogos: quem vê alguns números descobre os próximos. Para chaves, códigos de recuperação e tokens, só `SecureRandom`.

```java
byte[] b = new byte[32];
new SecureRandom().nextBytes(b);
String codigo = Base64.getUrlEncoder().withoutPadding().encodeToString(b);
```

## Onde fica a chave

Cifrar o banco e deixar a chave na mesma máquina é trancar a porta e pendurar a chave na maçaneta.

| Lugar | Avaliação |
| --- | --- |
| No código | **Nunca** |
| Variável de ambiente | O mínimo |
| Cofre de segredos | Bom |
| Serviço de chaves da nuvem (KMS) ou HSM | O melhor: a chave **não sai** de lá |

Guarde, junto de cada texto cifrado, **qual** chave foi usada: `v2:...`. Um dia você vai precisar trocar, e as duas terão de conviver.

## Qual ferramenta para quê

| Preciso de | Use |
| --- | --- |
| Esconder e ler de volta | AES-GCM |
| Provar que ninguém mexeu, com a mesma chave dos dois lados | HMAC-SHA-256 |
| Provar quem escreveu | Assinatura Ed25519 |
| Guardar senhas | [Hash lento](/conceitos/senhas-no-spring), e nunca isto |
| Conversar pela rede | TLS, já pronto |

Se puder, fique um degrau acima: a biblioteca **Google Tink** só oferece combinações seguras e cuida do número único e da troca de chaves.

- [ ] Uso um padrão, e não algo inventado
- [ ] O nome da cifra está completo
- [ ] O número único vem do `SecureRandom`, a cada vez
- [ ] A chave não está no repositório
- [ ] Sei trocar de chave sem perder os dados

> [!nao] Pós-quântica
>
> O Java 24 trouxe ML-KEM e ML-DSA, algoritmos feitos para resistir a computadores quânticos. Para dados que precisam de segredo por muitos anos, comece a olhar.

> [!atencao] Comparar com equals
>
> Conferir um HMAC com `Arrays.equals` pode responder mais rápido quando os primeiros bytes diferem, e o tempo entrega pistas. Use `MessageDigest.isEqual`, que demora sempre igual.
