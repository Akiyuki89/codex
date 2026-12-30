> [!definicao]
>
> **Recuperar um domínio** é devolver à organização uma lista de identidades em que se possa **confiar** de novo, depois que alguém teve controle total sobre ela. É diferente de restaurar um servidor: a cópia mais recente pode incluir o invasor.

> [!analogia] O livro de matrículas depois da enchente
>
> A água estragou o livro da secretaria. Há uma cópia de sexta. Só que alguém descobre: desde **quarta** havia nomes escritos com outra letra. Usar a de sexta é trazer os falsos junto. Usar a de terça é perder dois dias, e refazê-los à mão, com as fichas. Ninguém gosta. É a certa.

```animacao
livro-da-enchente
```

## Quando é este o caso

- chave `krbtgt` ou arquivo de contas copiado;
- controlador ou autoridade de certificados controlados por outra pessoa;
- replicação por quem não devia;
- ransomware nos controladores.

Um administrador comum com a senha vazada **não** é este caso. Meça antes de parar a escola.

## Limpar ou refazer?

```ramos
A decisão
Prova de que ninguém passou da camada 1 -> limpar e trocar as chaves
Controle total por poucas horas, bem registrado -> restaurar de antes, trocar tudo
Controle por semanas, registro ruim -> floresta nova, migrar pessoas e dados
```

O terceiro é caro e honesto. Quem mandou no domínio por dois meses teve tempo de deixar permissões que nenhuma busca acha com certeza.

## A ordem

O roteiro da Microsoft para recuperação de floresta, resumido:

**A volta**

```fluxo
Isolar tudo: nenhum controlador antigo na rede
Restaurar UM controlador por domínio, em rede separada
Limpar o cadastro dos outros controladores
Trocar krbtgt, administradores, confianças e contas de máquina
Procurar permissões e contas estranhas
Subir controladores novos, do zero
Devolver os serviços, por prioridade
```

Se **um** controlador antigo voltar à rede, ele replica o problema de volta. É o erro mais caro desta lista.

## As voltas em círculo

Planos falham por dependência. Escreva cada peça e do que ela precisa:

```py ordem.py
from graphlib import CycleError, TopologicalSorter

PLANO = {
    "controlador": ["hipervisor", "cópia", "DNS"],
    "DNS": ["controlador"],
    "cópia": ["senha do cofre"],
    "senha do cofre": ["servidor do cofre"],
    "servidor do cofre": ["controlador"],
    "hipervisor": [],
    "portal": ["controlador", "banco"],
    "banco": ["controlador"],
}

def tenta(plano):
    try:
        return "ordem: " + " > ".join(TopologicalSorter(plano).static_order())
    except CycleError as e:
        return "TRAVA: " + " precisa de ".join(reversed(e.args[1]))

print(tenta(PLANO))
PLANO["DNS"] = []                                    # o controlador restaurado traz o DNS consigo
print(tenta(PLANO))
PLANO["senha do cofre"] = ["envelope na sala da Marta"]
print(tenta(PLANO))
```

O resultado:

```text saída
TRAVA: controlador precisa de DNS precisa de controlador
TRAVA: controlador precisa de cópia precisa de senha do cofre precisa de servidor do cofre precisa de controlador
ordem: hipervisor > DNS > envelope na sala da Marta > senha do cofre > cópia > controlador > servidor do cofre > banco > portal
```

O primeiro ciclo era só um engano no desenho: em muitos domínios, o DNS mora no próprio controlador. O segundo era real. A senha da cópia estava no cofre, e o cofre pede a conta do domínio. Uma folha de papel resolve.

Procure os seus: a VPN autentica no domínio? O telefone também? O **plano** está na pasta da rede?

## A cópia que serve

- [ ] Cópia do **estado do sistema** de um controlador por domínio, todo dia.
- [ ] Ao menos uma **fora do domínio**: outro usuário, outra senha, sem ligação permanente.
- [ ] Guarda longa o bastante para voltar **antes** da invasão. Uma semana é pouco.
- [ ] Prazo: cópia mais velha que o prazo de lápide do AD (180 dias, no padrão atual) não serve.
- [ ] Senha do modo de restauração (DSRM) conhecida e guardada em papel.

Uma foto da máquina virtual não substitui a cópia própria do AD.

## O que trocar

| Item | Observação |
| --- | --- |
| `krbtgt`, de cada domínio | duas vezes, [com intervalo](/conceitos/dcsync-e-golden-ticket-o-dominio-perdido) |
| contas poderosas | recriar é melhor que trocar |
| contas de serviço | combine com cada sistema |
| todas as pessoas | no próximo acesso, com MFA registrado de novo |
| contas dos controladores e confianças | fáceis de esquecer |
| certificados | revogar. Se a chave da autoridade saiu, autoridade nova |
| conta de sincronia com a nuvem | e revisar o Entra ID |

E as permissões: compare com um retrato de antes. Quem faz o [mapa de caminhos](/conceitos/ver-os-caminhos-com-bloodhound) todo mês tem esse retrato.

## Enquanto isso, a escola

Dias, e às vezes semanas. Decida antes com a direção:

- como dar aula, receber na secretaria e pagar a folha sem o domínio;
- quem avisa famílias e a [ANPD](/conceitos/comunicar-a-anpd), se houver dados pessoais;
- por qual canal a equipe conversa. E-mail e chat podem estar **ouvidos**.

## Ensaiar

Uma vez por ano, em rede isolada: restaurar um controlador da cópia, entrar com uma conta, medir o tempo. Quase todo ensaio descobre uma senha que ninguém tem.

- [ ] Plano impresso, com telefones.
- [ ] Mídia de instalação e chaves de licença fora da rede.
- [ ] Último ensaio com data e duração.
- [ ] Ajuda externa com contrato **já** assinado.

Depois da volta, o domínio não deve ser o de antes. As [camadas](/conceitos/contas-em-camadas-tiering), o LAPS e os alertas entram **no mesmo dia**. Quem entrou uma vez conhece o caminho.

> [!nao] Um plano de papel
>
> Nenhum domínio foi restaurado. A ordem vem do guia da Microsoft, resumida: use o original no dia. A análise de dependências é um exemplo inventado.

> [!atencao] Uma pergunta para amanhã
>
> “Se todos os controladores sumissem agora, qual é o primeiro telefonema?” Se duas pessoas da equipe derem respostas diferentes, comece por aí.

## Fontes

- [Microsoft: guia de recuperação da floresta](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-guide)
- [Microsoft: planejar para o comprometimento](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/planning-for-compromise)
