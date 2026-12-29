> [!definicao]
>
> Uma **sessão** é a lembrança de que você já entrou. Ela vive em um **token**, um segredo que o aparelho apresenta a cada pedido. Quem tem o token **é você**, para o sistema. Por isso importam o lugar, a duração e o jeito de cancelar.

> [!analogia] O guarda-volumes da rodoviária
>
> Você deixa a mala e recebe uma **ficha**. Cada vez que abre o armário, o atendente **recolhe a ficha e dá outra**. Um dia, alguém aparece com uma ficha **que já foi recolhida**. Uma das duas pessoas é impostora, e o atendente não sabe qual. Então **tranca o armário** e pede documento às duas.

```animacao
guarda-volumes-cy
```

## Onde guardar

| Lugar | Um script malicioso lê? | Indicado para |
| --- | --- | --- |
| Cookie `HttpOnly; Secure; SameSite` | Não | Sites |
| `localStorage` | **Sim** | Preferências, e nunca tokens |
| Memória da página | Só enquanto aberta | Token de acesso de poucos minutos |
| Cofre do celular, Keychain ou Keystore | Não | Aplicativos |

Para um site com servidor próprio, o desenho mais tranquilo é deixar os tokens **no servidor** e dar ao navegador só um cookie de sessão. Os detalhes do cookie estão em [Cookies e sessões](/conceitos/cookies-e-sessoes).

## Dois tokens, dois prazos

| | Token de acesso | Token de renovação |
| --- | --- | --- |
| Dura | Minutos | Dias |
| Vai a cada pedido | Sim | Não, só para renovar |
| Se vazar | Estrago curto | Estrago longo |

Como o de renovação vale mais, ele é **trocado a cada uso**.

## O alarme da ficha repetida

```py renova.py (trecho)
    def renova(self, token):
        linha = self.tokens.get(hashlib.sha256(token.encode()).hexdigest())
        if linha is None or not self.familias[linha["familia"]]["viva"]:
            return None, "sessão encerrada: entre de novo"
        if linha["usado"]:
            self.familias[linha["familia"]]["viva"] = False
            return None, "ALERTA: token já usado, sessão derrubada"
        linha["usado"] = True
        return self._novo(linha["familia"]), "ok"
```

A **família** são todos os tokens nascidos do mesmo login. Simulamos uma cópia:

```text
Bia renova:         ok
token antigo volta: ALERTA: token já usado, sessão derrubada
Bia, em seguida:    sessão encerrada: entre de novo
sair de tudo:       2 sessões encerradas
```

A Bia precisou entrar de novo. É um incômodo pequeno, e a cópia parou de funcionar no mesmo instante. O alerta vai para o log, com aparelho e endereço.

Repare que o banco guarda o **resumo** do token. Quem ler a tabela não consegue usá-los.

## Revogar

| Como a sessão funciona | Dá para cortar na hora? |
| --- | --- |
| Servidor consulta a cada pedido | Sim |
| [JWT](/conceitos/jwt-usos-e-cuidados) que se confere sozinho | **Não**, até vencer |

Se usa JWT, mantenha-o curto, de 5 a 10 minutos, e corte na renovação. Para ações graves, consulte o servidor mesmo assim.

## O que deve encerrar sessões

- [ ] Trocar a senha encerra **as outras**
- [ ] Trocar ou remover um fator, também
- [ ] Desativar a conta corta tudo, na hora
- [ ] Sem uso por um tempo, a sessão adormece
- [ ] Existe um prazo máximo, mesmo com uso
- [ ] O número da sessão **muda** no login

Para o portal, a escola escolheu 12 horas para famílias e 30 minutos sem uso para quem administra. São exemplos, e a [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) ajuda a pensar nos seus.

## Mostrar à pessoa

```text Onde você está conectada
Notebook, Chrome      Recife, agora
Celular, aplicativo   Recife, ontem às 19h
Computador, Firefox   lugar que você não reconhece?  [Encerrar]
```

Essa tela é uma das melhores ferramentas de detecção que existem. Ninguém conhece os aparelhos da Bia como a Bia.

> [!nao] Sessão eterna para agradar
>
> “Ninguém gosta de fazer login” é verdade. Com passkey, entrar leva dois segundos, e dá para ter prazos razoáveis sem irritar. Uma sessão de um ano transforma qualquer notebook perdido em acesso.

> [!atencao] Duas abas ao mesmo tempo
>
> Se duas abas renovam juntas, a segunda usa um token que **acabou** de ser trocado, e o alarme dispara à toa. Permita uma folga de poucos segundos, ou faça uma aba renovar por todas. Meça quantos alarmes são falsos antes de ignorá-los.
