> [!definicao]
>
> Na **criptografia de ponta a ponta**, a mensagem é fechada no aparelho de quem envia e só abre no de quem recebe. O **serviço** no meio transporta, guarda se preciso, e **não consegue ler**.

> [!analogia] O bilhete que passa pela turma
>
> Lia quer mandar um **bilhete** ao Caio, do outro lado da sala. Ele passa por **cinco colegas**. Escrito no código que só os dois conhecem, todos ajudam a entregar, e ninguém entende. Mas todos sabem que **a Lia escreveu ao Caio, às dez e quinze**. E, se o Caio **traduzir** o bilhete e deixar em cima da carteira, o código não serve de nada.

```animacao
bilhete-pela-turma-cy
```

## Dois tipos de proteção

| | HTTPS | Ponta a ponta |
| --- | --- | --- |
| No caminho | Protegido | Protegido |
| **No servidor** | **Aberto** | Fechado |
| Se o servidor for invadido | Lê-se tudo | Lê-se só quem falou com quem |
| Buscar no histórico, pelo servidor | Funciona | Não funciona |
| Esqueci a senha | O serviço recupera | Pode ser perda definitiva |

Nenhum é “o melhor”. O boletim precisa ser lido pelo portal, então HTTPS e boas permissões resolvem. A conversa da psicóloga da escola com um aluno é outra história.

## Uma chave por mensagem

Os mensageiros modernos não usam uma chave só. A cada mensagem, a chave **anda para a frente**, e a anterior é apagada:

```py conversa.py (trecho)
def passo(corrente: bytes) -> tuple[bytes, bytes]:
    mensagem = hmac.new(corrente, b"mensagem", hashlib.sha256).digest()
    proxima = hmac.new(corrente, b"proxima", hashlib.sha256).digest()
    return proxima, mensagem
```

O [HMAC](/conceitos/hmac-provar-quem-escreveu) só anda em um sentido. Mandamos três mensagens e fingimos que alguém roubou a chave **atual**:

```text
o servidor guarda: ['3770a41d61cc', 'ce3bf7559e91', 'f3a0f08e98e5']
com a chave de hoje, mensagens antigas abertas: 0
```

O passado ficou protegido. Para proteger também o **futuro**, os protocolos de verdade misturam um novo [Diffie-Hellman](/conceitos/diffie-hellman) a cada resposta. O nosso exemplo não faz isso: ele só mostra a ideia. O desenho completo está na [documentação do Signal](https://signal.org/docs/).

## Tem alguém no meio?

**Modelo mental.** É o serviço que entrega a chave pública do Caio à Lia. Se ele entregar **outra**, a Lia fecha a mensagem para a pessoa errada, sem perceber.

**Como se descobre.** Os dois aparelhos calculam um número a partir das duas chaves públicas. Se for igual, não há ninguém no meio:

```text
tela da Lia:  18980 78072 09053 55362
tela do Caio: 18980 78072 09053 55362
com alguém no meio: 29772 61038 71279 83988
```

A comparação precisa ser feita **por outro caminho**: lado a lado, ou por voz com alguém que você reconhece. Quando o aplicativo avisa que o número **mudou**, quase sempre foi troca de celular. Em conversas importantes, pergunte.

## O que não está protegido

| O quê | Por quê |
| --- | --- |
| Quem, quando, quanto | O serviço precisa entregar |
| O backup na nuvem | Só se ele **também** for cifrado com uma chave sua |
| A tela do aparelho | Quem o desbloqueia, lê |
| A notificação | Mostra o texto com a tela bloqueada |
| O que a outra pessoa faz | Ela pode fotografar ou denunciar |

## Vou pôr no meu sistema?

- [ ] Sei dizer **de quem** quero esconder. Se a resposta não inclui o próprio servidor, HTTPS basta
- [ ] Aceito não conseguir recuperar o conteúdo
- [ ] Tenho um plano para troca de aparelho e para vários aparelhos
- [ ] Combinei como tratar denúncias de abuso sem ler tudo
- [ ] Vou usar um protocolo pronto, como o do Signal, ou o MLS para grupos

> [!nao] Chamar HTTPS de ponta a ponta
>
> O cadeado protege até o **servidor**. Se a empresa consegue mostrar a sua mensagem no painel dela, não é de ponta a ponta. Escrever isso no site é propaganda enganosa.

> [!atencao] Página da web entregue pelo próprio serviço
>
> Se o código que cifra vem do servidor **a cada visita**, o servidor pode entregar outro código amanhã. A proteção de um aplicativo instalado e assinado é mais forte. Conte isso a quem depende dela.
