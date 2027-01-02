> [!definicao]
>
> As certificações **Professional** e **Specialty** são para quem já trabalha com AWS. As perguntas trazem empresas com dezenas de contas, regras de auditoria e sistemas antigos no meio. Não cobram serviços secretos. Cobram a **combinação** certa dos que você já conhece.

> [!analogia] O xadrez de torneio
>
> Quem está no nível profissional conhece as mesmas peças que o iniciante. A diferença é olhar o tabuleiro **inteiro** e ver que mover o cavalo resolve um problema e abre outro. E o torneio dura três horas: na última, perde quem ficou sem energia, e não sem conhecimento.

```animacao
xadrez-de-torneio-aws
```

## As quatro provas

| Prova | Assuntos, com o peso |
|---|---|
| **Solutions Architect Professional** (SAP-C03) | desenho e construção 25%; segurança e governança 25%; operação e automação 20%; custo 15%; resistência e migração 15% |
| **DevOps Engineer Professional** (DOP-C02) | entrega automática 22%; infraestrutura como código 17%; segurança 17%; resistência 15%; monitoramento 15%; incidentes 14% |
| **Generative AI Developer Professional** (AIP-C01) | modelos e dados 31%; construção e integração 26%; segurança da IA 20%; eficiência 12%; testes 11% |
| **Security Specialty** (SCS-C03) | identidade 20%; infraestrutura 18%; proteção de dados 18%; detecção 16%; incidentes 14%; governança 14% |

As três primeiras têm 75 questões em 180 minutos. A última, 65 em 170. Todas custam 300 dólares, e a nota mínima é 750.

A versão C03 da arquiteta profissional está em uso desde novembro de 2026, com assuntos reorganizados.

## Como é um enunciado

> Uma empresa com 80 contas em uma organização quer impedir que qualquer conta, menos a de rede, crie gateways de internet. As equipes usam papéis de administrador nas próprias contas. A solução precisa valer também para contas criadas no futuro.

Leia marcando:

**As condições, uma a uma**

```fluxo
80 contas, e as futuras | algo herdado pela organização, e não conta por conta
Administradores | o IAM da conta não segura
Menos a de rede | precisa de uma exceção
Impedir | e não só avisar depois
```

As condições apontam para uma **SCP** na unidade organizacional, com a conta de rede fora dela. Um alarme do Config **avisaria**, e não impediria. Uma política em cada conta poderia ser removida pelo administrador.

## Duas questões de treino

**1.** (Arquitetura) Uma empresa vai mover um banco Oracle de 12 TB para o Aurora PostgreSQL. O sistema pode parar por no máximo 30 minutos. A conexão tem 1 Gbps.

- **A.** Exportar, copiar e importar durante a parada
- **B.** Converter o esquema antes, copiar com o DMS, manter a sincronização contínua e virar quando alcançar
- **C.** Criar uma réplica de leitura do Oracle no Aurora
- **D.** Enviar os arquivos do banco ao S3 e abrir com o Athena

> [!resposta] Resposta: B
> A 1 Gbps, 12 TB levam mais de um dia: a letra A não cabe em 30 minutos. A cópia acontece com o sistema no ar, e a parada é só para a virada. A C não existe entre bancos diferentes. A D não entrega um banco para a aplicação.

**2.** (Segurança) Uma credencial temporária de um papel usado por uma instância vazou. É preciso cortar o acesso **agora**, sem desligar o sistema que usa o mesmo papel.

- **A.** Apagar o papel
- **B.** Trocar a senha do usuário raiz
- **C.** Revogar as sessões antigas do papel, com uma negação para credenciais emitidas antes de agora
- **D.** Esperar a credencial vencer

> [!resposta] Resposta: C
> A negação usa a hora de emissão (`aws:TokenIssueTime`). As credenciais antigas param, e a instância recebe novas. A letra A derruba o sistema. A B não tem relação. A D deixa a porta aberta por horas. Depois disso, é preciso achar **como** ela vazou.

## Preparar o corpo

Três horas de leitura densa cansam. Faça ao menos dois simulados **inteiros**, sentado, sem pausa. Na prova, responda na primeira passada o que for claro, marque o resto e volte. São cerca de dois minutos e meio por questão.

## Quando tentar

```ramos
Você já passou por isto de verdade?
Migrou um sistema, operou várias contas, desfez uma decisão ruim -> está na hora
Só estudou, e passou na Associate mês passado -> trabalhe um ano antes
Quer mudar de área, para segurança -> a Specialty ajuda a mostrar o rumo; faça projetos junto
```

> [!atencao] Ler as respostas antes do enunciado inteiro
>
> Em textos longos, a tentação é procurar um nome conhecido nas opções. As quatro usam serviços certos. A diferença costuma estar em meia frase no meio do texto: "sem mudar o código", "em outra conta", "nos próximos sete anos".
