> [!definicao]
>
> **SaaS** é programa alugado: a pessoa paga por mês e usa pela internet. **Multi-tenant** quer dizer “vários inquilinos”: muitos clientes dividem o mesmo programa e o mesmo banco. Neste projeto, cada inquilino é uma clínica veterinária.

> [!analogia] O guarda-volumes da rodoviária
>
> Um corredor só guarda as malas de centenas de viajantes. Isso sai mais barato que construir um corredor para cada um. Mas só funciona com uma promessa: a sua chave abre a **sua** caixa, e nenhuma outra. Se um dia alguém abrir a caixa errada, ninguém mais deixa mala ali.

```animacao
guarda-volumes-da-rodoviaria-adonisjs
```

## O que o sistema faz

- Uma clínica se cadastra e recebe o próprio espaço, com pets e veterinários.
- A recepção marca e cancela consultas, sem dois pets no mesmo horário.
- Um dia antes, o tutor recebe uma mensagem de lembrete.
- Toda mudança na agenda fica anotada: quem fez, o quê e quando.
- A dona pede o relatório do ano e baixa uma planilha.

Cada item parece pequeno. Eles ficam difíceis quando dezenas de clínicas fazem tudo isso ao mesmo tempo, no mesmo servidor.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Vazamento | Uma busca esquece o filtro, e a clínica A lê os pets da B | O filtro entra sozinho em toda busca, e o banco confere de novo |
| Choque de horário | Duas pessoas marcam a mesma vaga no mesmo segundo | O banco guarda cada quarto de hora uma vez só |
| Lembrete perdido | O servidor cai entre marcar a consulta e agendar a mensagem | Os dois são gravados juntos, e um carteiro tenta de novo |
| Vizinho barulhento | Uma rede manda 500 lembretes, e a clínica pequena espera atrás | A fila atende poucos de cada clínica por volta |
| Servidor travado | O relatório de 292 mil consultas para tudo por meio segundo | Outra linha de trabalho faz a conta |

O perigo mais caro é o primeiro. Um horário duplicado se resolve com um pedido de desculpas. Um vazamento pode acabar com o negócio.

## O caminho de uma consulta

**Marcar às 14:30**

```fluxo
A recepção envia pet, veterinário, dia e hora
O Adonis descobre a pessoa pelo token
A clínica dela entra no contexto do pedido
A regra traduz 14:30 por 45 minutos em três quartos de hora
O banco grava consulta, horários, lembrete e auditoria juntos
Um dia antes, o carteiro envia a mensagem
```

## As pastas

O projeto nasce do modelo oficial de API do Adonis. Estas são as pastas que mudam ou aparecem:

```arvore
clinicas/
├── app/
│   ├── dominio/  # regras puras: agenda, lembrete, resumo
│   ├── casos/  # o que o sistema sabe fazer, e as portas
│   ├── adaptadores/  # banco, mensagens e oficina de relatórios
│   ├── clinica/  # de quem é este pedido?
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── validators/
├── commands/
│   └── lembretes_enviar.ts  # o carteiro
├── providers/
│   └── clinicas_provider.ts  # liga cada porta à sua peça
├── database/
├── carga/  # as medições
└── tests/
```

Quem está em `dominio` não importa nada de fora. Quem está em `casos` só conhece o domínio e as portas. Um teste vigia essas duas frases.

## O que você vai usar

- **Adonis 7**, com o modelo de API: rotas, validação, login por token e testes já combinados. Se ele é novo para você, comece pela [trilha](/tecnologias/adonisjs).
- **Lucid**, para conversar com o banco.
- **SQLite**, um banco que mora em um arquivo. Assim o projeto inteiro roda sem instalar mais nada.
- **Worker threads**, para o trabalho pesado sair da frente.

Tudo foi executado com Node.js 26.13, Adonis 7.7 e Lucid 22.7.

> [!nao] Um banco por cliente logo de início
>
> Parece mais seguro separar os arquivos. Aí vêm 300 clínicas, e cada mudança de tabela precisa rodar 300 vezes. Alguma falha no meio. Comece com um banco compartilhado e bem vigiado, e separe só o cliente que exigir.

> [!atencao] Quando não vale a pena
>
> Se o sistema atende **uma** clínica, quase tudo daqui é peso morto. O isolamento só faz sentido com inquilinos. A agenda com trava e o lembrete gravado junto valem em qualquer tamanho.
