> [!definicao]
>
> Guardar uma senha direito é guardar só o resultado de um **hash lento**: uma conta fácil de fazer em um sentido e impossível de desfazer. No Spring, quem cuida disso é o **PasswordEncoder**.

> [!analogia] O moedor de carne
>
> Entra o bife, sai carne moída. Rodar a manivela ao contrário **não** traz o bife de volta. Para saber se dois bifes eram iguais, você mói o segundo do mesmo jeito e compara. E antes de moer, cada um recebe um **tempero diferente**: assim, dois bifes iguais dão resultados diferentes, e quem olha a geladeira não descobre que a Bia e o Rui compraram o mesmo.

```animacao
moedor-de-carne-java
```

## Moer

```java src/main/java/cantina/Senhas.java
package cantina;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;

class Senhas {
    public static void main(String[] args) {
        PasswordEncoder moedor = PasswordEncoderFactories.createDelegatingPasswordEncoder();

        String daBia = moedor.encode("cafe-com-bolo");
        String doRui = moedor.encode("cafe-com-bolo");
        System.out.println(daBia);
        System.out.println(doRui);
        System.out.println("iguais no banco? " + daBia.equals(doRui));
        System.out.println("a Bia acertou? " + moedor.matches("cafe-com-bolo", daBia));
        System.out.println("a Bia errou?   " + moedor.matches("cafe-com-bola", daBia));

        String antiga = "{bcrypt}" + new BCryptPasswordEncoder(4).encode("cafe-com-bolo");
        System.out.println("a antiga ainda entra? " + moedor.matches("cafe-com-bolo", antiga)
            + ", precisa moer de novo? " + moedor.upgradeEncoding(antiga));

        for (int custo : new int[] {8, 10, 12}) {
            var b = new BCryptPasswordEncoder(custo);
            b.encode("aquecer");
            long i = System.nanoTime();
            for (int n = 0; n < 4; n++) b.encode("cafe-com-bolo");
            System.out.printf("custo %d: cerca de %d ms%n", custo, Math.round((System.nanoTime() - i) / 4e6 / 5) * 5);
        }
    }
}
```

Rodando com `java src/main/java/cantina/Senhas.java`:

```text saída
{bcrypt}$2a$10$55rxB3pKRCR8eHMW9.N9rORJ/Zaxx8WRONySofz/mpFglkwAD6U7u
{bcrypt}$2a$10$DiXiuHTE27CHrkkCpGgmFuqMi1S27v.HPidLcEFg9xQiGZHItMa9a
iguais no banco? false
a Bia acertou? true
a Bia errou?   false
a antiga ainda entra? true, precisa moer de novo? true
custo 8: cerca de 15 ms
custo 10: cerca de 50 ms
custo 12: cerca de 195 ms
```

A mesma senha deu dois resultados. O tempero, chamado de **sal**, vai dentro do próprio texto, e por isso o `matches` consegue conferir.

## Lento de propósito

Cada número a mais no custo **dobra** o tempo. Para a Bia, um quarto de segundo por login não é nada. Para quem roubou o banco e quer testar um bilhão de palpites, é a diferença entre uma tarde e muitos anos.

Um SHA-256 comum é rápido demais: uma placa de vídeo faz bilhões por segundo. Serve para conferir arquivos, e não para senhas.

## O rótulo

O `{bcrypt}` no começo diz **como** aquela senha foi moída. Isso resolve um problema antigo: trocar de algoritmo sem pedir uma senha nova a todos.

1. As antigas continuam entrando, porque o rótulo diz como conferi-las
2. Quando a pessoa **entra**, você tem a senha na mão por um instante
3. Se `upgradeEncoding` disser que sim, moa de novo e grave

O Spring faz isso sozinho se o seu `UserDetailsService` também implementar `UserDetailsPasswordService`.

## Qual usar

| Algoritmo | Situação |
| --- | --- |
| Argon2id | A primeira escolha da OWASP. No Spring, pede a biblioteca Bouncy Castle |
| bcrypt | Bom, e é o padrão do Spring. Só considera os primeiros 72 bytes |
| PBKDF2 | Quando uma norma exige |
| SHA-256, MD5 | **Nunca** para senhas |

## A senha que já vazou

De nada adianta moer bem “123456”. O Spring confere se a senha aparece em vazamentos conhecidos:

```java
@Bean
CompromisedPasswordChecker vazadas() { return new HaveIBeenPwnedRestApiPasswordChecker(); }
```

Só os cinco primeiros caracteres do hash saem do seu servidor. O serviço devolve todos os que começam assim, e a comparação final é feita aí dentro.

## Regras que ajudam

- [ ] Tamanho mínimo de 12, e máximo folgado
- [ ] Sem exigir símbolo, maiúscula e número: isso só gera `Senha@123`
- [ ] Sem troca obrigatória a cada 90 dias
- [ ] Colar de um gerenciador de senhas funciona
- [ ] A senha nunca aparece em log, nem em mensagem de erro

> [!nao] O tempo do usuário que não existe
>
> Se a conta não existe e o sistema responde na hora, o **tempo** conta o segredo. O Spring faz uma conta de mentira nesse caso, para demorar igual.

> [!atencao] Cifrar em vez de moer
>
> Se dá para voltar, quem roubar o banco e a chave tem todas as senhas. E ninguém do seu time deveria poder ler a senha de alguém. “Esqueci a senha” cria uma nova, e nunca mostra a antiga.
