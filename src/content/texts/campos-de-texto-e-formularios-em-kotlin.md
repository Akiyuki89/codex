> [!definicao]
>
> Um **campo de texto** é a peça em que a pessoa escreve. No Compose, ele trabalha com um **`TextFieldState`**, um objeto que guarda o texto, a posição do cursor e o que está selecionado. Você lê desse objeto quando precisa.

> [!analogia] O escrivão do cartório
>
> Você dita, e o **escrivão** escreve na folha. A folha é uma só, e está com ele. Se você ditar uma letra no lugar do CPF, ele **não anota**. Na hora de ler em voz alta, ele põe os pontos e o traço, mas na folha há só os números. Você não segura a caneta: pede, e confere a folha. O `TextFieldState` é a folha.

```animacao
escrivao-do-cartorio-kt
```

## Um campo

```kotlin Campo.kt
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun NomeDoCao() {
    val nome = rememberTextFieldState()

    OutlinedTextField(
        state = nome,
        label = { Text("Nome do cão") },
        lineLimits = TextFieldLineLimits.SingleLine,
        supportingText = { Text("${nome.text.length} letras") },
    )
}
```

`rememberTextFieldState` já sobrevive ao [giro da tela e à morte do processo](/conceitos/mudanca-de-configuracao-e-morte-do-processo-em-kotlin).

> [!atencao] O jeito antigo ainda está em todo lugar
>
> Quase todo tutorial usa `value = texto, onValueChange = { texto = it }`. Desde o Compose 1.13, o campo básico nesse formato está obsoleto, e a documentação recomenda o `state`. O antigo falhava quando o texto passava por uma etapa lenta: letras sumiam ou o cursor pulava. No novo, o campo escreve direto na própria folha.

## O que entra e o que se vê

Um campo de telefone que só aceita números, no máximo onze, e mostra a máscara:

```kotlin Telefone.kt
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.*
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.input.KeyboardType

val soNumeros = InputTransformation {
    if (length > 11 || !asCharSequence().all { it.isDigit() }) revertAllChanges()
}

val mascaraDeTelefone = OutputTransformation {
    if (length > 0) insert(0, "(")
    if (length > 3) insert(3, ") ")
    if (length > 10) insert(10, "-")
}

@Composable
fun CampoTelefone(telefone: TextFieldState) {
    OutlinedTextField(
        state = telefone,
        label = { Text("Telefone do tutor") },
        inputTransformation = soNumeros,
        outputTransformation = mascaraDeTelefone,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
    )
}
```


Digitando `11999990000` e depois a letra `x`:

```text
na tela:  (11) 99999-0000
na folha: 11999990000
```

O valor guardado continua limpo. Você não precisa tirar parênteses antes de mandar para o servidor.

## Validar sem dar bronca

A regra mora fora da tela, numa função comum, como em [validação de dados](/conceitos/validacao-de-dados-em-kotlin):

```kotlin Cadastro.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.*
import androidx.compose.runtime.*

fun erroNoNome(nome: String): String? = when {
    nome.isBlank() -> "Escreva o nome do cão"
    nome.length > 30 -> "Use até 30 letras"
    else -> null
}

@Composable
fun CadastroDoCao(aoSalvar: (String) -> Unit) {
    val nome = rememberTextFieldState()
    var tentou by remember { mutableStateOf(false) }
    val erro = if (tentou) erroNoNome(nome.text.toString()) else null

    Column {
        OutlinedTextField(
            state = nome,
            label = { Text("Nome do cão") },
            isError = erro != null,
            supportingText = erro?.let { { Text(it) } },
        )
        Button(onClick = {
            tentou = true
            val texto = nome.text.toString()
            if (erroNoNome(texto) == null) aoSalvar(texto.trim())
        }) { Text("Salvar") }
    }
}
```

```text
ao abrir, erro na tela: false
depois de Salvar vazio: true
depois de digitar Rex: false
salvou Rex
```

O erro só aparece **depois** da primeira tentativa, e some **assim que** a pessoa conserta. Um formulário que abre todo vermelho já começa brigando.

O botão fica sempre ligado. Um “Salvar” apagado sem explicação deixa a pessoa procurando o que faltou.

## Pequenas gentilezas

| Detalhe | Como |
| --- | --- |
| Teclado de números ou de e-mail | `KeyboardOptions(keyboardType = ...)` |
| “Próximo” e “Concluído” no teclado | `imeAction = ImeAction.Next` e `ImeAction.Done` |
| Preenchimento automático de senha e e-mail | `Modifier.semantics { contentType = ContentType.EmailAddress }` |
| Teclado sem cobrir o campo | `Modifier.imePadding()` no conteúdo que rola |
| Senha escondida | `SecureTextField` ou `OutlinedSecureTextField` |

> [!nao] Impedir de colar na senha
>
> Bloquear a cola empurra a pessoa para senhas curtas e atrapalha quem usa gerenciador. O `SecureTextField` já impede **copiar** o conteúdo, e isso basta.

> [!atencao] Reaja ao texto fora do desenho
>
> Para buscar enquanto a pessoa digita, observe a folha com `snapshotFlow { busca.text }` e espere uma pausa com `debounce`. Assim sai **uma** busca por palavra, e não uma por letra. O exemplo completo está em [derivedStateOf e snapshotFlow](/conceitos/derivedstateof-e-snapshotflow-em-kotlin).
