> [!definicao]
>
> **Autenticação de vários fatores**, ou **MFA**, pede provas de **tipos diferentes**: algo que você **sabe** (senha), algo que você **tem** (celular, chave) ou algo que você **é** (digital). Uma **passkey**, chave de acesso, troca a senha por uma chave guardada no aparelho, que só funciona no site verdadeiro.

> [!analogia] O cachorro que conhece o dono
>
> Um impostor veste a roupa do dono, imita a voz e até sabe a **palavra combinada**. O porteiro cai. O **cachorro**, não: ele cheira, e o cheiro não bate. Ninguém consegue convencê-lo por telefone, nem com pressa, nem com uma boa história. Ele não está sendo esperto. Ele simplesmente **só reconhece uma pessoa**.

```animacao
cachorro-que-conhece-cy
```

## Dois do mesmo tipo contam como um

Senha mais “nome da primeira professora” são **duas coisas que você sabe**. Quem engana para obter uma, obtém a outra. Senha mais a digital, ou mais uma chave física, são dois tipos.

## Nem todo segundo fator é igual

| Fator | Protege de senha vazada | Protege de site falso | Observação |
| --- | --- | --- | --- |
| Código por SMS | Sim | **Não** | O número pode ser transferido por fraude na operadora |
| Aplicativo de código (TOTP) | Sim | **Não** | Funciona sem sinal |
| Aviso de “aprovar?” | Sim | **Não** | A pessoa aprova por cansaço; prefira o que pede para digitar um número |
| Passkey no celular ou computador | Sim | **Sim** | Desbloqueia com digital, rosto ou PIN |
| Chave física de segurança | Sim | **Sim** | Boa para administradores |

A terceira coluna decide. O [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) é direto: métodos em que a pessoa **digita** o código à mão não contam como resistentes a phishing, porque o código não fica preso ao site em que foi digitado.

Isso não é motivo para desligar o SMS de quem não tem outra opção. Ele ainda barra quem só tem a senha.

## Por que a passkey não cai no site falso

No cadastro, o aparelho cria **duas chaves**. A pública vai para o portal. A privada **fica com você**.

**Entrar com passkey**

```fluxo
O portal manda um desafio: um número sorteado
O navegador confere o endereço do site
O aparelho pede a sua digital ou PIN
A chave privada assina o desafio
O portal confere com a chave pública
```

O segundo passo é o segredo. A chave foi criada para `portal.example`. Em `portal-example.outro.example`, o navegador **nem oferece**. Não depende de a pessoa perceber a diferença, em um dia corrido, na tela pequena.

E, se o banco do portal vazar, saem chaves **públicas**, que não servem para entrar.

## O plano da escola

| Quem | O que usar | Até quando |
| --- | --- | --- |
| Administração do sistema | Duas chaves físicas por pessoa | Já |
| Secretaria e professores | Passkey | Este bimestre |
| Famílias e alunos | Passkey oferecida, código como opção | Durante o ano |

São duas chaves por administrador porque uma vai cair na piscina.

## A porta dos fundos

**Modelo mental.** Quem não consegue passar pela frente liga para a secretaria e diz que perdeu o celular. Se a recuperação pede só a data de nascimento, **ela** é o login de verdade.

**Como aparece.** Troca de fator seguida, em minutos, de acesso por um aparelho novo.

**Como corrigir.**

- [ ] Recuperação exige uma prova forte: outra passkey, presença ou documento conferido
- [ ] A pessoa recebe aviso em **todos** os canais quando um fator muda
- [ ] Ações graves ficam bloqueadas por um tempo depois da recuperação
- [ ] Códigos de reserva são de uso único

> [!nao] Repassar o código a quem ligou
>
> Nenhuma escola, banco ou suporte precisa do seu código. Quem pede está tentando **entrar agora**. Desligue e ligue você, para o número que já conhece.

> [!atencao] MFA protege a entrada, e não a sessão
>
> Depois do login, o que vale é o [cookie de sessão](/conceitos/cookies-e-sessoes). Um programa malicioso no computador pode copiá-lo, com MFA e tudo. Por isso, sessão curta para quem administra, e nova confirmação antes de ações graves.
