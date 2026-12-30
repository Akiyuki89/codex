> [!definicao]
>
> **Responsabilidade compartilhada** é a divisão do trabalho de segurança entre você e o provedor de nuvem. O provedor protege prédio, máquinas e rede física. Você protege contas, dados e configurações. O meio da lista depende do serviço contratado.

> [!analogia] A lavanderia do prédio
>
> O síndico garante água, luz e máquina funcionando. O sabão é seu. Separar as roupas, também. Se a camisa branca saiu rosa, não adianta bater na porta dele. Mas, se a máquina inundou o corredor, não é você quem compra o rodo.

```animacao
lavanderia-do-predio
```

## A tabela

| Quem cuida de | Máquina virtual | Banco gerenciado | Função | Programa pronto |
| --- | --- | --- | --- | --- |
| prédio e máquinas | provedor | provedor | provedor | provedor |
| sistema operacional | **você** | provedor | provedor | provedor |
| versão do programa | **você** | combinam a data | **você**, no seu código | provedor |
| regra de rede | **você** | **você** | **você** | quase não há |
| quem entra | **você** | **você** | **você** | **você** |
| os dados | **você** | **você** | **você** | **você** |

As duas últimas linhas não mudam nunca. Em e-mail contratado, planilha na nuvem, banco, máquina: quem entra e o que está lá dentro é com você.

## Mitos que custam caro

- **“O provedor faz cópia.”** Ele garante que o disco **dele** não perde o arquivo. Se você apagar, apagou. Se um ladrão cifrar, está cifrado, com a mesma durabilidade.
- **“É gerenciado, então atualiza sozinho.”** Muitos bancos atualizam versões pequenas em uma janela que **você** escolhe, e pedem ação para as grandes.
- **“Tem certificação.”** O selo cobre a parte do provedor. A sua parte entra na **sua** auditoria.
- **“Vem seguro de fábrica.”** Vem melhor que há dez anos. Alguém pode ter desligado.

## Achar as linhas sem dono

A escola usa cinco serviços. Para cada um, há tarefas do lado de cá:

```py donos.py
MEU = {
    "máquina": ["sistema", "rede", "acesso", "cópia", "registro"],
    "banco": ["versão grande", "rede", "acesso", "cópia", "registro"],
    "arquivos": ["acesso", "exposição", "cópia", "registro"],
    "função": ["bibliotecas", "acesso", "registro"],
    "programa pronto": ["acesso", "exportar dados", "registro"],
}
USAMOS = {"portal-vm": "máquina", "notas-bd": "banco", "fotos": "arquivos", "avisos": "função", "e-mail": "programa pronto"}
DONO = {("portal-vm", "sistema"): "Eva", ("portal-vm", "rede"): "Eva", ("portal-vm", "acesso"): "Eva", ("portal-vm", "cópia"): "Leo",
        ("notas-bd", "rede"): "Eva", ("notas-bd", "acesso"): "Eva", ("notas-bd", "cópia"): "provedor",
        ("fotos", "acesso"): "Lia", ("avisos", "acesso"): "Eva", ("e-mail", "acesso"): "Lia"}
total = sem = 0
for s, tipo in USAMOS.items():
    falta = [t for t in MEU[tipo] if (s, t) not in DONO]
    engano = [t for t in MEU[tipo] if DONO.get((s, t)) == "provedor"]
    total += len(MEU[tipo])
    sem += len(falta) + len(engano)
    print(f"{s:<11}sem dono: {', '.join(falta) or '-'}" + (f"   |  ENGANO: {engano[0]} não é do provedor" if engano else ""))
print(f"{sem} de {total} tarefas sem alguém da escola")
```

O resultado:

```text saída
portal-vm  sem dono: registro
notas-bd   sem dono: versão grande, registro   |  ENGANO: cópia não é do provedor
fotos      sem dono: exposição, cópia, registro
avisos     sem dono: bibliotecas, registro
e-mail     sem dono: exportar dados, registro
11 de 20 tarefas sem alguém da escola
```

Mais da metade. E observe a coluna que se repete: **registro**. Ninguém decidiu guardar o histórico de nada. No dia do incidente, é a primeira coisa que vão pedir.

## Transformar em tarefa

**De linha vazia a hábito**

```fluxo
Escrever a tarefa: “conferir atualização do banco”
Dar um nome de pessoa, e um substituto
Marcar a frequência
Automatizar a conferência, se der
Rever quando um serviço novo entrar
```

O último passo é o que se perde. Alguém contrata um formulário on-line, com nomes de alunos, e a tabela não fica sabendo.

## O terceiro na conta

Muitas escolas têm um parceiro que administra a nuvem. Aí são **três** colunas. Pergunte por escrito:

- [ ] quem atualiza, e em quantos dias?
- [ ] quem recebe o alerta à noite?
- [ ] quem consegue apagar tudo? Com qual conta?
- [ ] como a escola recupera o acesso se o contrato acabar?

A conta principal precisa estar no e-mail da **escola**, e não no do parceiro.

> [!nao] Uma escola de mentira
>
> Serviços, donos e lacunas são inventados. As divisões seguem a documentação dos provedores, em resumo. Confira a de cada serviço que você usa.

> [!atencao] Faça no quadro
>
> Junte a equipe, escreva os serviços e preencha juntos. O silêncio depois de “e quem olha isto?” é o resultado da reunião.

## Fontes

- [AWS: modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/)
- [Microsoft: responsabilidade compartilhada](https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility)
