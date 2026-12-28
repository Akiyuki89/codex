> [!definicao]
>
> **Validar** é conferir se um dado que **chegou de fora** serve, antes de usá-lo. Dado de fora é o que alguém digitou, o que veio da internet e o que estava num arquivo.

> [!analogia] A conferência antes do voo
>
> O piloto não decola para ver se o avião funciona. No chão, ele percorre uma **lista**: combustível, portas, flapes. E percorre **até o fim**. Se achar dois problemas, a manutenção conserta os dois de uma vez, em vez de chamar o mecânico, embarcar todo mundo, e descobrir o segundo na pista.

```animacao
conferencia-antes-do-voo-kt
```

## Parar no primeiro, ou listar todos?

`require` para no **primeiro** problema. É ótimo para proteger uma classe, e péssimo para um formulário: a pessoa conserta o nome, toca em salvar, e só então descobre que o peso também está errado.

Para formulários, **junte** os problemas:

```kotlin Main.kt
data class Formulario(val nome: String, val peso: String, val email: String)

fun problemas(form: Formulario): Map<String, String> = buildMap {
    if (form.nome.isBlank()) put("nome", "Escreva o nome do cão")

    val peso = form.peso.replace(',', '.').toDoubleOrNull()
    if (peso == null) put("peso", "Use só números, como 22,5")
    else if (peso !in 0.5..100.0) put("peso", "O peso vai de 0,5 a 100 kg")

    if ("@" !in form.email) put("email", "Falta o @ no e-mail")
}

fun main() {
    println(problemas(Formulario("", "22,5", "ana.exemplo.com")))
    println(problemas(Formulario("Rex", "900", "ana@exemplo.com")))
    println(problemas(Formulario("Rex", "22,5", "ana@exemplo.com")))
}
```

```text
{nome=Escreva o nome do cão, email=Falta o @ no e-mail}
{peso=O peso vai de 0,5 a 100 kg}
{}
```

O mapa liga o **campo** à mensagem, e a tela mostra cada uma embaixo do campo certo. Mapa vazio quer dizer que está tudo em ordem.

## Transformar, em vez de só conferir

A função acima responde “está bom”, e joga fora o que descobriu. O resto do programa continua com `peso` em texto, e terá de converter e conferir **de novo**.

O melhor é que a conferência **devolva outro tipo**, que só existe se os dados forem bons:

```kotlin Main.kt
@ConsistentCopyVisibility
data class Email private constructor(val valor: String) {
    companion object {
        fun de(texto: String): Email? {
            val limpo = texto.trim().lowercase()
            val partes = limpo.split("@")
            val bom = partes.size == 2 && partes[0].isNotEmpty() && "." in partes[1]
            return if (bom) Email(limpo) else null
        }
    }
}

fun convidar(email: Email) = println("convite para ${email.valor}")

fun main() {
    Email.de("  Ana@Exemplo.com ")?.let(::convidar)
    println(Email.de("ana@"))
}
```

```text
convite para ana@exemplo.com
null
```

`convidar` não confere nada, e não precisa. **Não há como** ter um `Email` ruim nas mãos: o construtor é privado, e a única entrada é `de`. `@ConsistentCopyVisibility` fecha também a porta do `copy`.

Essa ideia tem um nome conhecido: “**não valide, transforme**” (*parse, don't validate*).

## O caminho inteiro

**Da tela ao banco**

```fluxo
"22,5" | texto do campo, suspeito
problemas(form) | erros para mostrar
Cao(peso = 22.5) | tipo bom, sem dúvida
salvar(cao) | ninguém confere de novo
```

A classe `Cao` continua com o seu [require](/conceitos/require-check-e-error-em-kotlin) no `init`. Ele é a rede de proteção contra defeito do programa, e não a mensagem para a pessoa.

## Cuidados que evitam reclamação

- **Vírgula.** No Brasil se digita `22,5`. `toDouble` só entende ponto.
- **Espaços nas pontas.** O teclado do celular põe um depois de completar a palavra. Use `trim()`.
- **E-mail.** Não existe expressão que acerte todos. Confira o básico e **envie um e-mail** de confirmação.
- **Nomes.** Aceite acento, hífen e apóstrofo. `[A-Za-z]+` rejeita “João”.
- **Hora de reclamar.** Ao sair do campo ou ao salvar, e não a cada letra.

> [!nao] Só na tela não basta
>
> Quem quiser pode conversar com o seu servidor sem usar o aplicativo. A validação da tela existe para **ajudar** a pessoa. A do servidor existe para **proteger** os dados. Você precisa das duas.

> [!atencao] Cada regra num lugar só
>
> “O peso vai até 100” escrito na tela, no banco e no relatório vai divergir. Ponha a regra no tipo, e faça os outros perguntarem a ele.
