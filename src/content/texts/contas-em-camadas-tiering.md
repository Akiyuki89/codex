> [!definicao]
>
> **Contas em camadas** é dividir a rede por **poder** e proibir que uma conta de uma camada entre em máquinas de uma camada mais baixa. Assim, a prova de quem manda no domínio nunca fica em um computador comum.

> [!analogia] O avental da cirurgiã
>
> No centro cirúrgico, um avental. Na enfermaria, outro. Na cantina, nenhum dos dois. Ninguém acha que a doutora é suja. O problema é o que vem **grudado** no pano. E a porta não confia na memória dela: há um cesto antes, e um aviso, e alguém que olha.

```animacao
avental-da-cirurgia
```

## As camadas

| Camada | O que tem | Quem administra |
| --- | --- | --- |
| **0** | controladores, AD CS, sincronia com a nuvem, hipervisor e cópias dos controladores | muito poucas pessoas |
| **1** | servidores e bancos | equipe de servidores |
| **2** | estações, impressoras | suporte |

O que define a camada não é a importância para o negócio. É a pergunta: *quem controla isto controla o domínio?* Se sim, é zero. Por isso o servidor de cópias está lá, e o sistema de notas não.

## A regra

- conta da camada 0 entra **só** na camada 0;
- conta da camada 1, só na 1;
- ninguém usa conta administrativa para e-mail ou navegação.

A Eva passa a ter três contas: `eva` para o dia, `eva-srv` para servidores, `eva-adm` para o domínio. Parece exagero até a primeira estação infectada.

## Impor

Pedir não funciona. Às três da tarde, com a fila de chamados cheia, a pessoa usa a conta que abre tudo. Use GPO nas máquinas das camadas 1 e 2, **negando** à camada 0:

- acesso pela rede;
- entrada local;
- entrada pela Área de Trabalho Remota;
- entrada como serviço e como tarefa.

```py regra.py
CAMADA_CONTA = {"eva-adm": 0, "eva-srv": 1, "leo-srv": 1, "leo-sup": 2, "eva": 9, "svc-antivirus": 0}
CAMADA_MAQ = {"DC-01": 0, "SYNC-01": 0, "ARQ-01": 1, "BD-01": 1, "SEC-02": 2, "LAB-07": 2}

def avalia(conta, maq):
    c, m = CAMADA_CONTA[conta], CAMADA_MAQ[maq]
    if c == 9:
        return "pessoa comum: sem administração"
    return "permitido" if c == m else "NEGAR: a prova desceria" if c < m else "NEGAR: subiria de camada"

for conta, maq in [("eva-adm", "DC-01"), ("eva-adm", "SEC-02"), ("leo-sup", "SEC-02"), ("leo-sup", "BD-01"), ("svc-antivirus", "LAB-07")]:
    print(f"{conta:<14}-> {maq:<8}{avalia(conta, maq)}")
```

O resultado:

```text saída
eva-adm       -> DC-01   permitido
eva-adm       -> SEC-02  NEGAR: a prova desceria
leo-sup       -> SEC-02  permitido
leo-sup       -> BD-01   NEGAR: subiria de camada
svc-antivirus -> LAB-07  NEGAR: a prova desceria
```

O último caso aparece em quase toda rede: **uma** conta de serviço do antivírus, administradora do domínio, que entra em todas as máquinas. É a regra quebrada mil vezes por dia, em silêncio. Separe: uma conta por camada, ou o agente rodando com a conta do próprio sistema.

Para ir além, há as **políticas de autenticação** do AD, que dizem ao próprio controlador: “esta conta só recebe passe se pedir de tal máquina”.

## De onde se administra

A conta limpa em uma máquina suja não adianta. A camada 0 pede uma **estação de administração** (PAW):

- [ ] só para isso, sem e-mail nem navegação livre;
- [ ] disco cifrado, [controle de programas](/conceitos/fechar-os-caminhos-no-windows);
- [ ] MFA para entrar;
- [ ] guardada como se fosse um controlador.

E o caminho inverso é errado: usar o computador do dia para abrir uma máquina virtual “segura”. Quem controla o de fora vê a tela de dentro. O certo é o contrário: a estação limpa por fora, o dia a dia dentro.

## Escola pequena, versão curta

Duas pessoas cuidam de tudo? Faça isto:

1. contas separadas para o domínio, negadas em todas as estações;
2. um notebook antigo, reinstalado, só para administrar o domínio;
3. LAPS nas estações.

É um dia de trabalho e resolve a maior parte.

## Implantar

**Sem parar a escola**

```fluxo
Listar quem entra onde, por um mês
Criar as contas novas e a estação limpa
Negar a camada 0 nas estações, primeiro em dez
Negar em todas
Fazer o mesmo com os servidores
Tirar as contas antigas dos grupos
```

O primeiro passo usa o exame de [credenciais na memória](/conceitos/credenciais-na-memoria-e-como-protege-las), que cruza conta e máquina.

Guarde uma conta de **emergência** da camada 0, em envelope, com alerta de uso. Sem ela, um erro na GPO tranca todos do lado de fora.

## Medir

- quantas entradas de camada 0 em máquina comum, por semana. A meta é **zero**, e cada uma é conversada sem bronca;
- quantas pessoas têm conta de camada 0;
- quantos serviços cruzam camadas.

- [ ] Lista da camada 0 escrita, com o que ninguém lembra: cópia, hipervisor, sincronia.
- [ ] Negação por GPO, testada com uma tentativa de verdade.
- [ ] Alerta quando a negação dispara.

> [!nao] Regra simulada
>
> As contas e máquinas são inventadas, e a avaliação rodou em Python. As GPOs não foram aplicadas aqui.

> [!atencao] Conte uma história
>
> Para convencer a equipe, conte a da impressora: a conta do domínio entrou em uma estação por cinco minutos, e isso bastou. Regra com motivo se cumpre.

## Fontes

- [Microsoft: modelo de acesso corporativo](https://learn.microsoft.com/en-us/security/privileged-access-workstations/privileged-access-access-model)
- [Microsoft: políticas e silos de autenticação](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/authentication-policies-and-authentication-policy-silos)
