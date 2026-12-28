> [!definicao]
>
> Kotlin é uma linguagem de **uso geral**. O lugar mais famoso é o **Android**, mas o mesmo conhecimento abre portas no **servidor**, no **iPhone**, no **computador** e no **navegador**.

> [!analogia] A chave-mestra do prédio
>
> O zelador tem uma chave só. Ela abre a garagem, o salão de festas e o depósito. Cada sala tem móveis próprios, e ele precisa conhecer cada uma. Mas a **chave** é a mesma. Kotlin é a chave. Cada sala tem as suas **bibliotecas**, que você aprende quando entra nela.

```animacao
chave-mestra-do-predio-kt
```

## As salas do prédio

| Onde | O que se faz | Ferramentas |
| --- | --- | --- |
| **Android** | Aplicativos de celular, tablet, relógio e TV | Jetpack Compose, Room, WorkManager |
| **Servidor** | A parte que guarda dados e responde ao aplicativo | [Ktor](/conceitos/ktor), [Spring Boot](/conceitos/spring-boot-com-kotlin) |
| **Android e iPhone juntos** | Regras escritas uma vez só | [Kotlin Multiplatform](/conceitos/kotlin-multiplatform) |
| **Telas em vários sistemas** | A mesma interface em celular e computador | [Compose Multiplatform](/conceitos/compose-multiplatform) |
| **Navegador** | Páginas e partes pesadas de sites | [Kotlin/JS e Kotlin/Wasm](/conceitos/kotlin-para-a-web) |
| **Montagem de projetos** | Arquivos `build.gradle.kts` | [Gradle](/conceitos/gradle-em-poucas-palavras-em-kotlin) |

## Um exemplo que atravessa as salas

Pense numa regra do Passeador: passeio de até 30 minutos custa R$ 25, e cada 15 minutos a mais custa R$ 8.

```kotlin Preco.kt
fun precoEmReais(minutos: Int): Int {
    if (minutos <= 30) return 25

    val extras = minutos - 30
    val blocos = (extras + 14) / 15
    return 25 + blocos * 8
}

fun main() {
    println(precoEmReais(30))
    println(precoEmReais(40))
    println(precoEmReais(60))
}
```

```text
25
33
41
```

Nada nesse arquivo fala de tela, de celular ou de servidor. Então ele serve:

- no **aplicativo**, para mostrar o preço antes de confirmar;
- no **servidor**, para cobrar o valor certo, sem confiar no que o celular mandou;
- no **iPhone**, compilado com Kotlin Multiplatform.

Uma regra, um lugar para corrigir. Essa ideia de deixar a regra **longe da tela** é a semente da [arquitetura limpa](/conceitos/por-que-separar-em-camadas-em-kotlin), que tem módulo próprio mais adiante.

## O que não vem no pacote

Saber a linguagem não ensina as salas. Quem sai do servidor para o Android precisa aprender ciclo de vida da tela, permissões e bateria. Quem faz o caminho contrário precisa aprender banco de dados com muita gente ao mesmo tempo, rede e implantação.

Também vale olhar o que já existe na equipe. Kotlin no servidor brilha onde já há Java. Numa equipe inteira de Go ou de Python, trocar de linguagem só para usar Kotlin custa mais do que rende.

- [ ] A equipe já usa JVM ou Android?
- [ ] As bibliotecas de que preciso existem para esse destino?
- [ ] Alguém vai manter isso daqui a dois anos?

> [!atencao] O Gradle já é Kotlin
>
> Ao abrir um projeto Android novo, você vai ver arquivos terminados em `.kts`. São **scripts de Kotlin**. Muita gente os trata como configuração misteriosa e copia pedaços da internet. São funções, chaves e valores, com as mesmas regras desta trilha. Quando você chegar em [lambdas com receptor](/conceitos/lambdas-com-receptor-em-kotlin), aquelas chaves aninhadas vão fazer sentido.
