> [!definicao]
>
> O **PCI DSS** é o padrão de segurança das bandeiras de cartão. É obrigação de **contrato**, e não lei. A versão vigente é a **4.0.1**, de 2024. Ele vale para qualquer um que guarde, processe ou transmita dados de cartão, ou que possa afetar a segurança deles.

> [!analogia] Segurar a aliança dos outros
>
> Um desconhecido pede que você guarde a aliança dele no bolso “só um minutinho”. Agora você precisa de bolso com zíper, testemunha e seguro. Muito melhor é apontar o **cofre do hotel** e deixar que ele mesmo a coloque lá. Se nunca esteve com você, não pode sumir de você.

```animacao
alianca-dos-outros
```

## Quatro jeitos de cobrar

| Jeito | O número passa por você? | Trabalho |
| --- | --- | --- |
| enviar a pessoa para a página do provedor | não | pequeno |
| quadro do provedor dentro da sua página (*iframe*) | não, mas a sua página pode ser adulterada | pequeno a médio |
| formulário seu, enviado direto ao provedor | a sua página o vê | médio |
| formulário e servidor seus | sim | enorme |

Para quase todo mundo, a resposta certa é a primeira ou a segunda. **Pix** não é cartão: não entra aqui, e tem as próprias regras.

## O que nunca se guarda

| Dado | Depois da compra |
| --- | --- |
| número completo | só se houver motivo, e ilegível (cifrado, com chave separada) |
| nome e validade | pode, protegidos junto do número |
| **código de segurança** (os 3 dígitos) | **nunca**, nem cifrado |
| senha, conteúdo da tarja ou do chip | **nunca** |

Para cobrar de novo, o provedor devolve um **token**: um apelido que só serve entre vocês. Vazou? Não compra nada em outro lugar.

## O questionário

Os menores comprovam com um **questionário** (*SAQ*). O **SAQ A** é o mais curto, para quem entrega tudo a um provedor validado. Curto não quer dizer vazio: ainda há senhas, atualização, controle do provedor e varredura externa trimestral, conforme o caso.

Um ponto confunde muita gente. Quem usa o **quadro dentro da página** precisa confirmar que o site não é suscetível a scripts que ataquem a cobrança. Um programa de terceiros na sua página (um contador de visitas, por exemplo) pode ser alterado e copiar o que a pessoa digita. Esse golpe tem nome: *skimming* digital. As defesas são poucas peças, [CSP](/conceitos/cabecalhos-de-seguranca) e vigilância de mudanças.

Na dúvida sobre qual questionário é o seu, quem decide é o **banco ou a credenciadora**. Pergunte por escrito.

## Cartão onde não devia

O dado de cartão escorre: a mãe manda o número pelo atendimento, alguém anota na planilha, o registro de erro grava o formulário. Dá para procurar. Todo número de cartão obedece a uma conta de verificação, a de **Luhn**, que descarta quase todos os falsos:

```text registro.txt
2026-12-30 10:01 pedido=20261230000041 valor=1850 forma=pix
2026-12-30 10:02 erro formulario corpo="nome=Rosa&cartao=4111 1111 1111 1111&cvv=123"
2026-12-30 10:05 atendimento "oi, meu cartão é 5555-5555-5555-4444, pode cobrar?"
2026-12-30 10:09 rastreio 4111111111111112 entregue
```

(São números de **teste**, publicados pelas próprias bandeiras.)

```py procura.py
import re

def luhn(numero):
    soma = 0
    for i, d in enumerate(reversed(numero)):
        n = int(d) * (2 if i % 2 else 1)
        soma += n - 9 if n > 9 else n
    return soma % 10 == 0

for n, linha in enumerate(open("registro.txt"), 1):
    for achado in re.finditer(r"\b\d(?:[ -]?\d){12,18}\b", linha):
        numero = re.sub(r"\D", "", achado[0])
        if luhn(numero):
            print(f"linha {n}: cartão {numero[:6]}…{numero[-4:]}")
    if re.search(r"cvv=\d", linha):
        print(f"linha {n}: CÓDIGO DE SEGURANÇA gravado")
```

O resultado:

```text saída
linha 2: cartão 411111…1111
linha 2: CÓDIGO DE SEGURANÇA gravado
linha 3: cartão 555555…4444
```

O pedido e o rastreio, tão compridos quanto um cartão, ficaram de fora. E o programa mostra só os seis primeiros e os quatro últimos dígitos: a ferramenta não pode virar outro vazamento.

Achou? Apague, conserte a origem e descubra há quanto tempo acontecia.

## Os doze assuntos

Para quem encosta no número, são 12 requisitos. Todos já apareceram neste curso: rede separada, configuração segura, dados cifrados guardados e em trânsito, defesa contra malware, sistemas atualizados, acesso mínimo, identidade própria, controle físico, registros, testes e política escrita.

- [ ] O número do cartão **não** passa pelos nossos sistemas
- [ ] Provedor com comprovante de conformidade em dia
- [ ] Poucos scripts de terceiros na página de cobrança, e vigiados
- [ ] Procura mensal por cartões em registros e planilhas
- [ ] Atendimento sabe recusar cartão por mensagem
- [ ] Questionário entregue no prazo

> [!nao] “O provedor é certificado, estou livre”
>
> Ele cuida da parte dele. Se a **sua** página for alterada para mostrar um formulário falso antes do dele, o número vai embora sem passar pelo provedor.

> [!atencao] Diminua antes de proteger
>
> Cada lugar que deixa de ver o cartão sai da lista de obrigações. Uma tarde mudando o jeito de cobrar vale mais que seis meses de controles.

## Fontes

- [Biblioteca de documentos do PCI SSC](https://www.pcisecuritystandards.org/document_library/)
