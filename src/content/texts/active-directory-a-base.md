> [!definicao]
>
> O **Active Directory** (AD) é a lista central de uma rede Windows. Ele guarda pessoas, computadores, grupos e regras. Com ele, a Ana usa **uma** conta para entrar em qualquer computador da empresa. O servidor que guarda essa lista e confere as senhas chama-se **controlador de domínio**.

> [!analogia] A secretaria da rede de escolas
>
> Uma rede tem trinta escolas. Em vez de cada portão ter a sua lista de alunos, há **uma secretaria** central. O porteiro liga: “a Ana é nossa?”. A secretaria confirma e diz a turma. Mudou de turma? Muda em **um** lugar, e os trinta portões já sabem. É uma maravilha de organização. E é por isso que o arquivo da secretaria precisa da melhor fechadura da rede: quem escreve nele se matricula em qualquer escola.

```animacao
secretaria-central-cy
```

## As palavras

| Palavra | O que é |
| --- | --- |
| **Domínio** | O grupo de máquinas e pessoas que usam a mesma lista, como `loja.local` |
| **Controlador de domínio** (DC) | O servidor que guarda a lista. Deve haver pelo menos dois |
| **OU** | Unidade organizacional: uma pasta dentro da lista, como “Lojas” ou “Servidores” |
| **GPO** | Política de grupo: regras aplicadas a todas as máquinas de uma OU |
| **Floresta** | Um ou mais domínios que nasceram juntos. É a fronteira real de confiança |

## O que acontece quando a Ana entra

```fluxo
A Ana digita a senha no computador do balcão
O computador prova ao controlador de domínio que ela sabe a senha
O controlador entrega um bilhete com validade
A Ana abre a pasta da rede: o computador mostra um bilhete, e não a senha
A GPO já pôs a tela de bloqueio, o firewall e o fundo da empresa
```

Esse sistema de bilhetes chama-se **Kerberos**. Existe um método mais antigo, o **NTLM**, que continua por compatibilidade. A Microsoft recomenda o Kerberos e declarou o NTLM **obsoleto** em 2024. A versão 1 dele já saiu do Windows 11 24H2 e do Windows Server 2025.

## Por que ele é o alvo

Todas as máquinas obedecem ao controlador de domínio. Uma GPO instala programas em mil computadores. Isso é ótimo para a equipe de suporte, e é exatamente o que faz uma invasão pequena virar a empresa inteira parada.

O caminho costuma ser simples: alguém domina **um** computador comum. Nele, um administrador do domínio entrou semana passada para arrumar a impressora, e a passagem dele deixou rastros que podem ser aproveitados. Pronto.

## Os primeiros cuidados

1. **O administrador do domínio só entra em controlador de domínio.** Nunca no computador do balcão. Para arrumar a impressora, usa-se outra conta, com menos poder. A ideia se chama **camadas**: a conta de uma camada não desce para a outra.
2. **Pouca gente no grupo.** O grupo *Domain Admins* de uma empresa média cabe em uma mão.
3. **LAPS.** Se todas as máquinas têm a mesma senha de administrador local, descobrir uma é descobrir todas. O **Windows LAPS**, já incluído no Windows, sorteia uma senha para cada máquina, troca de tempos em tempos e guarda no AD.
4. **Credential Guard.** Guarda os segredos de login em uma área isolada pelo próprio processador, longe do alcance de programas, até dos que rodam como administrador.
5. **Grupo Protected Users** para as contas importantes. Ele impede que o Windows guarde cópias reaproveitáveis das credenciais. Teste antes: contas de serviço não podem entrar nele.
6. **Cópia de segurança do controlador**, guardada **fora** do domínio, com um ensaio de volta.

## O que vigiar

Os eventos moram nos controladores, em *Segurança*:

| Número | O que é |
| --- | --- |
| 4728 e 4756 | Alguém entrou em um grupo do domínio. É o de administradores? |
| 4740 | Conta bloqueada por erros |
| 4771 | Falha na primeira etapa do Kerberos, quase sempre senha errada |
| 4768 e 4769 | Pedidos de bilhete. O volume normal você precisa conhecer antes |

Um alerta que toda empresa deveria ter: **mudança no grupo Domain Admins avisa duas pessoas na mesma hora**.

> [!nao] Usar o controlador para mais uma coisinha
>
> Site, impressora, sistema de ponto: cada programa a mais no controlador é uma porta a mais para o cofre. Ele deve fazer só o trabalho dele.

> [!atencao] AD e Entra ID são coisas diferentes
>
> O **Entra ID** é o serviço de identidade da Microsoft na **nuvem**, usado pelo Microsoft 365. O nome antigo, Azure Active Directory, confundia. Muitas empresas têm os dois ligados, e nesse caso um problema em um pode passar para o outro.
