> [!definicao]
>
> Vamos escrever um método que diz se um **CPF está bem formado**. Os dois últimos algarismos, chamados **dígitos verificadores**, são uma conta feita com os nove primeiros. Se a conta não bate, alguém digitou errado.

> [!analogia] Os dois fofoqueiros
>
> Nove amigos entram de mãos dadas, em ordem. Atrás vêm **dois fofoqueiros** que decoraram uma conta sobre a fila. Se dois amigos trocarem de lugar, ou se um for substituído, os fofoqueiros gritam: “**não é essa a turma!**”. Eles não sabem quem são os amigos. Só sabem que a conta **não fecha**.

```animacao
dois-fofoqueiros-java
```

## A conta, no papel

Um CPF de exemplo, muito usado em testes: **529.982.247-25**. Para achar o primeiro verificador:

| Algarismo | 5 | 2 | 9 | 9 | 8 | 2 | 2 | 4 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Peso | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
| Vezes | 50 | 18 | 72 | 63 | 48 | 10 | 8 | 12 | 14 |

1. Some a última linha: **295**
2. O resto de 295 dividido por 11 é **9**
3. 11 menos 9 dá **2**. É o primeiro verificador!

Se a subtração der 10 ou 11, o verificador é **0**. O segundo repete tudo com os **dez** primeiros e pesos de 11 a 2.

## O plano em frases

**Validar**

```fluxo
Deixar só os números
São 11? Não são todos iguais?
Calcular o primeiro verificador
Calcular o segundo
Comparar com os que vieram
```

## O código

```java Cpf.java
void main() {
    testar("529.982.247-25");
    testar("52998224725");
    testar("529.982.247-26");
    testar("592.982.247-25");
    testar("111.111.111-11");
    testar("123");
}

void testar(String cpf) {
    IO.println(cpf + " -> " + (cpfValido(cpf) ? "ok" : "inválido"));
}

boolean cpfValido(String digitado) {
    String cpf = digitado.replaceAll("\\D", "");

    if (cpf.length() != 11) return false;
    if (cpf.equals(cpf.substring(0, 1).repeat(11))) return false;

    int primeiro = verificador(cpf.substring(0, 9));
    int segundo = verificador(cpf.substring(0, 9) + primeiro);
    return cpf.endsWith("" + primeiro + segundo);
}

int verificador(String numeros) {
    int soma = 0;
    int peso = numeros.length() + 1;
    for (char letra : numeros.toCharArray()) {
        soma += (letra - '0') * peso;
        peso--;
    }
    int resultado = 11 - soma % 11;
    return resultado >= 10 ? 0 : resultado;
}
```

Rodando com `java Cpf.java`:

```text saída
529.982.247-25 -> ok
52998224725 -> ok
529.982.247-26 -> inválido
592.982.247-25 -> inválido
111.111.111-11 -> inválido
123 -> inválido
```

O quarto teste trocou **dois números vizinhos**, o erro mais comum de quem digita. Foi pego.

## Trecho por trecho

| Trecho | Faz |
| --- | --- |
| `replaceAll("\\D", "")` | Apaga tudo que **não** é dígito |
| `substring(0, 1).repeat(11)` | Monta o CPF de um algarismo só, para recusar |
| `numeros.length() + 1` | 9 números começam no peso 10; 10 números, no 11 |
| `letra - '0'` | Transforma a letra `'5'` no número 5 |

Um método só, `verificador`, serve para os **dois** cálculos. Foi o ganho de dividir: a conta aparece uma vez.

E por que recusar `111.111.111-11`? Porque a conta dele **fecha**. Todos os repetidos passam na matemática, e nenhum é aceito como CPF.

## Válido não é verdadeiro

O método diz que o número está **bem escrito**. Não diz que existe, nem de quem é. Para isso, só consultando a Receita Federal, com base legal para isso. Não use CPF de pessoas reais em testes: é **dado pessoal**.

## Desafios

1. Escreva `formatar("52998224725")` que devolve com pontos e traço
2. Faça o programa perguntar até vir um CPF válido
3. Procure a regra do CNPJ. Desde 2026, os novos também podem ter **letras**, e a conta muda pouco

- [ ] Refiz a conta no papel uma vez
- [ ] Testei os válidos **e** os inválidos
- [ ] Meu método não mostra nada: só devolve

> [!nao] Guardar CPF como número
>
> O zero da frente some, e sobram dez algarismos. CPF é texto.

> [!atencao] Conferir não é proteger
>
> Validar evita erro de digitação. Quem recebe CPF precisa ainda cuidar de onde guarda, por quanto tempo e quem pode ver.
