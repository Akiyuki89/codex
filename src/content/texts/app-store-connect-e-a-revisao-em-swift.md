> [!definicao]
>
> O **App Store Connect** é o painel da Apple para quem publica. Ali ficam a **ficha** do aplicativo (nome, textos, imagens, preço, idade, privacidade), os builds e a conversa com a **App Review**, a equipe que confere cada versão antes de ela aparecer na loja.

> [!analogia] O bolo no concurso
>
> Fazer o bolo é metade. Para concorrer, há uma **ficha de inscrição**: nome, categoria, ingredientes, alergias, uma foto. O jurado prova, compara com a ficha e segue um **regulamento** que todos receberam antes. Um bolo delicioso com “sem nozes” na ficha, e com nozes, sai da mesa. Não por ser ruim: por não ser o que dizia.

```animacao
bolo-no-concurso-sw
```

## O caminho

**Da ideia à loja**

```fluxo
Criar o registro do aplicativo, com o identificador
Enviar o build pelo Xcode ou pelo servidor
Preencher a ficha, a idade e a privacidade
Escrever as notas para quem revisa
Add for Review, e depois Submit for Review
Aprovado: soltar na hora, numa data ou à mão
```

Antes de tudo, é preciso participar do programa pago da Apple e ter os contratos aceitos na conta.

## A ficha

| Campo | Limite | Obrigatório |
| --- | --- | --- |
| Nome | 2 a 30 letras | Sim |
| Subtítulo | 30 letras | Não |
| Texto promocional | 170 letras; muda sem nova versão | Não |
| Descrição | 4.000 letras, texto simples | Sim |
| Palavras-chave | **100 bytes**, separadas por vírgula | Sim |
| Novidades desta versão | 4.000 letras | A partir da segunda versão |
| Capturas de tela | 1 a 10 por tamanho de aparelho | Sim |
| Endereço de suporte | Página com contato de verdade | Sim |
| Política de privacidade | Endereço na ficha **e** link no aplicativo | Sim |
| Vídeo | Até 3 por tamanho | Não |

Um detalhe custa caro em português: as palavras-chave são contadas em **bytes**, e cada letra com acento ocupa dois. O fiscal abaixo confere antes de você digitar tudo no painel:

```swift Ficha.swift
import Foundation

struct Ficha {
    var nome: String
    var subtitulo: String
    var promocional: String
    var palavras: [String]
}

func problemas(_ f: Ficha) -> [String] {
    var p: [String] = []
    if !(2...30).contains(f.nome.count) { p.append("nome com \(f.nome.count) letras: de 2 a 30") }
    if f.subtitulo.count > 30 { p.append("subtítulo com \(f.subtitulo.count) letras: até 30") }
    if f.promocional.count > 170 { p.append("texto promocional com \(f.promocional.count) letras: até 170") }

    let junto = f.palavras.joined(separator: ",")
    if junto.utf8.count > 100 { p.append("palavras-chave com \(junto.count) letras e \(junto.utf8.count) bytes: até 100 bytes") }
    for palavra in f.palavras {
        if palavra.count <= 2 { p.append("“\(palavra)” é curta demais") }
        if palavra.contains(" ") { p.append("“\(palavra)”: separe as palavras, a busca combina sozinha") }
        if f.nome.localizedCaseInsensitiveContains(palavra) { p.append("“\(palavra)” já está no nome") }
    }
    return p
}
```

```swift main.swift
let ficha = Ficha(
    nome: "Minha Horta: diário de plantas",
    subtitulo: "Regas, fotos e lembretes",
    promocional: "Agora com lembretes que olham a previsão de chuva.",
    palavras: ["irrigação", "jardinagem", "estação", "manjericão", "orquídea", "plantação",
               "adubação", "suculenta", "poda", "horta", "vasos", "sol"]
)
for problema in problemas(ficha) { print("-", problema) }
```

```text
- palavras-chave com 98 letras e 108 bytes: até 100 bytes
- “horta” já está no nome
```

As letras cabiam; os bytes, não. E “horta” gastava espaço à toa: o nome já entra na busca.

## As imagens

Você envia no mínimo **uma captura** para o iPhone. Se o aplicativo roda no iPad, uma também para o de 13 polegadas. Os outros tamanhos a loja reduz sozinha, se a tela for parecida. As imagens não podem ter transparência.

A captura mostra **o aplicativo em uso**. Moldura e frase curta podem; só a tela de abertura ou a de login, não. Fazer isso à mão em cinco idiomas é trabalho para um [teste de tela](/conceitos/testes-de-tela-com-xctest-em-swift), que abre, navega e fotografa.

A Apple avisa que, a partir de abril de 2027, quem usar o SDK 27.1 do iOS ou mais novo precisará de capturas também para o iPhone Duo, o de tela dobrável. Os tamanhos de cada modelo mudam todo ano: veja a página de especificações na hora de enviar.

## O que mais se responde

- **Privacidade.** Que dados o aplicativo e as bibliotecas dele coletam. Precisa combinar com o [manifesto](/conceitos/manifesto-de-privacidade-em-swift) e com o que ele faz de verdade.
- **Idade.** Um questionário; a classificação sai das respostas, com regras próprias para alguns países, o Brasil entre eles.
- **Preço e países.** Inclusive grátis.
- **Comerciante na União Europeia.** Sem informar a sua situação, o aplicativo não fica disponível lá.

Hoje, os envios precisam ser feitos com o **Xcode 26 ou mais novo** e ter o iOS 13 ou posterior como versão mínima. Esse piso sobe quase todo ano, em abril, e a Apple avisa com antecedência na página *Upcoming Requirements*.

## Escreva para quem vai revisar

A pessoa que revisa nunca viu o seu aplicativo, não tem uma horta e tem uma fila. O campo **Notes** é a sua chance:

```text Notes
O Minha Horta é um diário de plantas em vasos.

Conta de demonstração: revisao@exemplo.br / (senha no campo próprio)
Ela já tem 6 plantas, 40 regas e a assinatura ativa.

Como ver o lembrete de chuva: Ajustes > Previsão > Simular chuva.
A câmera serve só para a foto da planta (Planta > +).
Novo nesta versão: lembretes por previsão do tempo.
```

O campo aceita qualquer idioma. Se o aplicativo depende de um aparelho que ninguém tem à mão, como um sensor de umidade, mande um **vídeo**.

## Os estados

| Estado | O que quer dizer | O que dá para fazer |
| --- | --- | --- |
| *Prepare for Submission* | Você ainda preenche | Tudo |
| *Waiting for Review* | Na fila | Retirar, mudar alguns textos |
| *In Review* | Alguém está olhando | Só retirar |
| *Rejected* | Algo precisa mudar | [Responder ou reenviar](/conceitos/motivos-comuns-de-recusa-em-swift) |
| *Metadata Rejected* | Só a ficha tem problema | Corrigir e responder, sem build novo |
| *Pending Developer Release* | Aprovado, esperando você | Soltar |
| *Ready for Distribution* | Na loja | [Acompanhar](/conceitos/relatorio-de-falhas-em-producao-em-swift) |

Segundo a Apple, metade das revisões termina em menos de 24 horas, e nove em cada dez, em menos de 48. É uma média: não marque a festa de lançamento para o dia seguinte ao envio.

## Aprovado, e agora?

Há três opções: soltar **automaticamente**, soltar **à mão** ou soltar a partir de uma **data**. Escolha à mão quando o lançamento depende de outra coisa, como o servidor. Da liberação até aparecer para todos pode levar até 24 horas. E, numa atualização, prefira a [liberação em fases](/conceitos/liberacao-em-fases-em-swift).

> [!sim] Envie uma versão pequena cedo
>
> A primeira revisão ensina mais do que qualquer artigo. Mande algo completo e enxuto, e deixe o resto para a 1.1.

> [!sim] Deixe o servidor de pé
>
> A revisão pode acontecer às três da manhã. Conta de demonstração vencida e servidor em manutenção são duas recusas evitáveis.

> [!nao] Não conte a novidade só com “correções”
>
> As notas da versão são obrigatórias e lidas. “Agora o lembrete olha a chuva” traz gente de volta; “melhorias gerais”, não.

> [!atencao] Mudar a ficha também passa por revisão
>
> Nome, descrição e capturas só mudam com uma versão nova. O texto promocional muda a qualquer hora: use-o para o que tem pressa.
