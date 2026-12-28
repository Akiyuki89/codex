> [!definicao]
>
> O **build** transforma o seu código num aplicativo. O **Gradle** divide esse trabalho em **tarefas**: compilar um módulo, juntar recursos, empacotar. O tempo de build é, quase todo, o tempo das tarefas que ele **não conseguiu pular**. Acelerar é dar a ele mais motivos para pular.

> [!analogia] Lavar só a louça usada
>
> Depois do almoço, você lava os pratos que **usou**. Os do armário continuam limpos, e ninguém tira tudo de lá para lavar por garantia. Agora imagine que alguém carimba a **data de hoje** em cada prato do armário. No dia seguinte, todos estão “diferentes”, e a pia enche outra vez.

```animacao
louca-usada-kt
```

## O que ele pula

Medimos um projeto de três módulos, `:app`, `:dados` e `:dominio`, com 240 classes geradas para dar volume. Os outros dois dependem de `:dominio`. Repetimos o build em cinco situações, num computador com Linux, três vezes cada (a última linha, duas). A tabela traz o valor do meio, arredondado:

| O que mudou | Tempo | O que recompilou |
| --- | --- | --- |
| Tudo, do zero | 28 s | Os três módulos |
| Nada | 5 s | Nenhum |
| O **corpo** de uma função em `:dominio` | 10 s | Só `:dominio` |
| A **assinatura** de uma classe em `:dominio` | 11 s | Os três |
| Tudo apagado, com o *build cache* | 5 a 6 s | Nenhum |

Cada vez, o Gradle começou desligado. Só ligar custa quase todo o tempo da linha “Nada”. No dia a dia, ele deixa um processo aberto, o **daemon**, e a segunda vez é bem mais rápida.

Olhe a coluna da direita. Quem usa `:dominio` só enxerga a **parte pública** dele: nomes, parâmetros, tipos. Se ela não mudou, não há o que recompilar. Isso se chama *compilation avoidance*, evitar a compilação.

É por isso que `internal` e `private` também aceleram o build: escondem mais, e cada mudança se espalha menos.

## Ler a resposta

O Gradle conta o que fez, tarefa por tarefa:

```text Terminal
> Task :dominio:compileKotlin
> Task :dados:compileKotlin UP-TO-DATE
> Task :app:compileKotlin UP-TO-DATE

BUILD SUCCESSFUL in 9s
5 actionable tasks: 2 executed, 3 up-to-date
```

- **Sem marca**: executou.
- **`UP-TO-DATE`**: as entradas são as mesmas da última vez, e a saída está no lugar.
- **`FROM-CACHE`**: a saída não estava lá, mas foi achada no *build cache*.

Se uma tarefa executa **sempre**, mesmo sem mudança nenhuma, há um carimbo de data no caminho. O culpado comum é um número de versão ou um horário calculado no build. Na versão de desenvolvimento, use um valor **fixo**.

## Dois caches

```text gradle.properties
org.gradle.caching=true
org.gradle.configuration-cache=true
org.gradle.parallel=true
org.gradle.jvmargs=-Xmx4g -XX:MaxMetaspaceSize=1g
```

- **Build cache** guarda a **resposta** de cada tarefa. Trocou de ramo e voltou? Ele não recompila: busca. Pode até ser dividido com o servidor de integração contínua.
- **Configuration cache** guarda o **plano**. Antes de fazer algo, o Gradle lê todos os `build.gradle.kts` e decide as tarefas. Num projeto grande, isso leva muitos segundos. No nosso, pequeno, o build sem mudanças caiu de 5,3 para 4,1 segundos.

O **`parallel`** compila ao mesmo tempo módulos que não dependem um do outro. E a memória importa: com pouca, o build passa o tempo recolhendo lixo. A documentação do Android sugere aumentar aos poucos e medir, porque memória demais também pode atrapalhar.

## Achar o vilão

No Android Studio, abra o **Build Analyzer** depois de um build. Ele mostra as tarefas mais demoradas, as que nunca são puladas e o tempo gasto com o coletor de lixo. No terminal, `--profile` gera um relatório parecido:

```bash Terminal
./gradlew :app:assembleDebug --profile
```

**Meça o caso certo**

```fluxo
Mude uma linha num arquivo que você edita todo dia
Rode o build e anote
Olhe a tarefa mais longa que não foi pulada
Mude uma coisa só e repita
```

Medir o build **limpo** engana. Quase ninguém espera por ele. O que se repete cinquenta vezes ao dia é o build depois de **uma** mudança.

## O que costuma valer a pena

1. **KSP no lugar do kapt.** O **kapt** é o modo antigo de gerar código, e é bem mais lento. Room, Hilt e Moshi já aceitam [KSP](/conceitos/anotacoes-em-kotlin).
2. **Módulos.** Um módulo só recompila inteiro. [Vários módulos](/conceitos/projeto-em-varios-modulos-em-kotlin) recompilam em partes, e em paralelo. Prefira módulos Kotlin puros, sem Android, onde der.
3. **Versões fixas.** Uma dependência com `+` no número faz o Gradle consultar a internet de novo.
4. **R8 só na versão final.** Ele é lento por natureza. No desenvolvimento, deixe desligado.
5. **Tudo em dia.** Gradle, Kotlin e o plugin do Android ficam mais rápidos a cada versão.

Para ver uma mudança de tela, às vezes nem é preciso um build. O **Live Edit** e as [previews](/conceitos/previews-em-kotlin) mostram na hora boa parte do que muda no Compose.

> [!nao] Módulo demais também pesa
>
> Cada módulo tem um custo fixo de configuração. Cem módulos de três arquivos podem ser mais lentos que dez bem divididos. Separe por **assunto** e por quem muda junto, e não por contagem.

> [!atencao] `clean` por superstição
>
> Rodar `./gradlew clean` antes de cada build joga fora justamente o que o Gradle ia pular. Se ele já resolveu um problema seu, há uma tarefa que declara mal as entradas. Conserte a tarefa. Limpar todo dia custa o tempo da primeira linha da tabela.
