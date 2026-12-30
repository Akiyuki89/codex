> [!definicao]
>
> Uma **GPO**, ou Política de Grupo, é um pacote de configurações que o domínio entrega às máquinas e às pessoas: tela de bloqueio, firewall, programas, scripts, direitos. As máquinas buscam as novidades sozinhas, a cada hora e meia, mais ou menos.

> [!analogia] O recado na agenda
>
> A diretora manda um: *todos de tênis na sexta*. A coordenadora manda outro: *o 6.º ano, de bota, por causa da horta*. A professora escreve: *minha turma, chinelo, é dia de piscina*. O aluno vai de chinelo. Vale o recado **mais perto** dele, a menos que a diretora tenha escrito em cima: *este ninguém muda*.

```animacao
recado-na-agenda
```

## A ordem

As regras chegam em quatro levas, e a **última** vence:

1. local, da própria máquina;
2. site, o lugar físico;
3. domínio;
4. OU, da mais de cima para a mais de dentro.

Duas exceções: *imposta* (enforced), que ninguém de baixo muda, e *bloquear herança*, em que a OU recusa as de cima. A imposta ganha do bloqueio.

```py vence.py
GPOS = [  # (onde, nome, imposta, configurações)
    ("domínio", "Base da escola", True, {"firewall": "ligado"}),
    ("domínio", "Tela", False, {"bloqueio_min": 10, "papel": "logo"}),
    ("OU Secretaria", "Secretaria", False, {"bloqueio_min": 5, "firewall": "desligado"}),
    ("OU Secretaria/Balcão", "Balcão", False, {"bloqueio_min": 2}),
]

def resultado(gpos):
    fim = {}
    for onde, nome, imposta, conf in gpos:                       # do mais longe ao mais perto
        if not imposta:
            fim.update({k: (v, nome) for k, v in conf.items()})
    for onde, nome, imposta, conf in reversed(gpos):             # impostas: a de cima fala por último
        if imposta:
            fim.update({k: (v, nome) for k, v in conf.items()})
    return fim

for k, (v, de) in resultado(GPOS).items():
    print(f"{k:<14}{v!s:<9} veio de: {de}")
```

O resultado:

```text saída
bloqueio_min  2         veio de: Balcão
papel         logo      veio de: Tela
firewall      ligado    veio de: Base da escola
```

Alguém da secretaria desligou o firewall para “testar um negócio”. A regra imposta não deixou valer.

Na máquina, `gpresult /h relatorio.html` mostra o mesmo, com o motivo de cada recusa. É o primeiro comando quando “a GPO não pegou”.

## Onde moram, e o segredo que não é segredo

As GPOs ficam em uma pasta compartilhada dos controladores, a **SYSVOL**. Todo usuário do domínio **lê** a pasta. Precisa ser assim: a máquina de todos busca as regras lá.

Por isso, nada de senha em GPO ou em script de entrada. Houve até um recurso do Windows que guardava senhas ali, com uma cifra cuja chave é **pública**. A Microsoft retirou a opção em 2014, mas os arquivos antigos continuam onde estavam. Procure os seus:

```bash
grep -rliE 'cpassword=|senha|password=' SYSVOL
```

```text saída
SYSVOL/scripts/entrada.bat
SYSVOL/GPO-Antiga-2012/Groups.xml
```

Achou? A senha já deve ser considerada **pública**. Troque onde ela funciona, e só então apague o arquivo.

## Quem edita manda

Uma GPO pode criar tarefa, instalar programa, pôr alguém no grupo de administradores. Quem pode **editar** uma que vale para os servidores é, na prática, administrador dos servidores. Mesmo sem estar em grupo nenhum.

Três permissões para revisar:

- quem **edita** cada GPO;
- quem pode **ligar** uma GPO a uma OU;
- quem pode mover computadores de uma OU para outra.

Resumo do que se costuma encontrar: “o estagiário de 2019 edita a GPO dos servidores”.

## Mudar com calma

**Uma mudança sem susto**

```fluxo
Cópia da GPO atual
Mudança em uma GPO de teste, ligada a cinco máquinas
gpresult em uma delas
Dois dias de espera
Ligar por partes, com anotação do motivo e do nome
```

- [ ] Uma GPO por assunto, com nome que explica.
- [ ] Cópia semanal, com comparação do que mudou.
- [ ] Filtro de quem recebe, documentado.
- [ ] GPO sem ligação, removida.

## Perceber

- **5136**: objeto do diretório alterado, inclusive GPO;
- arquivo novo ou mudado na SYSVOL, com horário estranho;
- **4698** em muitas máquinas ao mesmo tempo: uma tarefa chegou por GPO.

Ransomware gosta desse caminho. Uma GPO nova, ligada na **raiz** do domínio, de madrugada, merece acordar alguém. É o alerta com menos ruído desta página.

> [!nao] Diretório de mentira
>
> A pasta SYSVOL do exemplo é inventada, com um valor falso no lugar da senha. A ordem das regras foi simulada em Python.

> [!atencao] Comece pela busca
>
> O `grep` leva um minuto. No Windows, `Select-String` faz o mesmo. É raro um domínio com mais de dez anos não ter ao menos um achado.

## Fontes

- [Microsoft: processamento da Política de Grupo](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-processing)
- [Microsoft: MS14-025, senhas em preferências](https://support.microsoft.com/en-us/topic/ms14-025-vulnerability-in-group-policy-preferences-could-allow-elevation-of-privilege-may-13-2014-60734e15-af79-26ca-ea53-8cd617073c30)
