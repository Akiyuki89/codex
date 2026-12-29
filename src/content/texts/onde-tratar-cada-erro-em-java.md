> [!definicao]
>
> A pergunta não é “onde **pode** dar erro?”, e sim “onde eu **sei o que fazer** com ele?”. É ali que fica o `catch`. Nos outros lugares, deixe a exceção subir.

> [!analogia] O joelho ralado
>
> A criança cai e rala o joelho. Quem **resolve**? O colega ao lado não tem curativo: ele chama alguém. A professora tem a caixinha e cuida ali mesmo. Se for um braço quebrado, **nem ela** resolve: vai para a enfermaria, que cuida do que os outros não conseguiram. Ninguém no corredor fica tentando ajeitar um osso.

```animacao
joelho-ralado-java
```

## Três lugares

**O caminho de um erro**

```fluxo
Bem perto: dá para resolver? Valor padrão, tentar de novo
No meio: deixe passar, ou acrescente contexto
Na borda: registre tudo e responda com educação
```

A **borda** é onde o programa encontra o mundo: o `main`, o controlador de um site, o laço que atende a fila.

```java Bordas.java
int ler(String texto) {
    return Integer.parseInt(texto);
}

int total(String a, String b) {
    return ler(a) + ler(b);
}

void atender(String a, String b) {
    try {
        IO.println("Total: " + total(a, b));
    } catch (NumberFormatException e) {
        IO.println("Digite só números, por favor");
    }
}

void main() {
    atender("7", "5");
    atender("7", "cinco");
}
```

Rodando com `java Bordas.java`:

```text saída
Total: 12
Digite só números, por favor
```

`ler` e `total` **não têm** `try`. Eles não saberiam o que dizer ao cliente. Quem conversa com ele é `atender`, e ali está o tratamento.

## Um item ruim não estraga os outros

Ao processar muitos, o `try` vai **dentro** do laço:

```java Lote.java
void main() {
    var linhas = List.of("suco;5", "bolo;seis", "coxinha;7");
    var recusadas = new ArrayList<String>();
    int total = 0;

    for (String linha : linhas) {
        try {
            total += Integer.parseInt(linha.split(";")[1]);
        } catch (NumberFormatException e) {
            recusadas.add(linha);
        }
    }
    IO.println("Total " + total + ", recusadas " + recusadas);
}
```

Rodando com `java Lote.java`:

```text saída
Total 12, recusadas [bolo;seis]
```

Fora do laço, o bolo derrubaria a coxinha. E as recusadas **aparecem no fim**: seguir em frente sem contar o que ficou para trás é esconder.

## Tentar de novo

Só para o que pode **passar**: rede que piscou, serviço ocupado. Com limite e uma pausa crescente:

```java DeNovo.java
int tentativas = 0;

String chamarOperadora() {
    if (++tentativas < 3) throw new IllegalStateException("ocupada");
    return "aprovado na tentativa " + tentativas;
}

void main() throws InterruptedException {
    for (int i = 1; i <= 4; i++) {
        try {
            IO.println(chamarOperadora());
            break;
        } catch (IllegalStateException e) {
            if (i == 4) throw e;
            Thread.sleep(50L * i);
        }
    }
}
```

Rodando com `java DeNovo.java`:

```text saída
aprovado na tentativa 3
```

“CPF inválido” continuará inválido na décima vez. E repetir uma **cobrança** pode cobrar duas vezes: antes, garanta que repetir não faz mal.

| Erro | Onde tratar |
| --- | --- |
| Digitação do usuário | Onde se conversa com ele |
| Rede que piscou | Perto da chamada, com limite |
| Configuração faltando | No início: nem suba |
| Defeito no código | Só na borda, e **conserte** |

- [ ] Cada `catch` tem uma ação real
- [ ] A borda pega o que sobrou
- [ ] Registro cada erro **uma** vez

> [!nao] try em todos os métodos
>
> Vira ruído, e cada um engole um pouco. Três tratamentos bem colocados valem mais que trinta.

> [!atencao] A borda que ninguém fez
>
> Uma tarefa em segundo plano que cai sem tratamento some em silêncio. Ponha na borda dela um `catch (Exception e)` que **registra**. Ali, e só ali, o tipo geral é certo.
