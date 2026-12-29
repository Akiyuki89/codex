> [!definicao]
>
> **Recuperar a conta** é entrar sem a prova de costume, porque ela se perdeu. É um caminho necessário, e quem ataca o conhece bem: costuma ser mais fácil **convencer o suporte** do que descobrir uma senha.

> [!analogia] A chave embaixo do vaso
>
> A porta da frente tem três fechaduras. Mas a família deixa uma cópia **embaixo do vaso**, “para emergências”. O bairro inteiro sabe onde fica o vaso. A solução não é proibir emergências, porque um dia alguém **vai** se trancar para fora. É deixar a cópia com a **avó**, que conhece todo mundo e **liga avisando**: “fulano veio buscar a chave”.

```animacao
chave-embaixo-do-vaso-cy
```

## Um link bem feito

Este é o pedido e a conclusão, em um modelo pequeno:

```py recupera.py (trecho)
def pede(email: str, agora: int) -> str:
    if email in CONTAS:
        token = secrets.token_urlsafe(32)
        PEDIDOS[hashlib.sha256(token.encode()).hexdigest()] = {"email": email, "ate": agora + 900}
        CAIXA.append((email, token))
    return "Se houver uma conta com esse e-mail, enviamos as instruções."


def conclui(token: str, agora: int) -> str:
    p = PEDIDOS.pop(hashlib.sha256(token.encode()).hexdigest(), None)
    if p is None or agora > p["ate"]:
        return "link inválido ou vencido"
    c = CONTAS[p["email"]]
    c["sessoes"], c["espera_ate"] = 0, agora + 86400
```

Testamos o que deve funcionar e o que não deve:

| Teste | Resposta |
| --- | --- |
| E-mail que existe | “Se houver uma conta com esse e-mail, enviamos as instruções.” |
| E-mail que não existe | **A mesma frase** |
| Usar o link | Senha trocada, sessões encerradas |
| Usar o link de novo | Link inválido ou vencido |
| Usar depois de uma hora | Link inválido ou vencido |

Cinco decisões aparecem aí:

- O token tem [256 bits sorteados](/conceitos/numeros-aleatorios-de-verdade).
- O banco guarda só o **resumo** dele.
- Vale 15 minutos e **uma** vez.
- Todas as sessões caem.
- Mudanças graves esperam **24 horas**.

O e-mail que existe demora um pouco mais, porque há uma mensagem a enviar. Mande para uma fila, e o tempo fica igual.

## A espera de 24 horas

Se quem recuperou foi um impostor, ele quer trocar o e-mail, o telefone e a conta bancária **já**. A espera dá tempo para a dona ver o aviso:

```text aviso enviado a todos os canais
A sua senha foi trocada hoje, às 14h02.
Foi você? Não precisa fazer nada.
Não foi? Ligue para o ramal 100. Mudanças de cadastro estão
bloqueadas até amanhã, às 14h02.
```

O aviso vai para o e-mail, o celular e o aplicativo. Se só um canal estiver nas mãos erradas, os outros funcionam.

## Quando se perdeu o segundo fator

| Prova | Força |
| --- | --- |
| Outra passkey já cadastrada | Forte. Peça **duas** desde o começo |
| Códigos de reserva impressos | Boa, se usados uma vez |
| Presença na secretaria, com documento | Forte |
| Chamada de vídeo com documento | Média, por causa de imagens falsas |
| Código por SMS | Fraca, melhor do que nada |
| Data de nascimento, nome da mãe | **Nenhuma.** Está nas redes sociais |

O NIST não aceita mais perguntas de segurança como autenticação.

## O roteiro do suporte

Quem atende quer ajudar, e é boa nisso. Dê a ela um roteiro que decide sozinho:

**Perdi o celular e preciso entrar hoje**

```fluxo
Anote o pedido. Não confirme dados à pessoa
Ligue de volta no número do cadastro
Sem resposta? Peça presença, ou a confirmação do gestor
Conta de administrador? Sempre duas pessoas do suporte
Conclua, avise todos os canais e registre
```

E uma frase pronta, que tira o peso das costas dela: “Eu gostaria de resolver agora, mas o sistema só libera depois da ligação de retorno.” Melhor ainda se for **verdade**: o botão não aparece antes.

## O que vigiar

- [ ] Recuperações por hora, e por endereço
- [ ] Recuperação seguida de fator novo e troca de e-mail
- [ ] A mesma pessoa do suporte com muitas redefinições
- [ ] Redefinição de conta de administrador, sempre

> [!nao] Mandar a senha por e-mail
>
> Se o sistema consegue mandar a sua senha, ele a **guarda** de um jeito que dá para ler. Isso contraria tudo em [Hash, sal e senhas](/conceitos/hash-sal-e-senhas). O certo é um link para criar uma nova.

> [!atencao] O e-mail vira a chave mestra
>
> Se tudo se recupera pelo e-mail, quem entra nele entra em tudo. O e-mail merece a proteção mais forte que a pessoa tiver, e as contas mais sensíveis não deveriam depender **só** dele.
