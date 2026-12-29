> [!definicao]
>
> **Dublê** (*test double*) é qualquer objeto que ocupa o lugar do verdadeiro durante um teste. Há tipos diferentes, e cada um serve para uma coisa.

> [!analogia] O treino de primeiros socorros
>
> No curso, ninguém usa uma vítima de verdade. O **boneco** deitado só ocupa espaço. O **cartão** “a vítima diz que dói o braço” dá uma resposta pronta. O boneco com **luzinha** acende se você apertou certo. E há o simulador que **respira e reage**, quase uma pessoa. Todos são substitutos. Escolhe-se pelo que a aula quer treinar.

```animacao
primeiros-socorros-java
```

## Os cinco nomes

| Nome | O que faz | No curso |
| --- | --- | --- |
| *Dummy* | Só preenche o espaço, ninguém usa | O boneco deitado |
| *Stub* | Responde o que foi combinado | O cartão com a fala |
| *Mock* | Anota as chamadas, e o teste confere | O boneco com luzinha |
| *Spy* | É o objeto real, com alguém anotando | O professor observando |
| *Fake* | Funciona de verdade, em versão simples | O simulador que reage |

No dia a dia as pessoas dizem “mock” para tudo. Vale saber a diferença porque ela muda **o que** você confere.

## Dois jeitos de testar o mesmo

O cadastro não aceita dois clientes com o mesmo e-mail:

```java src/main/java/cantina/Cadastro.java
package cantina;

import java.util.Optional;

record Cliente(String email, String nome) { }

interface Clientes {
    Optional<Cliente> buscar(String email);
    void salvar(Cliente cliente);
}

class Cadastro {
    private final Clientes clientes;

    Cadastro(Clientes clientes) { this.clientes = clientes; }

    boolean cadastrar(Cliente novo) {
        if (clientes.buscar(novo.email()).isPresent()) return false;
        clientes.salvar(novo);
        return true;
    }
}
```

Em produção, `Clientes` fala com um banco. No teste, um **fake** com um mapa na memória basta:

```java src/test/java/cantina/ClientesNaMemoria.java
package cantina;

import java.util.*;

class ClientesNaMemoria implements Clientes {
    private final Map<String, Cliente> porEmail = new HashMap<>();

    public Optional<Cliente> buscar(String email) {
        return Optional.ofNullable(porEmail.get(email));
    }

    public void salvar(Cliente cliente) {
        porEmail.put(cliente.email(), cliente);
    }
}
```

```java src/test/java/cantina/CadastroTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

import java.util.Optional;
import org.junit.jupiter.api.Test;

class CadastroTest {

    @Test
    void comFake() {
        var cadastro = new Cadastro(new ClientesNaMemoria());

        assertThat(cadastro.cadastrar(new Cliente("bia@exemplo.com", "Bia"))).isTrue();
        assertThat(cadastro.cadastrar(new Cliente("bia@exemplo.com", "Outra"))).isFalse();
    }

    @Test
    void comMockito() {
        Clientes clientes = mock();
        var bia = new Cliente("bia@exemplo.com", "Bia");
        when(clientes.buscar("bia@exemplo.com")).thenReturn(Optional.of(bia));

        assertThat(new Cadastro(clientes).cadastrar(bia)).isFalse();
        verify(clientes, never()).salvar(any());
    }
}
```

Rodando com `java src/test/java/cantina/CadastroTest.java`:

```text saída
Running cantina.CadastroTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.CadastroTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

O primeiro conta uma **história**: cadastrei a Bia, tentei de novo, não deixou. O segundo descreve **chamadas**: se `buscar` devolver alguém, `salvar` não é chamado.

Agora imagine que alguém troque `buscar(email).isPresent()` por um método novo, `existe(email)`. O comportamento é o mesmo. O teste com fake continua valendo, depois que o fake ganhar o método. O com Mockito quebra em **todos** os lugares que ensinaram `buscar`.

## Qual escolher

```ramos
Que dublê usar
Dá para usar o objeto de verdade? | sim: use
É algo que guarda e devolve dados? | sim: fake
Preciso só de uma resposta pronta? | sim: stub
O que importa é ter chamado? | sim: mock
```

“Ter chamado” importa quando a chamada **sai** do sistema: mandar um e-mail, cobrar um cartão, publicar uma mensagem.

## Quem garante que o fake é fiel

O fake pode mentir. O seu mapa em memória talvez aceite um texto de mil letras que o banco recusaria. O remédio é ter **um** conjunto de testes para a interface `Clientes`, e rodá-lo nas duas implementações: a da memória e a do banco. Se as duas passam, o fake merece confiança.

- [ ] Sei dizer se o meu dublê é stub, mock ou fake
- [ ] O fake fica em `src/test/java`
- [ ] O fake e o verdadeiro passam nos mesmos testes

> [!nao] Spy com moderação
>
> `spy(objeto)` usa o objeto real e deixa trocar um método. Se você precisa trocar um método **da própria classe testada**, ela está fazendo coisas demais. Separe em duas.

> [!atencao] Fake que cresce sem parar
>
> Se o seu banco de mentira ganhou transações, ordenação e filtros, ele virou um banco mal feito. Nesse ponto, teste com um banco de verdade.
