> [!definicao]
>
> As **diretrizes da revisão** (*App Review Guidelines*) são o regulamento da App Store, em cinco partes: segurança, desempenho, negócios, desenho e leis. Uma **recusa** cita o número da regra e descreve o que a pessoa viu. A versão não entra na loja, mas nada se perde: você corrige e manda de novo.

> [!analogia] A prova devolvida
>
> A professora não rasga a prova. Ela a devolve com **anotações à margem**: “questão 3, faltou a unidade”. Quem lê só a nota fica bravo e entrega de novo a mesma folha. Quem lê a margem conserta a unidade e passa. E, se a professora se enganou, há um jeito educado de mostrar a conta e pedir que olhe outra vez.

```animacao
prova-devolvida-sw
```

## As que mais aparecem

| Regra | O que diz, em resumo | Como não cair |
| --- | --- | --- |
| **2.1** Aplicativo completo | Sem falhas, sem “em breve”, com conta de demonstração e servidor ligado | [TestFlight](/conceitos/testflight-em-swift) antes, e notas bem escritas |
| **2.3** Ficha honesta | Nome, imagens e descrição mostram o que o aplicativo é | Capturas do uso real |
| **5.1.1** Dados | Política de privacidade, pedir só o necessário, apagar a conta por dentro | A lista abaixo |
| **3.1.1** Compras | Conteúdo digital pela compra da Apple, com restauração | [StoreKit](/conceitos/compras-no-aplicativo-com-storekit-em-swift) |
| **4.2** Função mínima | Mais do que um site embrulhado | Use o que só o iPhone tem |
| **4.3** Repetição | Vários aplicativos quase iguais | Um só, com opções dentro |
| **4.1** Cópia | Nome, ícone ou ideia de outro | Tenha os seus |
| **5.1.2** Rastreamento | Seguir a pessoa entre aplicativos exige [autorização](/conceitos/autorizacao-de-rastreamento-em-swift) | Não rastreie, ou pergunte |

A Apple conta que mais de **40%** dos problemas não resolvidos são da regra 2.1. É a mais chata de ouvir e a mais fácil de evitar.

## O texto da permissão

“Este aplicativo precisa da câmera” é recusado. A pessoa tem de entender **o que será feito** com a foto, de preferência com um exemplo:

| Recusado | Aceito |
| --- | --- |
| Precisamos da câmera. | A câmera tira a foto da planta que você guarda no diário. |
| Usamos sua localização. | A localização busca a previsão de chuva da sua cidade, para adiar a rega. |

Uma chave que falta é pior: o aplicativo **fecha** quando pede a permissão. E uma biblioteca de terceiros pode mencionar a câmera sem você saber.

## O fiscal de antes do envio

Quase tudo isso dá para conferir com um programa. Ele lê o que o time preencheu e devolve as anotações da margem **antes** da professora:

```swift Vistoria.swift
import Foundation

struct Entrega {
    var infoPlist: [String: String]          // só as chaves de permissão
    var usa: Set<String>                     // permissões que o código pede
    var textos: [String]                     // todos os textos da interface
    var temLogin = false, temContaDemo = false, apagaConta = false
    var vendeDigital = false, temRestaurar = false
    var politicaNoApp = false
}

func anotacoes(_ e: Entrega) -> [String] {
    var a: [String] = []
    for chave in e.usa.sorted() {
        guard let motivo = e.infoPlist[chave] else { a.append("2.1  falta \(chave): o aplicativo fecha ao pedir"); continue }
        if motivo.split(separator: " ").count < 6 { a.append("5.1.1 \(chave): “\(motivo)” não explica o uso") }
    }
    for chave in e.infoPlist.keys.sorted() where !e.usa.contains(chave) {
        a.append("5.1.1 \(chave) está declarada, e ninguém usa")
    }
    let rascunho = /(?i)lorem ipsum|em breve|\bTODO\b|\btexto aqui\b|\bteste \d+/
    for texto in e.textos where texto.contains(rascunho) { a.append("2.1  texto de rascunho: “\(texto)”") }
    let rivais = /(?i)android|google play/
    for texto in e.textos where texto.contains(rivais) { a.append("2.3  cita outra plataforma: “\(texto)”") }

    if e.temLogin && !e.temContaDemo { a.append("2.1  tem login, e falta a conta de demonstração") }
    if e.temLogin && !e.apagaConta { a.append("5.1.1 dá para criar conta, e não para apagar") }
    if e.vendeDigital && !e.temRestaurar { a.append("3.1.1 vende conteúdo digital sem “Restaurar compras”") }
    if !e.politicaNoApp { a.append("5.1.1 falta o link da política de privacidade no aplicativo") }
    return a
}
```

```swift main.swift
let entrega = Entrega(
    infoPlist: [
        "NSCameraUsageDescription": "Precisamos da câmera.",
        "NSLocationWhenInUseUsageDescription": "A localização busca a previsão de chuva da sua cidade.",
        "NSContactsUsageDescription": "Seus contatos aparecem para você dividir mudas com amigos.",
    ],
    usa: ["NSCameraUsageDescription", "NSLocationWhenInUseUsageDescription", "NSPhotoLibraryAddUsageDescription"],
    textos: ["Regar agora", "Trocas de mudas: em breve!", "Também no Android"],
    temLogin: true, temContaDemo: true, vendeDigital: true, politicaNoApp: true
)
for nota in anotacoes(entrega) { print(nota) }
```

```text
5.1.1 NSCameraUsageDescription: “Precisamos da câmera.” não explica o uso
2.1  falta NSPhotoLibraryAddUsageDescription: o aplicativo fecha ao pedir
5.1.1 NSContactsUsageDescription está declarada, e ninguém usa
2.1  texto de rascunho: “Trocas de mudas: em breve!”
2.3  cita outra plataforma: “Também no Android”
5.1.1 dá para criar conta, e não para apagar
3.1.1 vende conteúdo digital sem “Restaurar compras”
```

Sete anotações, e nenhuma delas é de código. Rode isso no [servidor](/conceitos/ci-cd-com-xcode-cloud) antes de cada envio. O programa não substitui a leitura das diretrizes: ele só garante que o mesmo tropeço não acontece duas vezes.

## O dinheiro

- **Digital** (fotos extras, tema, assinatura): compra da Apple. Um código vendido no seu site para liberar função não vale.
- **Físico** (vasos, sementes, jardineiro em casa): **não** pode usar a compra da Apple. Use [Apple Pay](/conceitos/apple-pay-em-swift) ou cartão.
- **Link para pagar fora**: as regras mudam por país. Na loja dos Estados Unidos elas são mais abertas; em outras, pedem uma autorização. Leia a regra 3.1.1(a) do dia.

Antes do botão de assinar, diga **o que a pessoa recebe, por quanto e de quanto em quanto tempo**.

## Chegou a recusa

Respire e abra a mensagem inteira no App Store Connect. Ela traz o número, o aparelho usado e muitas vezes uma captura.

1. **Repita o que a pessoa fez**, no mesmo aparelho e na mesma versão do sistema.
2. **É defeito?** Corrija, aumente o build e reenvie, contando o que mudou.
3. **É a ficha?** (*Metadata Rejected*) Corrija o texto e responda, sem build novo.
4. **É um mal-entendido?** Responda ali mesmo, com calma, passos e um vídeo curto.
5. **Discorda da leitura da regra?** Recorra ao *App Review Board*: um recurso por envio, dizendo por que o aplicativo **cumpre** a regra.

Uma boa resposta tem três partes:

```text Resposta à revisão
Obrigado pela revisão.

Regra 2.1: a tela branca acontecia sem internet no primeiro uso.
Corrigimos no build 62. Para conferir: ligue o modo avião,
abra o aplicativo e veja a lista com o aviso "sem conexão".

Anexamos um vídeo de 20 segundos com esse caminho.
```

É possível também marcar uma conversa por vídeo com a equipe, para tirar dúvida **antes** de enviar.

## Mais duas que surpreendem

- **Função escondida** (2.5.19). Um menu secreto na versão da loja, mesmo inocente, pode custar a conta. O que está atrás de uma [feature flag](/conceitos/feature-flags-em-swift) deve ser contado nas notas.
- **Avisos** (4.5.4). O aplicativo tem de funcionar para quem negou as notificações, e propaganda por aviso exige um “sim” dado dentro do aplicativo.

> [!sim] Instale como um desconhecido
>
> iPhone zerado, sem conta, sem internet, todas as permissões negadas, no iPad também. Metade das recusas 2.1 aparece aí.

> [!sim] Guarde as recusas
>
> Cada uma vira uma linha na vistoria. Em um ano, a lista vale mais do que qualquer guia.

> [!nao] Não reenvie igual
>
> Mandar o mesmo build esperando outra pessoa na revisão só gasta dias, e o histórico fica visível.

> [!atencao] As diretrizes mudam
>
> A Apple as atualiza várias vezes por ano, e o que passou em março pode ser recusado em outubro. Leia a página de mudanças antes de uma versão grande.
