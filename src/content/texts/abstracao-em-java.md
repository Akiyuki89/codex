> [!definicao]
>
> **Abstração** é olhar para algo cheio de detalhes e ficar só com o que **importa agora**. No código, é oferecer um nome simples, como `enviar(pedido)`, e esconder os vinte passos por trás.

> [!analogia] O mapa do metrô
>
> O mapa do metrô é mentiroso: as linhas são retas, as distâncias estão erradas e não há uma rua sequer. E é **perfeito**. Para saber onde trocar de trem, só interessam as estações e a ordem. Um mapa “completo”, com cada poste e bueiro, seria mais verdadeiro e **não serviria** para nada.

```animacao
mapa-do-metro-java
```

## O que deixar de fora

O que é um “aluno”? Depende de quem pergunta:

| Sistema | Aluno tem |
| --- | --- |
| Secretaria | Nome, nascimento, responsável |
| Cantina | Nome, saldo, alergias |
| Transporte | Nome, endereço, ponto de ônibus |

É a mesma criança e são três classes diferentes, **todas certas**. Colocar tudo em uma classe só, “para garantir”, dá um objeto de sessenta atributos em que ninguém acha nada.

## O quê, sem o como

```java Aviso.java
class Avisador {
    void avisar(String cliente, String texto) {
        String limpo = texto.strip();
        String curto = limpo.length() > 20 ? limpo.substring(0, 20) + "..." : limpo;
        IO.println("[para " + cliente + "] " + curto);
    }
}

void main() {
    Avisador avisador = new Avisador();
    avisador.avisar("Bia", "  Seu pedido está pronto na bancada 3 ");
}
```

Rodando com `java Aviso.java`:

```text saída
[para Bia] Seu pedido está pron...
```

Quem chama sabe **o quê**: avisar a Bia. Não sabe que o texto é aparado, encurtado e enfeitado. Amanhã o aviso pode virar mensagem de celular, e a linha do `main` não muda.

Você já vive disso. `IO.println` esconde fontes, telas e sistema operacional. `new Scanner(...)` esconde o teclado.

## Os quatro pilares, juntos

Você vai ouvir falar em “pilares da orientação a objetos”. São quatro palavras para ideias que se ajudam:

**Os quatro**

```fluxo
Abstração: o que importa mostrar
Encapsulamento: proteger o que ficou escondido
Herança: aproveitar o que é igual
Polimorfismo: a mesma ordem, cada um do seu jeito
```

**Abstração** e **encapsulamento** se confundem. A primeira é a **escolha**: o que mostrar. A segunda é a **parede**: `private`, para que o resto não vaze.

## As ferramentas

Em Java, dá para escrever só o “o quê”, sem nenhum “como”. São as **interfaces** e as **classes abstratas**, assunto dos próximos quatro artigos.

## Quando ela atrapalha

Abstrair também é criar uma camada a mais para atravessar. Um `GerenciadorDeProcessadorDeAviso` que só repassa a chamada não esconde nada: só alonga o caminho.

Uma regra prática é a dos **três**: na primeira vez, escreva simples. Na segunda, desconfie. Na terceira parecida, agora você **viu** o que se repete e sabe o que abstrair.

- [ ] Consigo dizer em uma frase o que a classe oferece
- [ ] Atributos que este sistema não usa ficaram de fora
- [ ] Dá para trocar o “como” sem mexer em quem usa

> [!nao] Modelar o mundo inteiro
>
> A classe `Aluno` da cantina não precisa do tipo sanguíneo “porque aluno tem”. Só entra o que o programa usa.

> [!atencao] Nome que entrega o como
>
> `salvarNoMySql(pedido)` conta o segredo para todo mundo. `salvar(pedido)` deixa a porta aberta para trocar.
