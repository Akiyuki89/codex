> [!definicao]
>
> As **trilhas de teste** são filas separadas dentro da Google Play. Você manda uma versão para uma delas, e só as pessoas daquela fila a recebem, **pela própria loja**, assinada e repartida como a definitiva. São três: **interna**, **fechada** e **aberta**.

> [!analogia] O ensaio da quadrilha
>
> Em abril, a quadrilha ensaia na garagem, com os oito pares e o sanfoneiro. Erram, riem, repetem. Em maio, o ensaio é no salão da igreja, e só entra quem foi **convidado**: as famílias, que contam o que não deu para ver do fundo. Em junho, uma semana antes, ensaiam **na praça**, para quem passar. No dia da festa, ninguém dança pela primeira vez.

```animacao
ensaio-da-quadrilha-kt
```

## As três salas

| | Interno | Fechado | Aberto |
| --- | --- | --- | --- |
| Quem entra | Até 100 e-mails | Listas de e-mails ou grupos do Google | Qualquer pessoa |
| Demora | Minutos | Passa pela revisão | Passa pela revisão |
| Ficha da loja | Pode estar incompleta | Pronta | Pronta e visível |
| Aplicativo pago | De graça para quem testa | A pessoa paga | A pessoa paga |
| Para que serve | Ver o pacote de verdade a cada mudança | Ouvir quem não é da equipe | Juntar muitos aparelhos |

No fechado, cada lista aceita até 2.000 e-mails. Dá para criar várias trilhas fechadas, uma para os passeadores e outra para os tutores, por exemplo. O aberto só aparece depois que a conta tem acesso à produção. Se você quiser um teto de participantes nele, o menor é 1.000.

O que o teste recebe não vira nota pública. A pessoa escreve direto para você, pela loja ou pelo canal que você indicar.

## A regra dos doze

Se a sua conta é **pessoal** e foi criada depois de 13 de novembro de 2023, a produção fica trancada. Para pedir a chave, é preciso um teste **fechado** com **pelo menos 12 pessoas inscritas nos últimos 14 dias, sem parar**.

O “sem parar” é onde se perde tempo. Fizemos a conta com quem entrou e saiu:

```kotlin Doze.kt
import java.time.LocalDate
import java.time.temporal.ChronoUnit

data class Inscricao(val quem: String, val entrou: LocalDate, val saiu: LocalDate? = null)

/** Quantas pessoas estão inscritas há pelo menos 14 dias seguidos, contando até [hoje]. */
fun valendo(lista: List<Inscricao>, hoje: LocalDate) =
    lista.filter { it.saiu == null && ChronoUnit.DAYS.between(it.entrou, hoje) >= 14 }
        .distinctBy { it.quem }.size

fun main() {
    val inicio = LocalDate.of(2027, 1, 4)
    val lista = (1..11).map { Inscricao("pessoa $it", inicio) } +
        Inscricao("Zeca", inicio, saiu = inicio.plusDays(9)) +  // desinstalou e saiu
        Inscricao("Zeca", inicio.plusDays(10))                   // voltou no dia seguinte

    for (dia in listOf(14L, 20L, 24L)) {
        println("dia $dia: ${valendo(lista, inicio.plusDays(dia))} valendo")
    }
}
```

```text
dia 14: 11 valendo
dia 20: 11 valendo
dia 24: 12 valendo
```

O Zeca saiu por **um dia**, e o lançamento atrasou dez. Três cuidados:

- Convide **vinte**, e não doze.
- Peça que ninguém saia do teste até você avisar. Trocar de celular não é problema, sair da lista é.
- O teste **interno** não conta. Comece o fechado cedo, em paralelo.

No fim, o Google pergunta o que você aprendeu com o teste. Guarde os comentários e o que mudou por causa deles.

## Convidar uma pessoa

**Do convite ao aplicativo**

```fluxo
Você põe o e-mail na lista | Tem de ser o da conta Google do celular dela.
Envia o link de participação | Ele fica na página da trilha.
Ela aceita e baixa pela loja | Sem aceitar, a página diz que não encontrou.
As próximas chegam sozinhas | Como em qualquer aplicativo.
```

Na primeira vez, o link pode levar **algumas horas** para funcionar. Não marque a reunião de teste para dez minutos depois.

## O que pedir a quem testa

“Dá uma olhada” volta como “gostei”. Dê uma tarefa e observe:

1. “Marque um passeio para amanhã às 9h, sem que eu ajude.”
2. “Agora feche tudo, desligue a internet e veja quando ele é.”
3. “O que você achou que ia acontecer e não aconteceu?”

A terceira pergunta rende mais que as outras duas.

## Duas armadilhas

**A versão que não chega.** Quem está em mais de uma fila recebe a de **maior** `versionCode` a que tem direito. Se a produção tem a 43 e o teste fechado a 42, a pessoa recebe a 43, e acha que está testando. Mantenha sempre a do teste acima.

**A fila errada.** Quem aceita o teste interno deixa de receber o fechado e o aberto. Para mudar, ela precisa **sair** do interno primeiro.

## Um link, sem trilha nenhuma

Para mostrar uma mudança a um colega **agora**, existe o *internal app sharing*: você envia o pacote e recebe um link. Ele aceita `versionCode` repetido e versão de depuração, serve a até 100 pessoas e vence em 60 dias. É também o jeito de testar a [atualização dentro do aplicativo](/conceitos/atualizacao-dentro-do-aplicativo-em-kotlin).

> [!nao] Comprar doze testadores
>
> Há quem venda contas para cumprir a regra. Elas entram, não usam e não contam nada, e a pergunta “o que você aprendeu?” fica sem resposta. O clube de cães do bairro ajuda mais, e de graça.

> [!atencao] Quem testa não é o público
>
> A equipe tem celular novo, internet boa e sabe onde fica cada botão. Chame de propósito alguém com aparelho **velho**, alguém que usa letra **grande** e alguém que não gosta de tecnologia. O defeito que falta mora neles.
