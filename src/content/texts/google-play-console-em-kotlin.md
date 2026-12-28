> [!definicao]
>
> O **Google Play Console** é o painel de quem publica na Google Play. Nele você cria o aplicativo, preenche a **ficha** e as **declarações**, envia os pacotes, escolhe quem recebe e acompanha quedas, notas e comentários.

> [!analogia] A matrícula na escola
>
> A criança já sabe ler, e isso não basta. A secretaria quer a **pasta**: certidão, vacina, comprovante de endereço, quem pode buscar na saída. Falta um papel, a matrícula espera. O número que a criança recebe ali vai com ela **até a formatura**. E quem deixa a pasta para a véspera do primeiro dia descobre que a fila é de uma semana.

```animacao
matricula-na-escola-kt
```

## Abrir a conta

A taxa é de **25 dólares, paga uma vez**. É preciso ter 18 anos, e o Google confere documento e endereço. Há dois tipos:

| | Pessoal | Organização |
| --- | --- | --- |
| Em nome de | Uma pessoa | Uma empresa, com os documentos dela |
| Antes da primeira publicação | Um [teste fechado](/conceitos/teste-interno-fechado-e-aberto-em-kotlin) com 12 pessoas por 14 dias | Não tem essa exigência |
| Outro pedido | Confirmar que tem um aparelho Android | |

A exigência do teste vale para contas pessoais abertas depois de 13 de novembro de 2023. Se o aplicativo é de uma empresa, abra a conta **da empresa**, e não a de um funcionário.

## Criar o aplicativo

Quase tudo pode mudar depois, menos o **nome do pacote**. O `br.com.passeador` é a identidade dele na loja e no celular, e nunca muda. Trocar é publicar **outro** aplicativo, sem as notas nem os usuários do primeiro.

A ficha tem limites. Conferi-los no próprio projeto evita descobrir na hora de enviar:

```kotlin Ficha.kt
data class Ficha(val nome: String, val curta: String, val completa: String, val novidades: String)

fun Ficha.problemas() = listOf(
    Triple("nome", nome, 30),
    Triple("descrição curta", curta, 80),
    Triple("descrição completa", completa, 4_000),
    Triple("novidades da versão", novidades, 500),
).mapNotNull { (campo, texto, limite) ->
    when {
        texto.isBlank() -> "$campo: falta preencher"
        texto.length > limite -> "$campo: ${texto.length} letras, o limite é $limite"
        else -> null
    }
}

fun main() {
    val ficha = Ficha(
        nome = "Passeador: passeios para o seu cão",
        curta = "Marque o passeio e veja no mapa por onde o seu cão andou.",
        completa = "Encontre um passeador perto de casa...",
        novidades = "",
    )
    ficha.problemas().forEach(::println)
}
```

```text
nome: 34 letras, o limite é 30
novidades da versão: falta preencher
```

Vão junto um ícone de 512 × 512, a imagem de destaque, de 1024 × 500, e as capturas de tela. As capturas mostram o aplicativo **como ele é**. Uma tela inventada é motivo de recusa.

## A pasta de papéis

Na página **Conteúdo do app** ficam as declarações. Sem elas, a versão não anda:

| Declaração | O que se responde |
| --- | --- |
| Política de privacidade | Um endereço público que explica o que você guarda |
| Segurança dos dados | Que dados saem do celular, por quê, e se são vendidos |
| Acesso ao aplicativo | Um usuário e uma senha para o revisor entrar |
| Classificação de conteúdo | Um questionário que resulta na idade indicada |
| Público-alvo | Se crianças vão usar, as regras são outras |
| Anúncios | Tem ou não tem |
| Permissões delicadas | Por que precisa da [localização em segundo plano](/conceitos/localizacao-e-mapas-em-kotlin) |

A **segurança dos dados** inclui o que as **bibliotecas** enviam. O relatório de falhas manda o modelo do aparelho? Entra na lista. E quem cria conta no aplicativo precisa oferecer um jeito de **apagá-la**, ali dentro e por uma página na internet.

## O nível do Android

A loja exige que o aplicativo acompanhe o sistema. Desde 31 de agosto de 2026, aplicativos novos e atualizações precisam mirar a **API 36** (Android 16) ou mais. É o `targetSdk` do [Gradle](/conceitos/gradle-no-android-e-catalogo-de-versoes). A exigência sobe todo ano, então reserve tempo para isso no calendário.

## Do envio à loja

**O caminho de uma versão**

```fluxo
Enviar o AAB | O número da versão precisa ser maior que todos os anteriores.
Relatório de pré-lançamento | A loja abre o aplicativo em alguns aparelhos e passeia por ele.
Revisão | Pode levar de horas a sete dias, ou mais.
Aprovada | Ela sai na hora, ou espera o seu botão.
```

- O **`versionCode`** é um número inteiro que só cresce, até 2.100.000.000. O `versionName` (`2.4.0`) é o que as pessoas leem.
- O **relatório de pré-lançamento** aponta quedas, lentidão e problemas de acessibilidade antes da revisão. Se o aplicativo pede login, dê a ele uma conta de teste.
- A **publicação gerenciada** guarda o que foi aprovado até você apertar o botão. É assim que se combina o lançamento com uma campanha. Ela não vale na primeira publicação.

> Marque a data de um lançamento só **depois** da aprovação. Uma semana de folga é o mínimo.

## Quem pode o quê

O dono da conta convida cada pessoa pelo e-mail dela. Nunca divida uma senha.

| Quem | O que recebe |
| --- | --- |
| Quem desenvolve | Enviar para as trilhas de **teste** e ver as quedas |
| Quem lança | Publicar em produção |
| Quem atende | Responder aos comentários |
| O [robô do servidor](/conceitos/ci-cd-para-android) | Uma conta de serviço, só com o envio para teste |

A permissão pode ter data para acabar, o que serve para quem presta um serviço de um mês.

## Fora da loja também muda

O Android começou a exigir que quem distribui aplicativos seja um **desenvolvedor verificado**, também fora da Google Play. Desde 30 de setembro de 2026, isso vale para quem instala por **lojas participantes** no Brasil, na Indonésia, em Singapura e na Tailândia. O plano do Google é chegar ao mundo todo a partir de 2027. Quem publica pela Google Play já fez a identificação ali, e quase todos os aplicativos dela foram registrados automaticamente.

## Depois de publicar

Três páginas para abrir toda semana: o [Android vitals](/conceitos/android-vitals), com as quedas e os travamentos; as avaliações; e as **mensagens de política**, que têm prazo. Um aviso ignorado pode tirar o aplicativo do ar.

> [!nao] Publicar com a conta de quem está de saída
>
> O aplicativo pertence à **conta**. Se ela é do primeiro programador, e ele sai brigado, a empresa fica sem o aplicativo. Existe transferência entre contas, e ela depende de quem está saindo.

> [!atencao] O revisor não conhece ninguém
>
> Ele não tem cão, não mora no seu bairro e não recebe o seu SMS. Se a primeira tela pede um código por mensagem, ele para ali, e a versão volta. Ofereça uma conta que entre direto, com passeios de exemplo dentro.
